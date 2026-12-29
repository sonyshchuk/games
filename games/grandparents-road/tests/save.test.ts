import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GARAGE } from '../src/garage';
import { afterDrive, freshSave, hasProgress, loadSave, resetSave, starCount, storeSave, toggleItem, unlocked } from '../src/save';
describe('saving', () => {
  let box: Record<string, string>;
  beforeEach(() => { box = {}; vi.stubGlobal('localStorage', { getItem: (k: string) => box[k] ?? null, setItem: (k: string, v: string) => { box[k] = v; } }); });
  it('survives a reload', () => {
    const { save } = afterDrive(freshSave(), 1, [true, true, false]); save.worn = toggleItem(save.worn, 'paint-yellow'); storeSave(save);
    const again = loadSave(); expect(again).toEqual(save); expect(starCount(again)).toBe(2); expect(again.worn).toEqual(['paint-yellow']);
  });
  it('can be reset; only the sound setting stays', () => {
    const { save } = afterDrive({ ...freshSave(), muted: true }, 4, [true, true, true]); storeSave(save); expect(hasProgress(loadSave())).toBe(true); expect(resetSave(loadSave())).toEqual({ ...freshSave(), muted: true }); expect(hasProgress(loadSave())).toBe(false); expect(loadSave().muted).toBe(true);
  });
  it('starts fresh when the stored text is broken', () => { box['grandparents-road-v1'] = '{oops'; expect(loadSave()).toEqual(freshSave()); });
  it('never loses a star, and 18 stars open the whole garage', () => {
    let s = afterDrive(freshSave(), 1, [true, false, true]).save; s = afterDrive(s, 1, [false, true, false]).save; expect(s.stars[1]).toEqual([true, true, true]);
    const got = GARAGE.filter(g => unlocked(s, g.id)).length; expect(got).toBe(3); for (const d of [2, 3, 4]) s = afterDrive(s, d, [true, true, true]).save; expect(GARAGE.filter(g => unlocked(s, g.id)).length).toBe(12); for (const d of [5, 6]) s = afterDrive(s, d, [true, true, true]).save; expect(GARAGE.every(g => unlocked(s, g.id))).toBe(true); expect(s.finished).toBe(true);
  });
  it('wears one paint at a time', () => { expect(toggleItem(toggleItem([], 'paint-yellow'), 'paint-mint')).toEqual(['paint-mint']); expect(toggleItem(['crown'], 'crown')).toEqual([]); });
});
