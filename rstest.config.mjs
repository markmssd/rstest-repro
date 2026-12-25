import path from 'node:path';
import { defineConfig } from '@rstest/core';

export default defineConfig({
  globals: true,
  include: ['tests/**/*.test.js'],
  resolve: {
    alias: { icons: path.join(import.meta.dirname, 'packages/icons') },
  },
});
