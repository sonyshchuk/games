import type { Special } from './sim/types';
/** Mom's lines, from a little worried to "Aaah!". Each is said once per drive at most. Short, funny, never unkind. */
export const MOM: { calm: string[]; careful: string[]; worried: string[]; panic: string[]; hit: string[]; squeeze: string[]; animal: string[]; happy: string[] } = {
  calm: ['What a lovely road!', 'I am very calm today.', 'Did I turn off the iron?'],
  careful: ['Careful...', 'Slowly, slowly!', 'Both hands on the wheel!', 'I am not worried. Are you worried?', 'Is that bend... bendy?'],
  worried: ['That tree looked at me!', 'The road is moving!', 'I felt that in my eyebrows!', 'My tummy stayed back there!', 'Who shook the world?', 'Hold on to your hats! And my hat!'],
  panic: ['AAAH! A button!', 'AAAH! The sky is so big!', 'My hair is scared!', 'I can see my own shoes!', 'Everybody breathe! ME FIRST!', 'We are flying! Are we flying?'],
  hit: ['OOF! What was THAT?', 'My necklace jumped!', 'That was a HOLE!', 'Boing is not a road sound!', 'I bit my sandwich! And I have no sandwich!', 'Did we just hop?'],
  squeeze: ['Breathe in, everyone!', 'I could read its number plate!', 'I just touched a tractor with my eyes!'],
  animal: ['Awww! STOP! Awww!', 'They have right of way. They are tiny.', 'Hello, small feet!'],
  happy: ['La la laaa... better.', 'Mmm. Warm pig.', 'Your song is magic.', 'I feel like a pancake. A calm one.'],
};
export const DAD_BUMP = ['Whoops!', 'That was the road saying hi.', 'All fine back there?', 'Little dip!'];
/** When the guinea pigs are car-sick. */
export const SICK_LINES: Record<string, 'solomiia' | 'dad' | 'mom'> = { 'Eww! Piggies!': 'solomiia', 'Good aim, Johnson!': 'dad', 'My tummy did that too!': 'mom', 'Poor green piggies!': 'solomiia', 'Sorry, road!': 'dad' };
/** Mom's jobs: butterflies when she is too worried, the bag, sandwiches, and flying. */
export const SILLY = ['Danger! A butterfly!', 'Look out! A cloud!', 'Careful! A leaf!', 'Stop! No, wait. A flower.'];
export const BAGGED = ['Got it!', 'Ha! Not on my road!', 'Moms are fast!', 'One bag, two piggies!'];
export const SNACK = ['Sandwich, everyone!', 'Eat something, dear!', 'Who took a bite?'];
export const HERO = ['SUPER MOM!', 'Hold my handbag!', 'Up, up and careful!'];
export const ASLEEP = ['zzz... left... no, right... zzz', 'zzz... pancakes...', 'zzz... slowly... zzz', 'zzz... good kitty... zzz'];
export const WHISPER = ['shhh!', 'nice and gently...', 'tiptoe wheels...', 'softly, softly...'];
/** What a phone call or a short scene says at the start. */
export const INTRO: Record<number, { who: 'vira' | 'volodia' | 'nadiia' | 'ihor' | 'mom' | 'dad' | 'solomiia'; text: string }[]> = {
  1: [{ who: 'vira', text: 'The pancakes are ready!' }, { who: 'dad', text: 'Quick, before they get cold!' }, { who: 'mom', text: 'But SLOWLY quick!' }],
  2: [{ who: 'vira', text: 'I gave you a few jars.' }, { who: 'dad', text: 'A few?!' }, { who: 'solomiia', text: 'Keep the tower standing!' }],
  3: [{ who: 'nadiia', text: "It is Ihor's birthday!" }, { who: 'mom', text: 'I will hold the cake.' }, { who: 'dad', text: 'I will drive like a feather.' }],
  4: [{ who: 'dad', text: 'Shhh... Mom is asleep.' }, { who: 'solomiia', text: 'And Liza is on her lap!' }, { who: 'dad', text: 'Not a sound...' }],
};
export const LATE: Record<number, { who: 'volodia' | 'vira' | 'ihor' | 'dad' | 'solomiia'; text: string }> = {
  1: { who: 'volodia', text: 'I ate the last pancake. Oops! One more try?' }, 2: { who: 'dad', text: 'The sun went to bed first. One more try?' }, 3: { who: 'ihor', text: 'I blew out the candles by accident! One more try?' }, 4: { who: 'solomiia', text: 'The moon is home already. One more try?' },
};
/** Says each line of a list once, in a random order. */
export class Once { private used = new Set<string>(); pick(list: string[]) { const left = list.filter(l => !this.used.has(l)); if (!left.length) return null; const l = left[Math.floor(Math.random() * left.length)]; this.used.add(l); return l; } reset() { this.used.clear(); } }
export const STAR_TEXT: Record<Special, string> = { calm: 'Mom never says "Stop the car!"', tower: 'All 5 jars', cake: 'A tidy cake', sleep: 'Mom never wakes up' };
