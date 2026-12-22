# Agent Instructions: offline-pwa-starter

- **Repository URL:** `https://github.com/AskKim/offline-pwa-starter`
- **Engine Repository URL:** `https://github.com/AskKim/offline-pwa-engine`

## Commands

```bash
npm ci
npm run dev
npm run typecheck
npm run test
npm run build
```

Script gates (run with `npx tsx`):
- `npx tsx scripts/verify-shareable-identifiers.ts`
- `npx tsx scripts/verify-starter-demo.ts`
- `npx tsx scripts/verify-readme-claims.ts`

## Architectural Boundaries

- **Engine submodule (`packages/engine`):** `@engine/*` and `@features/*` stay React-free and `lucide-react`-free, with zero sibling feature imports and zero upward imports into app code.
- **Starter owns React & PWA shell:** `src/app/`, `src/components/`, `src/storage/`, `src/sw.ts`, and `src/utils/lazyRoute.tsx` live here.
- **Off-limits in downstream Pedigree:** Never edit Pedigree's boot-locked `src/main.tsx`, `src/App.tsx`, `index.html`, or `release` / live Pages workflows.
