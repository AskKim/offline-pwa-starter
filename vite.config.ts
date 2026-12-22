import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { cspMetaPlugin } from './scripts/vite-plugin-csp';
import { omitHiddenScreensPlugin } from './scripts/vite-plugin-omit-hidden-screens';

export default defineConfig({
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(import.meta.dirname, '.') },
      { find: '@engine', replacement: path.resolve(import.meta.dirname, 'packages/engine/src/engine') },
      { find: '@features', replacement: path.resolve(import.meta.dirname, 'packages/engine/src/features') },
      { find: '@utils', replacement: path.resolve(import.meta.dirname, 'packages/engine/src/utils') },
    ],
  },
  plugins: [
    react(),
    omitHiddenScreensPlugin({
      pluginName: 'starter:omit-hidden-screens',
      hiddenModuleIds: [],
    }),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt',
      manifest: false,
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm,webmanifest}'],
      },
    }),
    cspMetaPlugin({
      pluginName: 'starter:csp-meta',
      connectSrc: ["'self'"],
    }),
  ],
});
