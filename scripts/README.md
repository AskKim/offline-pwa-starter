# Scripts

Repo checks and build helpers for `offline-pwa-starter`. Run checks from the repo root with `npx tsx`.

| Script | Command | What it proves |
| --- | --- | --- |
| `verify-shareable-identifiers.ts` | `npx tsx scripts/verify-shareable-identifiers.ts` | Non-test sources under `src/` carry no livestock terms, and `pedigree` appears only as the package specifier or as a committed default behind a namespace or config value. |
| `verify-starter-demo.ts` | `npx tsx scripts/verify-starter-demo.ts` | The offline SQLite demo imports only documented engine modules, the tree carries no cloud key, secret or `.env`, and no engine doc page or showcase asset is packaged. |
| `vite-plugin-csp.ts` | Used by `vite.config.ts` | Builds the CSP meta tag from a hash of the inline boot script and the configured `connect-src` list. |
| `vite-plugin-omit-hidden-screens.ts` | Used by `vite.config.ts` | Omits hidden screen modules from the production bundle. |
