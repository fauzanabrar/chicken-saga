import { defineConfig } from 'vitest/config';

// The integration suite drives a live Colyseus server whose WS messages carry
// binary buffers. Vitest's default forked-process IPC can't serialize those, so
// we run in a single worker thread (structured-clone IPC handles buffers).
export default defineConfig({
  test: {
    pool: 'threads',
    poolOptions: { threads: { singleThread: true } },
    testTimeout: 45000,
    hookTimeout: 45000,
  },
});
