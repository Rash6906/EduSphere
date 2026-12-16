import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the Vite dev server forwards /api and /uploads to the Express backend.
// This keeps the login cookie on one origin (http://localhost:5173), so no CORS/cookie issues.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
      '/uploads': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
});
