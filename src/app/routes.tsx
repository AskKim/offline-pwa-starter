/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import type { AppRouteDescriptor } from '@engine/primitives/appConfig';
import { useEffect, useState, type ComponentType, type FormEvent } from 'react';
import { addDemoNote, listDemoNotes, type DemoNoteRow } from '../storage/demoNotesStore';
import { lazyNamedRoute } from '../utils/lazyRoute';

export type StarterRouteId = 'home' | 'settings';

export interface StarterRouteEntry {
  readonly descriptor: AppRouteDescriptor & { readonly id: StarterRouteId };
  readonly path: string;
  readonly component: ComponentType;
}

const HomeScreen = lazyNamedRoute(
  async () => ({
    HomeScreen: function HomeScreen() {
      const [rows, setRows] = useState<DemoNoteRow[]>([]);
      const [draft, setDraft] = useState('');
      const [loading, setLoading] = useState(true);

      useEffect(() => {
        let active = true;
        listDemoNotes()
          .then((loaded) => {
            if (active) {
              setRows(loaded);
              setLoading(false);
            }
          })
          .catch(() => {
            if (active) setLoading(false);
          });
        return () => {
          active = false;
        };
      }, []);

      const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!draft.trim()) return;
        const next = await addDemoNote(draft);
        setRows(next);
        setDraft('');
      };

      return (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Offline Notes Demo</h2>
            <p className="text-sm text-gray-600">
              Rows persist locally through the engine&apos;s SQLite/IndexedDB storage ladder with
              zero accounts or cloud keys.
            </p>
          </div>
          <form onSubmit={(e) => void handleSubmit(e)} className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add an offline note..."
              aria-label="New note"
              className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              className="rounded bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Add Row
            </button>
          </form>
          {loading ? (
            <p className="text-xs text-gray-500">Loading local rows...</p>
          ) : rows.length === 0 ? (
            <p className="text-xs text-gray-500">No rows yet. Add one above and reload offline.</p>
          ) : (
            <ul className="divide-y rounded border border-gray-200 text-sm">
              {rows.map((row) => (
                <li key={row.id} className="flex items-center justify-between px-3 py-2">
                  <span>{row.text}</span>
                  <span className="text-[11px] text-gray-400">{row.createdAt.slice(0, 10)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      );
    },
  }),
  'HomeScreen',
  'Home'
);

const SettingsScreen = lazyNamedRoute(
  async () => ({
    SettingsScreen: function SettingsScreen() {
      return (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Settings</h2>
          <p className="text-sm text-gray-600">
            Storage adapter, diagnostics, and offline cache controls.
          </p>
        </section>
      );
    },
  }),
  'SettingsScreen',
  'Settings'
);

export const STARTER_ROUTES: readonly StarterRouteEntry[] = [
  {
    descriptor: { id: 'home', title: 'Home', deepLinkable: true },
    path: '/',
    component: HomeScreen,
  },
  {
    descriptor: { id: 'settings', title: 'Settings', deepLinkable: true },
    path: '/settings',
    component: SettingsScreen,
  },
];

export function resolveStarterRoute(id: string): StarterRouteEntry {
  return STARTER_ROUTES.find((r) => r.descriptor.id === id) ?? STARTER_ROUTES[0];
}
