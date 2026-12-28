import type { PigId } from '../config';
import type { LevelDef, MissionKind } from '../levels';
import type { Maze, Rect, Vec } from './maze';

export type MomState = 'chase' | 'toPoop' | 'cleaning' | 'distracted' | 'search' | 'watch' | 'lunge';
export interface PlayerState {
  pos: Vec; vel: Vec; dir: Vec; boost: number; slow: number; slowCool: number; still: number; inGap: number;
  boostKind: 'ice' | 'wheels' | null; history: Vec[];
}
export interface MomSim {
  pos: Vec; dir: Vec; state: MomState; speed: number; path: Vec[]; replanIn: number; pause: number; cornerCool: number;
  /** where she looks while Solomiia hides */ search: Vec | null; timer: number; total: number; sprint: number; job: Poop | null; distraction: Item | null; delay: number; gasp: number; breath: number; /** speed built up so far */ run: number;
}
export interface PigSim { id: PigId; pos: Vec; dir: Vec; speed: number; loaded: boolean; snacks: number; pooping: number; eating: number }
export interface Poop { id: number; pig: PigId; pos: Vec; trail: Vec[]; time: number; cleaned: number }
export type ItemKind = 'mission' | 'snack' | 'ice' | 'wheels' | 'puddle' | 'gum' | 'distraction';
export interface Item {
  id: number; kind: ItemKind; pos: Vec; taken: boolean; variant: number;
  mission?: MissionKind; onPig?: boolean; /** borrowed by this kid */ onKid?: number; rolls?: number; rolling?: number; route?: Vec[]; trail?: Vec[]; moving?: boolean; dir?: Vec; back?: number; /** a phone or neighbour that was set off and waits for Mom */ ringing?: boolean;
}
/** A schoolmate. `away`: in class, not in the corridors. */
export interface Kid {
  id: number; variant: number; pos: Vec; dir: Vec; speed: number; state: 'stroll' | 'home' | 'away' | 'helper' | 'talk';
  path: Vec[]; replanIn: number; timer: number; /** until the next high five */ cool: number; wave: number;
}
/** The hall with the school play. */
export interface Hall { rect: Rect; stage: Rect; spot: Vec; dad: Vec; /** seconds left of Solomiia's performance */ show: number; /** until she can perform again */ cool: number; dadCool: number; momIn: boolean }
export interface School { hall: Hall; kids: Kid[]; phase: 'lesson' | 'break'; left: number; bumpCool: number; seed: number; talker: number | null }
export type GameEvent =
  | { type: 'poop'; poop: Poop; auto: boolean } | { type: 'gasp'; pig: PigId } | { type: 'cleanStart'; pig: PigId } | { type: 'cleanEnd'; pig: PigId }
  | { type: 'nearStart' } | { type: 'nearEnd'; escaped: boolean } | { type: 'pick'; item: Item } | { type: 'slow'; item: Item }
  | { type: 'bell'; phase: 'lesson' | 'break' } | { type: 'five'; kid: Kid } | { type: 'show'; kid: Kid } | { type: 'bump'; kid: Kid } | { type: 'hide' } | { type: 'show-on' } | { type: 'show-off' } | { type: 'dad' } | { type: 'tiptoe' } | { type: 'spotted' }
  | { type: 'missionDone' } | { type: 'refill'; pigs: PigId[] } | { type: 'ring'; item: Item } | { type: 'distract'; item: Item } | { type: 'alert' } | { type: 'caught' } | { type: 'won' } | { type: 'yarn'; item: Item };
export type Status = 'playing' | 'caught' | 'won';
export interface World {
  level: LevelDef; maze: Maze; status: Status; time: number; elapsed: number;
  player: PlayerState; mom: MomSim; pigs: Record<PigId, PigSim>;
  items: Item[]; poops: Poop[]; queue: Poop[]; found: number; missionDone: boolean; snacks: number;
  /** Solomiia is in a classroom: Mom cannot come in and the clock stands still. */ safe: boolean; /** the last seconds after everything is packed */ finish: number; school: School | null;
  near: { active: boolean; left: number; armed: boolean }; events: GameEvent[]; nextId: number;
}
export interface Input { move: Vec; poop?: PigId | null }
