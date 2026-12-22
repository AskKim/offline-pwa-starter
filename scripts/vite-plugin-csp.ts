/**
 * @license
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */
import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;

export interface CspMetaPluginOptions {
  readonly pluginName?: string;
  readonly connectSrc?: readonly string[];
}

function inlineScriptHashes(html: string): string[] {
  const hashes: string[] = [];
  for (const match of html.matchAll(INLINE_SCRIPT)) {
    const body = match[1];
    if (!body.trim()) continue;
    hashes.push(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  return hashes;
}

export function contentSecurityPolicy(
  html: string,
  connectSrc: readonly string[] = ["'self'"]
): string {
  const scriptSrc = ["'self'", ...inlineScriptHashes(html), "'wasm-unsafe-eval'"].join(' ');
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src ${connectSrc.join(' ')}`,
    "worker-src 'self' blob:",
    "frame-src 'self' blob:",
    "media-src 'self' blob: data:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

export function cspMetaPlugin(options: CspMetaPluginOptions = {}): Plugin {
  const pluginName = options.pluginName ?? 'starter:csp-meta';
  const connectSrc = options.connectSrc ?? ["'self'"];

  return {
    name: pluginName,
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const policy = contentSecurityPolicy(html, connectSrc);
        if (!policy.includes('sha256-')) {
          throw new Error(
            `${pluginName}: no inline script hash was found, so script-src would fall back to blocking boot.`
          );
        }
        return html.replace(
          /<meta\s+http-equiv=["']Content-Security-Policy["'][^>]*>\s*/i,
          ''
        ).replace(
          '<head>',
          `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`
        );
      },
    },
  };
}
