/** Every number that decides how easy or hard the game is. Metres, seconds. */
export const CONFIG = {
  car: {
    /** The pace of the whole game. */ cruise: 12, accel: 7, brake: 16, /** half the width of the car */ half: 0.92,
    /** sideways speed while a button is pressed, and how fast it starts and stops */ side: 3.4, sideAccel: 26,
  },
  road: { /** half the width of the road: three car widths */ half: 2.8, /** from here the ribbon edge rumbles */ rumble: 1.72, limit: 1.88 },
  /** pothole/bump: how much slower and for how long */
  bump: { factor: 0.5, time: 1 },
  mom: { pothole: 42, bump: 30, squeeze: 20, rumble: 6, sink: 0.7, after: 30, stop: 5, startle: 35 },
  help: { rest: 4, /** gadgets work from this far */ reach: 35, clear: 1.5, calmFrom: 40, pigFrom: 70, first: 85, song: 35, pig: 60, look: 6, feather: 5 },
  animals: { /** they start to cross when the car is this near */ start: 42, gap: 6, wait: 6, block: 8 },
  /** Mom's jobs. Lookout: how many metres before a hole she points, and above which worry she only sees butterflies. */
  lookout: { ahead: 27, silly: 70 },
  /** The green pigs wait this long for her paper bag. */
  nurse: { wait: 3.6, calm: 12 },
  /** Sandwiches: seconds after a stop, how long Dad is happy, and how much faster that makes him. */
  snack: { after: 6, time: 4, boost: 1.12, calm: 15 },
  /** Super Mom: what fills the golden ring (100 = full), how long she flies, and from how far she clears the road. */
  hero: { button: 2.5, dodge: 7, bag: 15, time: 7, reach: 45 },
  /** Jars on the roof and the cake on Mom's lap: how quickly they get upset, and how quickly they settle. */
  wobble: { steer: 0.5, turn: 0.16, pothole: 0.62, bump: 0.42, calm: 0.16, after: 0.3 },
  /** Being late: the time given back is at least `retry` times what a calm driver needs, and more with each try. */
  time: { retry: 1.4, more: 0.15, bonus: 5 },
  stars: { buttons: 0.7 }, mini: { buttons: 15 },
};
export type Config = typeof CONFIG;
