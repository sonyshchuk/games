import type { Special, Thing } from './sim/types';
export type StopId = 'fuel' | 'burger' | 'shop' | 'picnic' | 'tower' | 'tunnel' | 'bakery' | 'train' | 'night';
export type MiniId = 'fill' | 'order' | 'trolley' | 'goose' | 'stack' | 'snow' | 'cake' | 'lullaby' | 'tiptoe';
export type Fabric = 'summer' | 'sunset' | 'winter' | 'night';
export interface Stop { s: number; id: StopId; mini: MiniId }
export interface Drive {
  id: number; level: 1 | 2; title: string; from: string; to: string; fabric: Fabric; special: Special; clock: 'pancakes' | 'sun' | 'candles' | 'moon';
  length: number; /** seconds of driving */ time: number; seed: number; stops: Stop[]; things: Thing[]; buttons: [number, number][];
  /** things that people say on the phone or in the car, by place */ lines: { s: number; who: Who; text: string }[];
}
export type Who = 'mom' | 'dad' | 'solomiia' | 'vira' | 'volodia' | 'nadiia' | 'ihor' | 'goose';
/** n buttons in a row from one place to another, bending in the middle by `arc`. */
const row = (s0: number, x0: number, s1: number, x1: number, n: number, arc = 0): [number, number][] => Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) : 0; return [s0 + (s1 - s0) * t, x0 + (x1 - x0) * t + arc * Math.sin(t * Math.PI)]; });
/** A hole "in the middle" (0) sits a little to one side, so that there is a clear way round it. */
const hole = (s: number, x: number, w = 0.62): Thing => ({ kind: 'pothole', s, x: x || (s % 4 < 2 ? 0.34 : -0.34), w }), bump = (s: number, x: number, w = 0.9): Thing => ({ kind: 'bump', s, x: x || 0.5, w });
const L = -1.5, R = 1.5;

