import * as THREE from 'three';
import type { Who } from '../drives';
import type { Stage } from './stage';

/** What every little scene needs. */
export interface Scene { len: number; update(dt: number): void }
export type Tell = (who: Who | null, text: string) => void;
export const PI = Math.PI, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** Things that happen at a certain second. */
export class Line { t = 0; private todo: [number, () => void][]; constructor(steps: [number, () => void][]) { this.todo = steps.sort((a, b) => a[0] - b[0]); } go(dt: number) { this.t += dt; while (this.todo.length && this.todo[0][0] <= this.t) this.todo.shift()![1](); return this.t; } }
export const inside = (S: Stage, who: ('dad' | 'mom' | 'solomiia' | 'capybara' | 'johnson')[]) => { for (const [k, a] of Object.entries(S.car.family)) a.root.visible = (who as string[]).includes(k); };
/** Who still rides in the car when others stand in front of it. */
export const everybodyIn = (S: Stage) => inside(S, ['dad', 'mom', 'solomiia', 'capybara', 'johnson']);
/** Both hands on a thing that is `w` wide to each side. */
export const hold = (thing: THREE.Object3D, w: number) => ({ L: { tool: null, at: [0, 0, 0] as [number, number, number], thing, grip: { point: [w, 0, 0] as [number, number, number], bar: [0, 0, 1] as [number, number, number], fingers: [-1, 0, 0.2] as [number, number, number] } }, R: { tool: null, at: [0, 0, 0] as [number, number, number], thing, grip: { point: [-w, 0, 0] as [number, number, number], bar: [0, 0, 1] as [number, number, number], fingers: [1, 0, 0.2] as [number, number, number] } } });
