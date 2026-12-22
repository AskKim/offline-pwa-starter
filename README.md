# offline-pwa-starter

A React quick-start template for [`offline-pwa-engine`](https://github.com/AskKim/offline-pwa-engine).

## One-command setup

```bash
git clone --recurse-submodules https://github.com/AskKim/offline-pwa-starter.git && cd offline-pwa-starter && npm ci && npm run dev
```

## Included building blocks

- **Engine submodule (`packages/engine`)**: `@askkim/pedigree-engine` (`@engine/*`, `@features/*`, `@utils/*`).
- **Storage ladder (`src/storage/appStorage.ts`)**: `IStorageAdapter` via `createResilientStorageAdapter` + self-hosted `public/sqlite-wasm/` assets.
- **Router (`src/app/routes.tsx` + `src/utils/lazyRoute.tsx`)**: `AppRouteDescriptor` routes with lazy chunk recovery (`RouteErrorBoundary`).
- **Service Worker & Share Target (`src/sw.ts` + `src/domain/shareTargetInbox.ts`)**: Workbox `injectManifest` worker with configurable `cacheName`.
- **UI Shells (`src/components/DialogShell.tsx`, `src/components/AsyncErrorToastHost.tsx`)**: accessible modal shell and non-blocking error toast host.
- **Build Plugins (`scripts/vite-plugin-csp.ts`, `scripts/vite-plugin-omit-hidden-screens.ts`)**: parameterized CSP meta injector and hidden-screen stubber.

## Verification

```bash
npx tsc --noEmit && npx vitest run && npm run build
```

## Sanitize before you write

This repo is public. No keys, no tokens, no passwords, no email addresses (the GitHub noreply address is the only one allowed), no private keeper data.
