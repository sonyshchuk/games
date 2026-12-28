import './style.css';
import site from './site.json';
import { listGames } from './games';

document.title = site.title; document.querySelector('#title')!.textContent = site.heading;
const box = document.querySelector('#games')!;
for (const g of listGames(import.meta.env.DEV)) {
  const open = g.status !== 'soon', card = document.createElement(open ? 'a' : 'div'); card.className = `card ${g.status}`; card.style.setProperty('--c', g.color);
  if (open) (card as HTMLAnchorElement).href = g.url;
  const pic = document.createElement('div'); pic.className = 'pic'; if (g.cover) pic.style.backgroundImage = `url("${g.cover}")`; else pic.textContent = g.title[0];
  const name = document.createElement('h2'); name.textContent = g.title;
  const line = document.createElement('p'); line.textContent = g.tagline;
  card.append(pic, name, line);
  if (g.status !== 'ready') { const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = g.status === 'soon' ? 'Soon!' : 'Draft'; card.append(tag); }
  box.append(card);
}
