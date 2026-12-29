import { defineConfig } from '@rstest/core';

export default defineConfig({
  include: ['tests/**/*.test.tsx'],
  globals: true,
  pool: { type: 'vmForks' },
  testEnvironment: 'jsdom',
  setupFiles: ['./setup/rstest.ts'],
  tools: {
    swc: {
      jsc: {
        parser: { syntax: 'typescript', tsx: true },
        transform: { react: { runtime: 'automatic' } },
      },
    },
  },
});
