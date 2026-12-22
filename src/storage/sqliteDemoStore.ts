/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: Keeps the demo rows in a real SQLite database in the browser. The database
 * image lives in IndexedDB, so rows survive a reload and work with no network, account or cloud key.
 * PART 2 — FOR AI / DEVELOPERS:
 *
 * Minimal offline SQLite demo store over the engine's `SqliteWasmStorageAdapter` and its
 * `kv_store` table. One row is one prefixed text entry holding JSON; `listRows()` reads the
 * prefix through the adapter and returns rows in insertion order. The wasm file is a Vite asset
 * URL, so the build serves it from the app origin with no CDN.
 */

import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { IndexedDbStorageAdapter } from '@engine/storage/browserStorageAdapters';
import { SqliteWasmStorageAdapter } from '@engine/storage/sqliteWasmStorageAdapter';
import type { IStorageAdapter } from '@engine/storage/storageAdapter.interface';

/** The single SQLite table the engine adapter creates and this demo fills. */
export const DEMO_TABLE = 'kv_store';
export const DEMO_ROW_PREFIX = 'demo_row:';

export interface DemoRow {
  readonly id: string;
  readonly text: string;
  readonly createdAt: string;
}

export interface DemoStore {
  readonly driver: string;
  addRow(text: string): Promise<DemoRow>;
  listRows(): Promise<DemoRow[]>;
  close(): Promise<void>;
}

function parseDemoRow(raw: string): DemoRow | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
  if (typeof parsed !== 'object' || parsed === null) return null;
  const record = parsed as Record<string, unknown>;
  if (
    typeof record.id !== 'string' ||
    typeof record.text !== 'string' ||
    typeof record.createdAt !== 'string'
  ) {
    return null;
  }
  return { id: record.id, text: record.text, createdAt: record.createdAt };
}

/** Wraps any initialized storage adapter as the small row store the demo screen uses. */
export function createDemoStore(adapter: IStorageAdapter): DemoStore {
  const readRow = async (key: string): Promise<DemoRow | null> => {
    const raw = await adapter.getItem(key);
    return typeof raw === 'string' ? parseDemoRow(raw) : null;
  };

  return {
    driver: adapter.capabilities.driver,

    async addRow(text: string): Promise<DemoRow> {
      const trimmed = text.trim();
      if (trimmed.length === 0) {
        throw new Error('Enter row text first.');
      }
      const row: DemoRow = {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      await adapter.setItem(`${DEMO_ROW_PREFIX}${row.id}`, JSON.stringify(row));
      return row;
    },

    async listRows(): Promise<DemoRow[]> {
      const keys = await adapter.keys({ prefix: DEMO_ROW_PREFIX });
      const rows = await Promise.all(keys.map(readRow));
      return rows
        .filter((row): row is DemoRow => row !== null)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    async close(): Promise<void> {
      if (typeof adapter.close === 'function') {
        await adapter.close();
      }
    },
  };
}

/** Opens the SQLite wasm database over IndexedDB for the demo screen. */
export async function openDemoStore(): Promise<DemoStore> {
  const backingAdapter = new IndexedDbStorageAdapter({ dbName: 'starter_demo_db' });
  const adapter = new SqliteWasmStorageAdapter({
    backingAdapter,
    backingKey: 'starter_demo.sqlite',
    wasmUrl: sqlWasmUrl,
  });
  if (!(await adapter.isSupported())) {
    throw new Error('SQLite WASM is not supported in this browser.');
  }
  await adapter.initialize();
  return createDemoStore(adapter);
}
