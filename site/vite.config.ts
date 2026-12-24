import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Five real pages, so every address works on GitHub Pages without tricks.
const pages = ['index', 'how-it-works', 'architecture', 'watch', 'get-started'];

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  server: { port: 5183, strictPort: true, fs: { allow: ['..'] } },
  preview: { port: 5184, strictPort: true },
  build: { rollupOptions: { input: Object.fromEntries(pages.map(p => [p, resolve(import.meta.dirname, `${p}.html`)])) } }
});
