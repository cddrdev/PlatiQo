import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backend = { target: 'http://localhost:4000', changeOrigin: true };

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: ['1234.ngrok-free.app'],
    proxy: {
      '/api': backend,
      '/uploads': backend,
      '/uploads-platos': backend,
      '/preguntar': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
});
