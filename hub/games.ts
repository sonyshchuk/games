/** Finds every game by itself: a folder in games/ with a game.json (and a cover picture) becomes a card on the start page. */
export interface GameInfo {
  title: string;
  /** One short line under the title. */
  tagline: string;
  /** Background colour of the card, also seen when there is no cover picture. */
  color: string;
  /** Lower comes first. */
  order: number;
  /** ready: can be played. soon: shown, but not clickable. draft: only shown while developing, never published. */
  status: 'ready' | 'soon' | 'draft';
}
export interface Game extends GameInfo { id: string; cover?: string; url: string }

const infos = import.meta.glob<GameInfo>('../games/*/game.json', { eager: true, import: 'default' });
const covers = import.meta.glob<string>('../games/*/cover.{jpg,png,webp}', { eager: true, import: 'default', query: '?url' });
const idOf = (path: string) => path.split('/').at(-2)!;

export function listGames(drafts: boolean): Game[] {
  const cover = Object.fromEntries(Object.entries(covers).map(([p, url]) => [idOf(p), url]));
  return Object.entries(infos).map(([p, info]) => ({ ...info, id: idOf(p), cover: cover[idOf(p)], url: `games/${idOf(p)}/index.html` }))
    .filter(g => drafts || g.status !== 'draft').sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}
