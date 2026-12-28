// Runs a TypeScript script through Vite: node scripts/run-ts.mjs games/<game>/scripts/file.ts
import { createServer } from 'vite';
const s = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
await s.ssrLoadModule('/' + process.argv[2]); await s.close(); process.exit(0);
