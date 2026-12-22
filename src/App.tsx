/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { Suspense, useEffect, useState } from 'react';
import { resolveStarterRoute, STARTER_ROUTES, type StarterRouteId } from './app/routes';
import { AsyncErrorToastHost, type StarterErrorNotice } from './components/AsyncErrorToastHost';
import { DialogShell } from './components/DialogShell';
import { openAppStorage } from './storage/appStorage';
import { RouteErrorBoundary, RouteLoadingFallback } from './utils/lazyRoute';

export function App() {
  const [routeId, setRouteId] = useState<StarterRouteId>('home');
  const [driver, setDriver] = useState<string>('initializing');
  const [aboutOpen, setAboutOpen] = useState(false);
  const [notices, setNotices] = useState<StarterErrorNotice[]>([]);

  useEffect(() => {
    let active = true;
    openAppStorage()
      .then((handle) => {
        if (active) setDriver(handle.driver);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setDriver('error');
        setNotices((prev) => [
          ...prev,
          {
            id: 'storage-init',
            title: 'Storage initialization failed',
            detail: err instanceof Error ? err.message : String(err),
          },
        ]);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentRoute = resolveStarterRoute(routeId);
  const RouteComponent = currentRoute.component;

  return (
    <div className="min-h-screen bg-white text-gray-900 p-4 max-w-2xl mx-auto space-y-6">
      <header className="flex items-center justify-between border-b pb-3">
        <div>
          <h1 className="text-xl font-bold">Offline PWA Starter</h1>
          <p className="text-xs text-gray-500">Storage driver: {driver}</p>
        </div>
        <nav className="flex items-center gap-2">
          {STARTER_ROUTES.map((entry) => (
            <button
              key={entry.descriptor.id}
              type="button"
              onClick={() => setRouteId(entry.descriptor.id)}
              className="px-3 py-1.5 text-xs rounded border border-gray-300"
            >
              {entry.descriptor.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="px-3 py-1.5 text-xs rounded border border-gray-300"
          >
            About
          </button>
        </nav>
      </header>

      <main>
        <RouteErrorBoundary
          routeKey={currentRoute.descriptor.id}
          routeLabel={currentRoute.descriptor.title}
          onNavigateHome={() => setRouteId('home')}
        >
          <Suspense fallback={<RouteLoadingFallback label={currentRoute.descriptor.title} />}>
            <RouteComponent />
          </Suspense>
        </RouteErrorBoundary>
      </main>

      {aboutOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <DialogShell
            className="bg-white rounded-xl p-5 max-w-md w-full space-y-3 shadow-xl"
            ariaLabel="About Offline PWA Starter"
            onBackdropDismiss={() => setAboutOpen(false)}
          >
            <h2 className="text-base font-semibold">About</h2>
            <p className="text-xs text-gray-600">
              React + Vite + TypeScript starter consuming @askkim/pedigree-engine.
            </p>
            <button
              type="button"
              onClick={() => setAboutOpen(false)}
              className="px-3 py-1.5 text-xs rounded bg-gray-900 text-white"
            >
              Close
            </button>
          </DialogShell>
        </div>
      ) : null}

      <AsyncErrorToastHost
        notices={notices}
        onDismissNotice={(id) => setNotices((prev) => prev.filter((n) => n.id !== id))}
        onOpenDiagnostics={() => setRouteId('settings')}
      />
    </div>
  );
}
