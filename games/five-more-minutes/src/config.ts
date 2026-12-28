/** Every balance value in the game lives here. Distances are metres, times are seconds. */
export const CONFIG = {
  maze: { path: 4, wall: 1.6, gapWidth: 1.9 },
  player: {
    /** How fast Solomiia runs. The whole game's pace: tuned for a 6-year-old. */
    speed: 3.6, radius: 0.35, accel: 30,
    boost: 1.5, boostTime: 3.5, slow: 0.6, slowTime: 2, slowCooldown: 1.2,
    /** Ice cream, scooter and skateboard come back after this long. */
    boostReturn: 14,
    pickRadius: 1.0, still: 0.25,
  },
  /** Turning, in degrees per second: `curve` while up + side is held. `probe`: how far a side path must be free (m). */
  steer: { curve: 135, probe: 3.6 },
  mom: {
    /** Per level. Just above Solomiia's 3.6, so Mom slowly catches up on a long straight; corners and stops cost her time. Main difficulty dial: lower = easier. */
    speed: [3.9, 3.9, 3.9, 3.9, 3.9, 3.9], radius: 0.38, startBehind: 20,
    startDelay: 0.8, replan: 0.25, cornerAngle: 0.9, cornerCooldown: 0.7,
    cornerPause: 0.3,
    /** Per level: how fast she gets back to full speed after a corner, a stop or cleaning (m/s per second). Lower = easier. */
    accel: [1, 1, 0.9, 0.9, 0.9, 0.9],
    /** Per level: how long she catches her breath after cleaning. */
    breather: [3, 3, 3, 3, 3, 3],
    catchDistance: 0.75, tunnelReachTime: 1.8,
    sprint: 1.12, sprintTime: 3,
  },
  poop: {
    base: { capybara: 8, johnson: 6 }, perSnack: 0.5, maxBonus: 3,
    trailStart: 1.2, trailLength: 7, trailStep: 0.35,
  },
  near: { distance: 1.5, scale: 0.25, window: 3, rearm: 6 },
  /** Solomiia sets it off by running past (`radius`); it holds Mom only once Mom herself is this close (`momRadius`). */
  distraction: { time: 5, radius: 2.5, momRadius: 2.5 },
  pigs: { capybaraGap: 1.25, johnsonGap: 2.0, scared: 6 },
  mission: {
    duckSpeed: 1.6, duckSee: 4.5, yarnSpeed: 5, yarnRoll: 12, yarnRolls: 2, yarnSee: 3.2, sockStill: 1,
  },
  /** Level 6, the school. */
  school: {
    /** Kids in the corridors during lessons and at break. */
    kids: { lesson: 6, break: 13 }, lessonTime: 55, breakTime: 30,
    walk: 1.6, run: 3.0, helper: 4.8,
    /** A kid in Mom's way holds her up for `bump` seconds, at most once every `bumpCool`. */
    bump: 1.2, bumpCool: 2.5, bumpRadius: 0.85,
    /** After a high five a kid runs to Mom and shows her a drawing for `talk` seconds. */
    five: 1.25, fiveCool: 25, talk: 4, helpers: 2, giveUp: 14,
    /** How far Mom wanders off while Solomiia hides in a classroom (m). */
    searchFar: 24,
    /** The play in the hall. On stage Solomiia performs for `show` seconds while everybody watches, then the stage rests for `showCool`. */
    show: 8, showCool: 50, spot: 1.5,
    /** Dad stops Mom for `dadHold` seconds when she comes within `dadNear` metres; `tiptoe` is how much slower she is in the hall. */
    dadHold: 5, dadNear: 2.3, dadCool: 25, tiptoe: 0.6,
    /** Seconds between packing the last thing and the end. */
    finish: 2.5,
  },
  hazardRadius: 0.8,
  caughtSkip: 1, 
} as const;
export type PigId = 'capybara' | 'johnson';
export const PIGS: PigId[] = ['capybara', 'johnson'];
