/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 *
 * PART 1 — FOR HUMANS: Checks the starter's offline SQLite demo. It makes sure the demo imports
 * only documented engine modules, the tree holds no cloud key, secret or `.env` file, and no
 * engine documentation page or showcase asset is packaged.
 * PART 2 — FOR AI / DEVELOPERS:
 *
 * `npx tsx scripts/verify-starter-demo.ts` — static check for row X4.
 *   - Demo files exist and the `demo` route is registered.
 *   - Every `@engine/*`, `@features/*` and `@utils/*` import in the demo files resolves into
 *     `packages/engine/src/` and the module name is named in an engine README file.
 *   - No `.env*` file exists; text files carry no high-confidence secret or cloud-key pattern.
 *   - No engine doc page or showcase asset sits in the repo or in a built `dist/` tree.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEMO_FILES = ['src/storage/sqliteDemoStore.ts', 'src/app/screens/DemoScreen.tsx'];
const ROUTES_FILE = 'src/app/routes.tsx';
const ENGINE_ROOT = 'packages/engine';
const ENGINE_SRC = 'packages/engine/src';

const failures: string[] = [];
const passes: string[] = [];

function check(label: string, probe: () => string | null): void {
  const failure = probe();
  if (failure) failures.push(`${label} — ${failure}`);
  else passes.push(label);
}

function walk(dir: string, options: { skipDirs?: readonly string[] } = {}): string[] {
  if (!fs.existsSync(dir)) return [];
  const skip = new Set(options.skipDirs ?? []);
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, options));
    else out.push(full);
  }
  return out;
}

