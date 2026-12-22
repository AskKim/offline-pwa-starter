# offline-pwa-starter

An open-source **offline-first web app** template built on [`offline-pwa-engine`](https://github.com/AskKim/offline-pwa-engine) with **local SQLite**, **ES2018 older-device support**, **zero CDN** runtime assets, and **Android APK wrapper** readiness.

## One-command setup

```bash
git clone --recurse-submodules https://github.com/AskKim/offline-pwa-starter.git && cd offline-pwa-starter && npm ci && npm run dev
```

## Why This Instead of Canned APK Builders / What This Is Not

| Pain Point | How This Starter Solves It |
| --- | --- |
| Google OAuth blocked inside WebViews | Real Google OAuth through **Chrome Custom Tabs** via the documented Android bridge contract |
| Wrapper-locked file exports & share sheets | Native file save and OS share pass-through behind `IPlatformBridge` |
| Data wiped after 7 days in browser storage | **Offline SQLite** persistence (`opfs-sahpool` / `sql.js` / IndexedDB fallback) |
| Paywalled wrapper basics | Open-source starter and engine with no paywalled offline or export features |
| Hosted cloud dependency | **Zero CDN** runtime assets and self-hosted `public/sqlite-wasm/` |

**What this is not:** It is not a hosted SaaS backend, not a no-code drag-and-drop builder, and not a proprietary app-store wrapper.

## Included building blocks

- **Engine submodule (`packages/engine`)**: `@askkim/offline-pwa-engine` (`@engine/*`, `@features/*`, `@utils/*`).
- **Storage ladder (`src/storage/appStorage.ts`)**: `IStorageAdapter` via `createResilientStorageAdapter` + self-hosted `public/sqlite-wasm/` assets.
- **Router (`src/app/routes.tsx` + `src/utils/lazyRoute.tsx`)**: `AppRouteDescriptor` routes with lazy chunk recovery (`RouteErrorBoundary`).
- **Service Worker & Share Target (`src/sw.ts` + `src/domain/shareTargetInbox.ts`)**: Workbox `injectManifest` worker with configurable `cacheName`.
- **UI Shells (`src/components/DialogShell.tsx`, `src/components/AsyncErrorToastHost.tsx`)**: accessible modal shell and non-blocking error toast host.
- **Build Plugins (`scripts/vite-plugin-csp.ts`, `scripts/vite-plugin-omit-hidden-screens.ts`)**: parameterized CSP meta injector and hidden-screen stubber.

## Verification

```bash
npm run typecheck && npm run test && npm run build
```

## What This License Means for You

- **Outbound (`AGPL-3.0-or-later`, [`LICENSE`](./LICENSE)):** If you modify this template and serve users over a network, you must share the modified source under `AGPL-3.0-or-later`.
- **Inbound contributions (`Apache-2.0` option, [`LICENSE-APACHE`](./LICENSE-APACHE), [`CONTRIBUTING.md`](./CONTRIBUTING.md), [`NOTICE`](./NOTICE)):** Contributors grant an inbound `Apache-2.0` option (including patent grant) so public-interest interoperability needs no per-partner agreement.
- **Name and branding:** Project names and branding are not licensed by the code licences.

## Sanitize before you write

This repo is public. No keys, no tokens, no passwords, no email addresses (the GitHub noreply address is the only one allowed), no private keeper data.
