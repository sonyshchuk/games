import type { StopId } from '../drives';
export type HoleKind = 'pothole' | 'bump';
export type SlowKind = 'tractor' | 'haycart' | 'plough';
export type BlockKind = 'ducks' | 'hedgehogs' | 'cow' | 'snowman' | 'wool';
/** What is on the road. Everything is placed by hand in drives.ts. */
export type Thing =
  | { kind: HoleKind; s: number; x: number; /** half its width */ w: number }
  | { kind: SlowKind; s: number; x: number; /** where it turns off */ until: number }
  | { kind: BlockKind; s: number }
  | { kind: 'ramp'; s: number; x: number; big?: boolean }
  | { kind: 'mouse'; s: number };
export interface Button { s: number; x: number; got: boolean }
export type Special = 'calm' | 'tower' | 'cake' | 'sleep';
export type Job = 'gadget' | 'song' | 'pig' | 'look' | 'feather' | 'bag' | 'super';
export type Status = 'driving' | 'stop' | 'late' | 'arrived';
export type Ev =
  | { type: 'hit'; kind: HoleKind; x: number } | { type: 'squeeze' } | { type: 'button'; i: number } | { type: 'hop'; big: boolean } | { type: 'land' }
  | { type: 'panic' } | { type: 'calm-again' } | { type: 'job'; job: Job; block?: BlockKind } | { type: 'cleared'; block: BlockKind } | { type: 'wait'; block: BlockKind }
  | { type: 'jar'; left: number } | { type: 'cake'; tidy: number } | { type: 'mouse' } | { type: 'pounce' } | { type: 'stop'; id: StopId } | { type: 'late' } | { type: 'arrived' } | { type: 'follow'; kind: SlowKind }
  | { type: 'sick' } | { type: 'puke' } | { type: 'warn'; dir: number; silly: boolean } | { type: 'dodge' } | { type: 'snack' } | { type: 'zap'; block: BlockKind } | { type: 'lift' } | { type: 'super-end' };
export interface Input { /** -1 left, 1 right */ dir: number; press: boolean; /** the big button is down */ held: boolean }
