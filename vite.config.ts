import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE lets the build live under a sub-path (e.g. GitHub Pages: BASE=/repo-name/ npm run build).
export default defineConfig({
  base: process.env.BASE ?? '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/gsap')) return 'gsap';
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) return 'motion';
          if (id.includes('node_modules/react-router') || id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) return 'react';
          if (/src\/data\/[^/]+\.json$/.test(id)) return 'data';
        },
      },
    },
  },
  // Only scan the app's own entry: research/ holds hundreds of captured nbr.gov.bd pages
  // whose <script> tags would otherwise be treated as dependencies.
  optimizeDeps: { entries: ['index.html'] },
  server: {
    port: 5180,
    watch: { ignored: ['**/research/**', '**/docs/**', '**/dist/**'] },
  },
  preview: { port: 5181 },
});
