import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      '/api/ddb': {
        target: 'https://character-service.dndbeyond.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ddb/, ''),
      },
    },
  },
  test: {
    globals: true,
  },
});
