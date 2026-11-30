import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from the root of a custom domain (basantaranamagar.com.np),
// so the base path is "/". If you ever host it at username.github.io/<repo>/
// instead, change this to '/<repo>/'.
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Split by package so the page shell (react + gsap) loads first and the 3D stack
        // (three, react-three-fiber, drei) loads as a separate download, see src/App.jsx.
        manualChunks(id) {
          // Vite's tiny helper behind dynamic import() must stay with the page shell,
          // otherwise the shell would have to download the 3D chunk just to load it.
          if (id.includes('vite/preload-helper')) return 'react';
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          if (id.includes('node_modules/gsap')) return 'gsap';
          if (/node_modules\/three\//.test(id)) return 'three';
          return 'r3f'; // react-three-fiber, drei and their helpers
        },
      },
    },
  },
});
