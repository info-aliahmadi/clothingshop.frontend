import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vitest/config';

const root = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig({
  resolve: {
    alias: {
      '@root': root,
      '@(home)': root + 'app/(home)',
      '@dashboard': root + 'app/dashboard',
      '@internal': root + 'app/internal',
    },
  },
  test: {
    environment: 'jsdom',
    env: {NEXT_PUBLIC_API_BASE_URL: 'https://api.test'},
    setupFiles: ['./tests/setup.ts'],
    restoreMocks: true,
  },
});
