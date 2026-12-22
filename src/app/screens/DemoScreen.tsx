/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  DEMO_TABLE,
  openDemoStore,
  type DemoRow,
  type DemoStore,
} from '../../storage/sqliteDemoStore';

export function DemoScreen() {
  const storeRef = useRef<DemoStore | null>(null);
  const [driver, setDriver] = useState('opening');
  const [rows, setRows] = useState<DemoRow[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    openDemoStore()
      .then(async (store) => {
        if (!active) {
          await store.close();
          return;
        }
        storeRef.current = store;
        setDriver(store.driver);
        setRows(await store.listRows());
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      active = false;
      const store = storeRef.current;
      storeRef.current = null;
      if (store) void store.close();
    };
  }, []);

  const reloadRows = async (store: DemoStore): Promise<void> => {
    setRows(await store.listRows());
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const store = storeRef.current;
    if (!store || saving) return;
    setSaving(true);
    setError(null);
    try {
      await store.addRow(text);
      setText('');
      await reloadRows(store);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-4" aria-labelledby="demo-heading">
      <div>
        <h2 id="demo-heading" className="text-lg font-semibold">
          Offline SQLite demo
        </h2>
        <p className="text-sm text-gray-600">
          One SQLite table (<code>{DEMO_TABLE}</code>), kept on this device. Driver: {driver}
        </p>
      </div>

      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-wrap items-end gap-2">
        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-xs text-gray-600">
          New row
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Type a row and add it"
            className="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-900"
          />
        </label>
        <button
          type="submit"
          disabled={saving || !text.trim()}
          className="rounded bg-gray-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
        >
          {saving ? 'Adding…' : 'Add row'}
        </button>
      </form>

      {error ? (
        <p role="alert" className="rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
          {error}
        </p>
      ) : null}

      <div aria-live="polite">
        {rows.length === 0 ? (
          <p className="text-sm text-gray-500">No rows yet. Add one above, then reload the page.</p>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Rows saved in the offline SQLite demo</caption>
            <thead>
              <tr className="border-b text-xs text-gray-500">
                <th scope="col" className="py-1.5 pr-2 font-medium">
                  Row
                </th>
                <th scope="col" className="py-1.5 font-medium">
                  Saved at
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-gray-100">
                  <td className="py-1.5 pr-2">{row.text}</td>
                  <td className="py-1.5 text-xs text-gray-500">{row.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
