import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE lets the build live under a sub-path (e.g. GitHub Pages: BASE=/repo-name/ npm run build).
export default defineConfig({
  base: process.env.BASE ?? '/',
  plugins: [react()],
  // Only scan the app's own entry: research/ holds hundreds of captured nbr.gov.bd pages
  // whose <script> tags would otherwise be treated as dependencies.
  optimizeDeps: { entries: ['index.html'] },
  server: {
    port: 5180,
    watch: { ignored: ['**/research/**', '**/docs/**', '**/dist/**'] },
  },
  preview: { port: 5181 },
});
