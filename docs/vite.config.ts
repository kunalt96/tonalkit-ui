import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// `base: './'` + hash routing lets the site work from any GitHub Pages sub-path.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', chunkSizeWarningLimit: 900 },
});
