import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: [
      { find: '@', replacement: path.resolve(import.meta.dirname, '.') },
      { find: '@engine', replacement: path.resolve(import.meta.dirname, 'packages/engine/src/engine') },
      { find: '@features', replacement: path.resolve(import.meta.dirname, 'packages/engine/src/features') },
      { find: '@utils', replacement: path.resolve(import.meta.dirname, 'packages/engine/src/utils') },
    ],
  },
  test: {
    environment: 'node',
    include: ['src/__tests__/**/*.test.ts', 'src/__tests__/**/*.test.tsx'],
  },
});
