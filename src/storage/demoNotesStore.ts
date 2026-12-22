/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: Minimal offline notes table backed by the engine's SQLite/OPFS/IndexedDB ladder.
 * PART 2 — FOR AI / DEVELOPERS: Persists `starter_notes` rows through `IStorageAdapter` with zero network calls.
 */
import type { IStorageAdapter } from '@engine/storage/storageAdapter.interface';
import { openAppStorage } from './appStorage';

export interface DemoNoteRow {
  readonly id: string;
  readonly text: string;
  readonly createdAt: string;
}

const TABLE_KEY = 'starter_notes:rows';

export async function listDemoNotes(adapter?: IStorageAdapter): Promise<DemoNoteRow[]> {
  const store = adapter ?? (await openAppStorage('starter_demo')).adapter;
  const raw = await store.getItem(TABLE_KEY);
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as DemoNoteRow[]) : [];
  } catch {
    return [];
  }
}

export async function addDemoNote(
  text: string,
  adapter?: IStorageAdapter
): Promise<DemoNoteRow[]> {
  const trimmed = text.trim();
  const store = adapter ?? (await openAppStorage('starter_demo')).adapter;
  const existing = await listDemoNotes(store);
  if (!trimmed) return existing;
  const next: DemoNoteRow[] = [
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: trimmed,
      createdAt: new Date().toISOString(),
    },
    ...existing,
  ];
  await store.setItem(TABLE_KEY, JSON.stringify(next));
  return next;
}
