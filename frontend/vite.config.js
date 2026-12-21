import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createRequire } from 'node:module';
const api = createRequire(import.meta.url)('../backend/src/app.js');

function attachApi(server) {
  server.middlewares.use((req, res, next) => {
    if (req.url.startsWith('/api/')) return api(req, res);
    next();
  });
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'rentora-api',
      configureServer: attachApi,
      configurePreviewServer: attachApi,
    },
  ],
  build: {
    rollupOptions: { output: { inlineDynamicImports: mode === 'offline' } },
  },
}));
