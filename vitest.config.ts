import { defineConfig } from 'vitest/config';

// Run from this folder: the tests read data/ and locales/ by relative path.
export default defineConfig({
  test: {
    include: ['src/engine/**/*.test.ts', 'src/data/**/*.test.ts'],
    // These import parts of Heroquill's app that are not here (storage, relay, Aurora import).
    exclude: ['src/engine/environment.test.ts', 'src/engine/itemHealing.test.ts', 'src/engine/srd52.fighter.test.ts'],
    environment: 'node',
  },
});
