/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import type { Plugin } from 'vite';

export interface HiddenModuleStubTarget {
  readonly moduleId: string;
  readonly suffix: string;
  readonly exportName: string;
}

export interface OmitHiddenScreensOptions {
  readonly pluginName?: string;
  readonly hiddenModuleIds?: readonly string[];
  readonly targets?: readonly HiddenModuleStubTarget[];
}

const STUB_PREFIX = '\0starter-hidden-stub:';

export function omitHiddenScreensPlugin(options: OmitHiddenScreensOptions = {}): Plugin {
  const pluginName = options.pluginName ?? 'starter:omit-hidden-screens';
  const hiddenSet = new Set(options.hiddenModuleIds ?? []);
  const targets = options.targets ?? [];

  return {
    name: pluginName,
    apply: 'build',
    resolveId(source) {
      const normalized = source.replace(/\\/g, '/');
      for (const target of targets) {
        if (!hiddenSet.has(target.moduleId)) continue;
        if (normalized.endsWith(target.suffix)) {
          return `${STUB_PREFIX}${target.exportName}`;
        }
      }
      return null;
    },
    load(id) {
      if (!id.startsWith(STUB_PREFIX)) return null;
      const exportName = id.slice(STUB_PREFIX.length);
      return `export const ${exportName} = () => null;\n`;
    },
  };
}
