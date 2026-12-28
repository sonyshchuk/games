import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { listGames } from './games';

describe('start page', () => {
  const folders = readdirSync('games').filter(d => !d.startsWith('.')), games = listGames(true);
  it('shows every folder in games/', () => expect(games.map(g => g.id).sort()).toEqual(folders.sort()));
  it('never shows drafts to players', () => expect(listGames(false).every(g => g.status !== 'draft')).toBe(true));
  for (const g of games) it(`${g.id}: has everything the start page needs`, () => {
    expect(g.title.trim()).not.toBe(''); expect(typeof g.tagline).toBe('string'); expect(g.color).toMatch(/^#[0-9a-f]{6}$/i); expect(typeof g.order).toBe('number'); expect(['ready', 'soon', 'draft']).toContain(g.status);
    if (g.status !== 'soon') expect(existsSync(g.url)).toBe(true);
    if (g.status === 'ready') { expect(g.cover, 'cover picture').toBeTruthy(); }
  });
  it('the starter for new games leads back to the start page', () => expect(readFileSync('templates/game/index.html', 'utf8')).toContain('href="../../index.html"'));
});
