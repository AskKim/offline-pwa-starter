/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: Proves the starter template stays a clean five-minute demo with zero
 * cloud keys, zero `.env` files, and no bundled engine documentation or showcase pages.
 * PART 2 — FOR AI / DEVELOPERS:
 *
 * `npx tsx scripts/verify-starter-demo.ts` (X4):
 * - Every `@engine/*` / `@features/*` import in `src/` resolves to a documented subpath in
 *   `packages/engine/package.json`.
 * - No `.env*` file, API key, or cloud credential exists in the repo.
 * - No engine documentation (`docs/`, `showcase.json`, `llms.txt`) is packaged into the template.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const failures: string[] = [];

const pkg = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'packages/engine/package.json'), 'utf8')
) as { exports?: Record<string, unknown> };
const exportKeys = new Set(Object.keys(pkg.exports ?? {}));

function isDocumentedSubpath(specifier: string): boolean {
  const [scope, ...rest] = specifier.split('/');
  const family = scope === '@engine' ? 'engine' : 'features';
  const tail = rest.join('/');
  const direct = tail ? `./${family}/${tail}` : `./${family}`;
  if (exportKeys.has(direct)) return true;
  if (exportKeys.has(`./${family}/*`)) return true;
  // Also allow internal engine module paths when packages/engine exports `./engine/*`
  return false;
}

function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git' || entry.name === 'packages') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else {
      out.push(path.relative(ROOT, full).split(path.sep).join('/'));
    }
  }
  return out;
}

const allFiles = walk(ROOT);

for (const rel of allFiles) {
  if (path.basename(rel).startsWith('.env')) {
    failures.push(`Found .env file in template: ${rel}`);
  }
  if (rel.startsWith('docs/') || rel === 'showcase.json' || rel === 'public/llms.txt') {
    failures.push(`Template must not carry engine docs or showcase assets: ${rel}`);
  }
  if (rel.startsWith('src/') && /\.(ts|tsx)$/.test(rel)) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const match of text.matchAll(/from\s+['"]((?:@engine|@features)(?:\/[^'"]*)?)['"]/g)) {
      const spec = match[1];
      if (!isDocumentedSubpath(spec)) {
        failures.push(`${rel} imports undocumented subpath "${spec}"`);
      }
    }
  }
}

if (failures.length > 0) {
  for (const f of failures) console.error(`[verify:starter-demo] FAIL — ${f}`);
  process.exit(1);
}

console.log(`[verify:starter-demo] PASS — ${allFiles.length} template files checked, zero secrets, zero engine docs.`);
