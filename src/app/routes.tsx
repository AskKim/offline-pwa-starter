/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import type { AppRouteDescriptor } from '@engine/primitives/appConfig';
import type { ComponentType } from 'react';
import { lazyNamedRoute } from '../utils/lazyRoute';

export type StarterRouteId = 'home' | 'demo' | 'settings';

export interface StarterRouteEntry {
  readonly descriptor: AppRouteDescriptor & { readonly id: StarterRouteId };
  readonly path: string;
  readonly component: ComponentType;
}

const HomeScreen = lazyNamedRoute(
  async () => ({
    HomeScreen: function HomeScreen() {
      return (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Home</h2>
          <p className="text-sm text-gray-600">
            Offline-first React starter powered by @askkim/pedigree-engine.
          </p>
        </section>
      );
    },
  }),
  'HomeScreen',
  'Home'
);

const DemoScreen = lazyNamedRoute(
  async () => ({
    DemoScreen: (await import('./screens/DemoScreen')).DemoScreen,
  }),
  'DemoScreen',
  'Demo'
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
    descriptor: { id: 'demo', title: 'Demo', deepLinkable: true },
    path: '/demo',
    component: DemoScreen,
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
