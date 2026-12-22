import { describe, expect, it } from 'vitest';
import { MemoryStorageAdapter } from '@engine/storage/browserStorageAdapters';
import { SqliteWasmStorageAdapter } from '@engine/storage/sqliteWasmStorageAdapter';
import { resolveStarterRoute } from '../app/routes';
import { createDemoStore, DEMO_TABLE } from '../storage/sqliteDemoStore';

describe('offline SQLite demo', () => {
  it('registers the demo route', () => {
    expect(resolveStarterRoute('demo').path).toBe('/demo');
    expect(resolveStarterRoute('demo').descriptor.id).toBe('demo');
  });

  it('adds rows to one SQLite table and keeps them after close and reopen', async () => {
    const backing = new MemoryStorageAdapter();
    await backing.initialize();
    const firstAdapter = new SqliteWasmStorageAdapter({
      backingAdapter: backing,
      backingKey: 'starter_demo.sqlite',
    });
    await firstAdapter.initialize();
    const first = createDemoStore(firstAdapter);

    const row = await first.addRow('first offline row');
    expect(DEMO_TABLE).toBe('kv_store');
    expect(row.text).toBe('first offline row');
    expect(first.driver).toBe('sqlite-wasm');
    expect((await first.listRows()).map((entry) => entry.text)).toEqual(['first offline row']);
    await first.close();

    const reopenedAdapter = new SqliteWasmStorageAdapter({
      backingAdapter: backing,
      backingKey: 'starter_demo.sqlite',
    });
    await reopenedAdapter.initialize();
    const reopened = createDemoStore(reopenedAdapter);
    expect((await reopened.listRows()).map((entry) => entry.text)).toEqual(['first offline row']);
    await reopened.close();
  });
});
