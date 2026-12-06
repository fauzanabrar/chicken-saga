import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// Consume the shared package straight from source (no build step in dev).
const sharedSrc = fileURLToPath(new URL('../../packages/shared/src/index.ts', import.meta.url));
const workspaceRoot = fileURLToPath(new URL('../..', import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@chicken-saga/shared': sharedSrc,
    },
  },
  optimizeDeps: {
    exclude: ['@chicken-saga/shared'],
  },
  server: {
    port: 5173,
    fs: { allow: [workspaceRoot] },
  },
});