export const DRIVES: Drive[] = [
  {
    id: 1, level: 1, title: 'The pancakes are getting cold!', from: 'Home', to: 'Gorodok', fabric: 'summer', special: 'calm', clock: 'pancakes', length: 1480, time: 136, seed: 0.4,
    stops: [{ s: 420, id: 'fuel', mini: 'fill' }, { s: 830, id: 'burger', mini: 'order' }, { s: 1190, id: 'shop', mini: 'trolley' }],
    things: [
      hole(150, L), hole(205, R), hole(262, 0), hole(318, L), bump(350, R),
      { kind: 'ducks', s: 505 }, hole(560, 0), hole(604, R), { kind: 'tractor', s: 650, x: 1.35, until: 790 },
      { kind: 'ramp', s: 905, x: 0, big: true }, hole(955, L), hole(957, -0.3), { kind: 'cow', s: 1030 }, hole(1080, R), hole(1126, L),
      hole(1262, 0), bump(1300, R), { kind: 'hedgehogs', s: 1356 }, hole(1408, L), hole(1436, R),
    ],
    buttons: [...row(50, 0, 80, 0, 4), ...row(96, 0, 120, 1.4, 4), ...row(140, 1.4, 165, 1.4, 3), ...row(196, -1.4, 220, -1.4, 3), ...row(250, 1.4, 276, 1.4, 3), ...row(312, 1.2, 330, 1.2, 2), ...row(450, 0, 480, 0, 4, 1.2), ...row(550, -1.5, 572, -1.5, 3), ...row(690, -1.4, 722, -1.4, 4), ...row(760, -1, 790, 0, 4), ...row(880, 0, 900, 0, 3), ...row(945, 1.6, 965, 1.6, 3), ...row(985, 0, 1010, 0, 3, -1), ...row(1074, -1.3, 1094, -1.3, 3), ...row(1118, 1.3, 1136, 1.3, 3), ...row(1225, 0, 1250, 1.5, 3), ...row(1290, -1.3, 1312, -1.3, 3), ...row(1400, 1.4, 1418, 1.4, 3), ...row(1445, -1, 1465, 0, 2)],
    lines: [{ s: 30, who: 'solomiia', text: 'Are we there yet?' }, { s: 60, who: 'dad', text: 'We just left!' }, { s: 470, who: 'solomiia', text: 'Are we there yet?' }, { s: 492, who: 'dad', text: 'Ask the ducks!' }, { s: 870, who: 'vira', text: 'We are out of flour!' }, { s: 1220, who: 'solomiia', text: 'Are we there yet?' }, { s: 1240, who: 'dad', text: 'I smell pancakes!' }],
  },
  {
    id: 2, level: 1, title: 'Who said honk?', from: 'Gorodok', to: 'Home', fabric: 'sunset', special: 'tower', clock: 'sun', length: 1500, time: 139, seed: 2.1,
    stops: [{ s: 520, id: 'picnic', mini: 'goose' }, { s: 1010, id: 'tower', mini: 'stack' }],
    things: [
      hole(140, 0), hole(192, R), bump(240, L), hole(290, R), hole(292, 0.3), { kind: 'hedgehogs', s: 352 }, hole(404, 0), hole(446, L),
      { kind: 'haycart', s: 610, x: -1.35, until: 760 }, { kind: 'cow', s: 806 }, hole(858, L), hole(898, R), bump(938, 0),
      { kind: 'ramp', s: 1072, x: 0, big: true }, hole(1118, R), hole(1160, L), hole(1162, -0.3), { kind: 'ducks', s: 1226 }, { kind: 'tractor', s: 1270, x: 1.35, until: 1390 }, hole(1420, 0), bump(1454, R),
    ],
    buttons: [...row(40, 0, 75, 0, 4, 1), ...row(130, 1.5, 150, 1.5, 3), ...row(182, -1.2, 204, -1.2, 3), ...row(232, 1.3, 250, 1.3, 3), ...row(282, -1.7, 302, -1.7, 3), ...row(320, 0, 338, 0, 3), ...row(396, 1.5, 414, 1.5, 3), ...row(438, 1, 456, 1, 3), ...row(560, 0, 590, 1.2, 4), ...row(640, 1.1, 676, 1.1, 4), ...row(720, 1, 755, 0, 4), ...row(850, 1.2, 868, 1.2, 3), ...row(890, -1.2, 908, -1.2, 3), ...row(1044, 0, 1066, 0, 3), ...row(1110, -1.2, 1128, -1.2, 3), ...row(1152, 1.7, 1172, 1.7, 3), ...row(1290, -1, 1320, -1, 4), ...row(1350, -1.2, 1380, -1.2, 3), ...row(1412, 1.5, 1430, 1.5, 3)],
    lines: [{ s: 35, who: 'goose', text: 'HONK!' }, { s: 50, who: 'dad', text: 'Mom, was that you?' }, { s: 175, who: 'goose', text: 'Honk.' }, { s: 190, who: 'mom', text: 'It was the pigs!' }, { s: 330, who: 'solomiia', text: 'Are we there yet?' }, { s: 480, who: 'dad', text: 'Who took my cap?' }, { s: 560, who: 'goose', text: 'HONK!' }, { s: 960, who: 'solomiia', text: 'Are we there yet?' }, { s: 975, who: 'dad', text: 'Yes! No. Almost.' }, { s: 1240, who: 'goose', text: 'Honk honk!' }],
  },
  {
    id: 3, level: 2, title: 'Save the cake!', from: 'Home', to: 'Novy Rozdil', fabric: 'winter', special: 'cake', clock: 'candles', length: 1500, time: 140, seed: 3.7,
    stops: [{ s: 500, id: 'tunnel', mini: 'snow' }, { s: 1000, id: 'bakery', mini: 'cake' }],
    things: [
      hole(140, R), hole(186, L), hole(232, 0), bump(276, R), { kind: 'snowman', s: 336 }, hole(392, L), hole(394, -0.3), hole(440, R),
      { kind: 'plough', s: 580, x: 1.3, until: 740 }, hole(772, 0), { kind: 'wool', s: 836 }, hole(888, L), hole(926, R), bump(956, 0),
      { kind: 'ramp', s: 1062, x: 0, big: true }, hole(1110, L), hole(1148, R), hole(1150, 0.3), { kind: 'hedgehogs', s: 1210 }, hole(1262, R), { kind: 'plough', s: 1296, x: -1.3, until: 1410 }, hole(1444, 0),
    ],
    buttons: [...row(44, 0, 80, 0, 4, -1), ...row(130, -1.2, 150, -1.2, 3), ...row(176, 1.2, 196, 1.2, 3), ...row(222, -1.5, 242, -1.5, 3), ...row(268, -1.2, 286, -1.2, 3), ...row(306, 0, 322, 0, 3), ...row(384, 1.7, 404, 1.7, 3), ...row(432, -1, 450, -1, 3), ...row(540, 0, 566, -1, 4), ...row(610, -1.1, 646, -1.1, 4), ...row(690, -1, 730, 0, 4), ...row(764, 1.5, 782, 1.5, 3), ...row(880, 1.2, 898, 1.2, 3), ...row(918, -1.2, 936, -1.2, 3), ...row(1034, 0, 1056, 0, 3), ...row(1102, 1.2, 1120, 1.2, 3), ...row(1140, -1.7, 1160, -1.7, 3), ...row(1310, 1, 1344, 1, 4), ...row(1380, 1, 1404, 0.6, 3), ...row(1436, -1.5, 1454, -1.5, 3)],
    lines: [{ s: 35, who: 'mom', text: 'Nobody breathe on the cake!' }, { s: 120, who: 'solomiia', text: 'Are we there yet?' }, { s: 135, who: 'dad', text: 'Three more snowflakes!' }, { s: 560, who: 'mom', text: 'Johnson! Nose off the cake!' }, { s: 700, who: 'solomiia', text: 'Are we there yet?' }, { s: 716, who: 'dad', text: 'Ask the snowman!' }, { s: 1240, who: 'nadiia', text: 'The sausages are sizzling!' }],
  },
  {
    id: 4, level: 2, title: "Shhh, Mom's asleep", from: 'Novy Rozdil', to: 'Home', fabric: 'night', special: 'sleep', clock: 'moon', length: 1480, time: 139, seed: 5.2,
    stops: [{ s: 500, id: 'train', mini: 'lullaby' }, { s: 1000, id: 'night', mini: 'tiptoe' }],
    things: [
      hole(150, L), hole(200, R), { kind: 'mouse', s: 236 }, hole(284, 0), bump(330, L), { kind: 'hedgehogs', s: 386 }, hole(440, R),
      hole(570, 0), { kind: 'mouse', s: 600 }, { kind: 'haycart', s: 644, x: 1.35, until: 790 }, hole(826, L), hole(828, -0.3), { kind: 'cow', s: 890 }, hole(946, R),
      { kind: 'ramp', s: 1062, x: 0 }, hole(1106, R), { kind: 'mouse', s: 1130 }, hole(1160, L), hole(1206, 0), { kind: 'ducks', s: 1262 }, hole(1312, L), hole(1314, -0.3), { kind: 'mouse', s: 1344 }, bump(1390, R), hole(1436, L),
    ],
    buttons: [...row(44, 0, 84, 0, 5, 1), ...row(140, 1.2, 160, 1.2, 3), ...row(190, -1.2, 210, -1.2, 3), ...row(274, 1.5, 294, 1.5, 3), ...row(320, 1.2, 340, 1.2, 3), ...row(356, 0, 372, 0, 3), ...row(430, -1, 450, -1, 3), ...row(540, 0, 556, 1.4, 2), ...row(562, 1.5, 580, 1.5, 3), ...row(670, -1.1, 704, -1.1, 4), ...row(744, -1, 780, 0, 4), ...row(818, 1.7, 838, 1.7, 3), ...row(936, -1.2, 954, -1.2, 3), ...row(1034, 0, 1056, 0, 3), ...row(1098, -1.2, 1116, -1.2, 3), ...row(1150, 1.2, 1170, 1.2, 3), ...row(1196, -1.5, 1216, -1.5, 3), ...row(1304, 1.7, 1322, 1.7, 3), ...row(1382, -1.2, 1400, -1.2, 3), ...row(1428, 1.2, 1446, 1.2, 3)],
    lines: [{ s: 35, who: 'dad', text: 'Shhh...' }, { s: 110, who: 'solomiia', text: 'are we there yet?' }, { s: 124, who: 'dad', text: 'shhh... almost' }, { s: 540, who: 'dad', text: 'ah... ah... aaah...' }, { s: 556, who: 'dad', text: '(phew)' }, { s: 1030, who: 'solomiia', text: 'are we there yet?' }, { s: 1044, who: 'dad', text: 'count the button stars' }],
  },
];
