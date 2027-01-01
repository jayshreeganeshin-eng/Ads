import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
      '/health': 'http://localhost:8080',
      '/robots.txt': 'http://localhost:8080',
      '/sitemap.xml': 'http://localhost:8080',
      '/llms.txt': 'http://localhost:8080',
      '/llms-full.txt': 'http://localhost:8080'
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) {
            return 'react';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons';
          }
          if (id.includes('node_modules/@firebase/firestore') || id.includes('node_modules/firebase/firestore')) {
            return 'firebase-firestore';
          }
          if (
            id.includes('node_modules/@firebase/auth') ||
            id.includes('node_modules/firebase/auth') ||
            id.includes('node_modules/@firebase/app') ||
            id.includes('node_modules/firebase/app')
          ) {
            return 'firebase-auth';
          }
          return undefined;
        }
      }
    }
  }
});
