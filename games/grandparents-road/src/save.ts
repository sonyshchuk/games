import { GARAGE, type ItemId } from './garage';
export interface Save { /** drive -> its three stars */ stars: Record<number, [boolean, boolean, boolean]>; worn: ItemId[]; muted: boolean; finished: boolean; /** pictures that were explained already */ seen: string[] }
const KEY = 'grandparents-road-v1';
export const freshSave = (): Save => ({ stars: {}, worn: [], muted: false, finished: false, seen: [] });
export function loadSave(): Save { try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return s && typeof s === 'object' ? { ...freshSave(), ...s } : freshSave(); } catch { return freshSave(); } }
export function storeSave(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: play on without saving */ } }
export const starCount = (s: Save) => Object.values(s.stars).flat().filter(Boolean).length;
export const hasProgress = (s: Save) => starCount(s) > 0 || s.worn.length > 0 || s.finished || s.seen.length > 0;
/** Everything back to the first drive; only the sound setting stays. */
export function resetSave(s: Save): Save { const f = { ...freshSave(), muted: s.muted }; storeSave(f); return f; }
/** A star once won is never lost. Returns the new save and what the garage got. */
export function afterDrive(s: Save, drive: number, stars: [boolean, boolean, boolean]): { save: Save; items: ItemId[] } {
  const old = s.stars[drive] ?? [false, false, false], before = starCount(s), save: Save = { ...s, stars: { ...s.stars, [drive]: old.map((x, i) => x || stars[i]) as [boolean, boolean, boolean] }, finished: s.finished || drive === 4 }, after = starCount(save);
  return { save, items: GARAGE.filter(g => g.stars > before && g.stars <= after).map(g => g.id) };
}
export const unlocked = (s: Save, id: ItemId) => starCount(s) >= GARAGE.find(g => g.id === id)!.stars;
/** Puts a thing on the car or takes it off; there is one paint and one horn at a time. */
export function toggleItem(worn: ItemId[], id: ItemId): ItemId[] { if (worn.includes(id)) return worn.filter(x => x !== id); const slot = GARAGE.find(g => g.id === id)!.slot; return [...worn.filter(x => GARAGE.find(g => g.id === x)!.slot !== slot), id]; }