function resolveModule(base: string, kind: string): string | null {
  const candidateBase = path.join(ENGINE_SRC, kind, base);
  const candidates = [
    `${candidateBase}.ts`,
    `${candidateBase}.tsx`,
    path.join(candidateBase, 'index.ts'),
    path.join(candidateBase, 'index.tsx'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
}

const engineReadmes = walk(path.join(ROOT, ENGINE_SRC), { skipDirs: ['__tests__'] })
  .filter((file) => path.basename(file) === 'README.md')
  .map((file) => fs.readFileSync(file, 'utf8'));
const engineDocsText = engineReadmes.join('\n');

check('demo files exist and the demo route is registered', () => {
  for (const rel of DEMO_FILES) {
    if (!fs.existsSync(path.join(ROOT, rel))) return `missing ${rel}`;
  }
  const routes = fs.readFileSync(path.join(ROOT, ROUTES_FILE), 'utf8');
  if (!routes.includes("id: 'demo'")) return `${ROUTES_FILE} has no demo route id`;
  if (!routes.includes("path: '/demo'")) return `${ROUTES_FILE} has no /demo path`;
  if (!routes.includes('./screens/DemoScreen')) return `${ROUTES_FILE} does not load DemoScreen`;
  return null;
});

check('demo imports only documented engine modules', () => {
  const specifiers: string[] = [];
  for (const rel of DEMO_FILES) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const match of text.matchAll(/(?:from\s+|import\s*\(\s*)['"]([^'"]+)['"]/g)) {
      specifiers.push(match[1]);
    }
  }
  for (const specifier of specifiers) {
    if (!specifier.startsWith('@')) continue;
    if (specifier === '@askkim/pedigree-engine' || specifier.startsWith('@askkim/pedigree-engine/')) {
      const pkgPath = path.join(ROOT, ENGINE_ROOT, 'package.json');
      if (!fs.existsSync(pkgPath)) return `missing ${ENGINE_ROOT}/package.json`;
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as {
        exports?: Record<string, unknown>;
      };
      const subpath =
        specifier === '@askkim/pedigree-engine'
          ? '.'
          : `.${specifier.slice('@askkim/pedigree-engine'.length)}`;
      if (!pkg.exports || !(subpath in pkg.exports)) {
        return `package import ${specifier} is not in engine package exports`;
      }
      continue;
    }
    const prefixMap: Array<[string, string]> = [
      ['@engine', 'engine'],
      ['@features', 'features'],
      ['@utils', 'utils'],
    ];
    const mapped = prefixMap.find(
      ([prefix]) => specifier === prefix || specifier.startsWith(`${prefix}/`)
    );
    if (!mapped) continue;
    const [prefix, kind] = mapped;
    const relative = specifier === prefix ? '' : specifier.slice(prefix.length + 1);
    const resolved = resolveModule(relative, kind);
    if (!resolved) {
      return `${specifier} does not resolve under ${ENGINE_SRC}/${kind}`;
    }
    const moduleName = path.basename(resolved).replace(/\.(ts|tsx)$/, '');
    const displayName = moduleName === 'index' ? path.basename(path.dirname(resolved)) : moduleName;
    if (!engineDocsText.includes(displayName)) {
      return `${specifier} is not named in an engine README (${displayName})`;
    }
  }
  return null;
});

check('tree has no .env file, cloud key or secret', () => {
  const files = walk(ROOT, {
    skipDirs: ['.git', 'node_modules', 'dist', 'coverage'],
  });
  const envFile = files.find((file) => {
    const base = path.basename(file);
    return base === '.env' || base.startsWith('.env.');
  });
  if (envFile) return `found ${path.relative(ROOT, envFile)}`;

  const textExt = new Set([
    '.ts',
    '.tsx',
    '.js',
    '.mjs',
    '.cjs',
    '.json',
    '.md',
    '.html',
    '.css',
    '.webmanifest',
    '.txt',
    '.yaml',
    '.yml',
    '.gitignore',
  ]);
  const secretPatterns: Array<[string, RegExp]> = [
    ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
    ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
    ['private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
    ['GitHub token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/],
    ['OpenAI-style key', /\bsk-[A-Za-z0-9]{20,}\b/],
    ['client secret assignment', /\bclient[_-]?secret\s*[:=]\s*['"][^'"]{8,}['"]/i],
    ['Vite secret env name', /\bVITE_[A-Z0-9_]*(?:KEY|SECRET|TOKEN)\s*=/],
  ];
  for (const file of files) {
    const base = path.basename(file);
    if (!textExt.has(path.extname(file)) && base !== '.gitignore') continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const [name, pattern] of secretPatterns) {
      if (pattern.test(text)) return `${path.relative(ROOT, file)} matches ${name}`;
    }
  }
  return null;
});

check('no engine doc page or showcase asset is packaged', () => {
  const forbiddenNames = new Set([
    'KNOWLEDGE_BASE.md',
    'MODULES.md',
    'EXTRACTION_INVENTORY.md',
    'ROADMAP.md',
    'ARCHITECTURE.md',
    'AGENTS.md',
    'showcase.json',
  ]);
  const checkTree = (dir: string, label: string, forbidMarkdown: boolean): string | null => {
    if (!fs.existsSync(dir)) return null;
    const files = walk(dir, { skipDirs: ['.git', 'node_modules'] });
    for (const file of files) {
      const rel = path.relative(ROOT, file);
      const base = path.basename(file);
      if (forbiddenNames.has(base)) return `${label} contains ${rel}`;
      if (forbidMarkdown && file.endsWith('.md')) return `${label} contains markdown doc ${rel}`;
      const segments = rel.split(path.sep);
      if (segments.includes('showcase') || segments.includes('docs')) {
        return `${label} contains doc/showcase path ${rel}`;
      }
    }
    return null;
  };

  const repoCheck = checkTree(ROOT, 'repo', false);
  if (repoCheck) return repoCheck;
  const publicCheck = checkTree(path.join(ROOT, 'public'), 'public/', true);
  if (publicCheck) return publicCheck;
  const distCheck = checkTree(path.join(ROOT, 'dist'), 'dist/', true);
  if (distCheck) return distCheck;
  return null;
});

if (failures.length > 0) {
  console.error(`[verify-starter-demo] FAIL — ${failures.length} check(s) failed:`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(`[verify-starter-demo] PASS — ${passes.length} starter demo checks passed.`);
