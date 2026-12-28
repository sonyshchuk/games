import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Every folder in games/ with an index.html and a game.json is a game. */
const games = readdirSync('games').filter(id => existsSync(`games/${id}/index.html`) && existsSync(`games/${id}/game.json`));
const drafts = games.filter(id => JSON.parse(readFileSync(`games/${id}/game.json`, 'utf8')).status === 'draft');

/** Drafts show up while developing, but nothing of them goes into the published site: no page, no card, no pictures. */
const leaveOutDrafts: Plugin = {
  name: 'leave-out-drafts', apply: 'build', enforce: 'pre',
  transform(code, id) {
    if (id.endsWith('/hub/games.ts')) return code.replace(/'(\.\.\/games\/\*\/[^']+)'/g, (_, glob) => JSON.stringify([glob, ...drafts.map(d => `!../games/${d}/**`)]));
  },
  closeBundle() { for (const d of drafts) rmSync(`dist/games/${d}`, { recursive: true, force: true }); },
};

export default defineConfig({
  base: './', // relative addresses, so the site also works in a subfolder (GitHub Pages, itch.io)
  plugins: [leaveOutDrafts],
  server: { host: true, port: 5173 },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: { input: { home: 'index.html', ...Object.fromEntries(games.filter(id => !drafts.includes(id)).map(id => [id, `games/${id}/index.html`])) } },
  },
});
