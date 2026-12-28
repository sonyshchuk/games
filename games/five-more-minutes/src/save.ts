import { LEVELS, type OutfitId } from './levels';
export interface Save { unlocked: number; stars: number[]; outfits: OutfitId[]; worn: OutfitId[]; muted: boolean; finished: boolean }
const KEY = 'five-more-minutes-v1';
export const freshSave = (): Save => ({ unlocked: 1, stars: [], outfits: [], worn: [], muted: false, finished: false });
export function loadSave(): Save {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (!s || typeof s !== 'object') return freshSave(); const all = { ...freshSave(), ...s }; if (all.finished) all.unlocked = LEVELS.length; return all; // a level added later is open for whoever finished the game
  }
  catch { return freshSave(); }
}
export function storeSave(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: play on without saving */ } }
/** Winning always unlocks the next level; only the mission gives the star and outfit. */
export function afterWin(s: Save, level: number, mission: boolean): Save {
  const o = LEVELS[level - 1].outfit, add = <T>(a: T[], x: T) => (a.includes(x) ? a : [...a, x]);
  return { ...s, unlocked: Math.max(s.unlocked, Math.min(LEVELS.length, level + 1)), finished: s.finished || level === LEVELS.length,
    stars: mission ? add(s.stars, level) : s.stars, outfits: mission ? add(s.outfits, o) : s.outfits, worn: mission && !s.worn.includes(o) ? toggleWorn(s.worn, o) : s.worn };
}
const HATS: OutfitId[] = ['pirate', 'chef']; // Capybara has only one head
export function toggleWorn(worn: OutfitId[], o: OutfitId): OutfitId[] { return worn.includes(o) ? worn.filter(x => x !== o) : [...worn.filter(x => !(HATS.includes(o) && HATS.includes(x))), o]; }
