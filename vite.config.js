import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { swPrecache } from './scripts/sw-precache.mjs';

export default defineConfig({
  plugins: [react(), swPrecache()],
  build: {
    target: 'es2020',
    sourcemap: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          // Lesson text changes less often than the screens, so an update
          // usually does not download it again.
          course: ['./src/lib/course/units.js', './src/lib/course/glossary.js']
        }
      }
    }
  }
});
