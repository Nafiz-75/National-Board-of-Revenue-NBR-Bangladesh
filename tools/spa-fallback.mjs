// Static hosts serve 404.html for unknown paths; copying index.html there lets deep links
// (e.g. /bn/services/vat/registration) load the app, which then routes client-side.
import { copyFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
console.log('dist/404.html written (SPA fallback)');
