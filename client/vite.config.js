import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Forward API calls locally (dev and preview) so cookies stay same-origin.
const proxy = { '/api': { target: 'http://localhost:4000', changeOrigin: false } };

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
});
