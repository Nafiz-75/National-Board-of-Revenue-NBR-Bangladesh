// Export the app's route map, services, portals and institution pages to JSON so the
// Python inventory builder uses exactly what the app uses. Usage: node tools/export-app-data.mjs
import { createServer } from 'vite';
import fs from 'node:fs';

const server = await createServer({ logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
  const rm = await server.ssrLoadModule('/src/data/routeMap.ts');
  const sv = await server.ssrLoadModule('/src/data/services.ts');
  const inst = await server.ssrLoadModule('/src/data/institution.ts');
  fs.mkdirSync('research/extracted', { recursive: true });
  fs.writeFileSync('research/extracted/app-data.json', JSON.stringify({
    routeMap: rm.ROUTE_MAP, patterns: rm.PATTERNS, services: sv.SERVICES, portals: sv.PORTALS, categories: sv.CATEGORIES, infoPages: inst.INFO_PAGES,
  }, null, 1));
  console.log('routes', rm.ROUTE_MAP.length, 'services', sv.SERVICES.length, 'portals', sv.PORTALS.length, 'info pages', inst.INFO_PAGES.length);
} finally {
  await server.close();
}
