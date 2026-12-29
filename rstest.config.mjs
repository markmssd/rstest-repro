import { defineConfig } from '@rstest/core';

const conditions = (moduleCondition) => ['browser', moduleCondition, 'module', 'webpack', 'node'];

export default defineConfig({
  include: ['tests/**/*.test.tsx'],
  globals: true,
  pool: { type: 'vmForks' },
  testEnvironment: { name: 'jsdom', options: { url: 'http://localhost/' } },
  setupFiles: ['./setup/rstest.ts'],
  tools: {
    swc: {
      jsc: {
        parser: { syntax: 'typescript', tsx: true },
        transform: { react: { runtime: 'automatic' } },
      },
    },
    rspack: (config, { mergeConfig }) =>
      mergeConfig(config, {
        resolve: {
          byDependency: {
            esm: { conditionNames: conditions('import') },
            commonjs: { conditionNames: conditions('require') },
          },
        },
      }),
  },
});
