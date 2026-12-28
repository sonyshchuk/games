// npm run new-game -- <id> "Title": copies templates/game to games/<id> as a draft that already runs.
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [id, ...words] = process.argv.slice(2), title = words.join(' ') || id;
const stop = m => { console.error(m); process.exit(1); };
if (!id) stop('Give the game a short id, for example: npm run new-game -- space-cats "Space cats"');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) stop('The id is part of the web address: use only small letters, numbers and dashes, like space-cats.');
const dir = join('games', id); if (existsSync(dir)) stop(`${dir} already exists.`);
const order = 1 + Math.max(0, ...readdirSync('games').map(g => join('games', g, 'game.json')).filter(existsSync).map(f => JSON.parse(readFileSync(f, 'utf8')).order));
cpSync('templates/game', dir, { recursive: true });
const html = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const f of readdirSync(dir, { recursive: true, withFileTypes: true })) if (f.isFile()) {
  const p = join(f.parentPath, f.name), s = readFileSync(p, 'utf8'); writeFileSync(p, s.replaceAll('__ID__', id).replaceAll('__TITLE_JSON__', JSON.stringify(title)).replaceAll('__TITLE__', html(title)).replaceAll('"__ORDER__"', String(order)));
}
console.log(`Made ${dir}. Run "npm run dev" and open http://localhost:5173/games/${id}/index.html`);
