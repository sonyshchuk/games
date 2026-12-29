# Are we there yet?

A gentle driving game for the browser, for children from about 6. Dad drives, Mom panics, Solomiia saves the day. Three roads through a country sewn like a quilt: to Grandpa Volodia and Grandma Vira in Gorodok (pancakes), to Grandpa Ihor and Grandma Nadiia in Novy Rozdil (sausages, and Liza the cat), and to aunt Kate in Lviv (pizza, a giant playground, and Coco the parrot). Six drives of about 3 minutes, thirteen mini-games, three visits. It runs locally: no accounts, no network calls.

## Run it

See the [README of the collection](../../README.md). While developing, this game is at http://localhost:5173/games/grandparents-road/index.html

## Controls

| | Computer | Phone (sideways) |
|---|---|---|
| Steer | Left / Right or A / D | Two arrows on the left |
| Solomiia helps | Space | Big round button on the right |
| Horn | H, or click the car | Tap the car |
| Pause, leave | Esc | Pause button |
| Mini-games | Left / Right and Space | the same buttons |

The car drives by itself and moves sideways only while a button is pressed. Scenes can be skipped with the button at the top right. The game pauses by itself when the page is hidden.

## Rules

- **The Solomiia button** always picks the most useful job, shown as a picture: Mom's paper bag, bubble gum, calm Mom at 85 or more, a gadget for whatever blocks the road, calming at 40 or more (a guinea pig at 70 or more, otherwise a song), and binoculars the rest of the time. It rests 4 seconds; the bag and the gum do not have to wait.
- **Mom's "Aaah!" meter** (the face at the top right) fills with potholes, bumps, squeezing past vehicles and the ribbon at the road's edge. At 100: "STOP THE CAR!" She breathes into a paper bag, does two star jumps and gets back in, 5 seconds.
- **Car-sick guinea pigs:** after a pothole, a bump or a jump over the ramp both pigs turn green. The button shows a paper bag for 3.6 seconds: press it and Mom catches it, too late and they are sick out of the back windows. It is only a joke: it costs nothing. The times are in [`src/config.ts`](src/config.ts) (`nurse`) and [`src/sim/sick.ts`](src/sim/sick.ts).
- **Mom's sandwiches:** 6 seconds after every start she hands them round. Dad drives a little faster for 4 seconds, Mom worries less, and Johnson steals one. Not while she sleeps.
- **Mom's bubble gum:** the pink ring around her face fills with buttons, with holes you drove around, and with the paper bag. When it is full, the button makes her blow a giant bubble around the whole car. For 7 seconds the car bounces along inside it: animals and vehicles that block the road leave at once, holes do nothing, all buttons come to the car and she worries about nothing. Then: POP. Not while she sleeps.
- **The clock** (top left) is different on every drive. It stands still at the stops. If it runs out, the drive goes on from the last stop, with enough time and all buttons kept.
- **Nothing can be hit.** Animals and vehicles are always waited for, and a blocked road clears by itself.

| Drive | Its own rule | Stops (mini-games) |
|---|---|---|
| 1 The pancakes are getting cold! | keep Mom calm | Fill it up, What did we order?, Trolley race |
| 2 Who said honk? | keep five jars on the roof | Catch the goose, Tower builder |
| 3 Save the cake! | keep the cake on Mom's lap tidy | Snowball blaster, Fix the cake |
| 4 Shhh, Mom's asleep | do not wake Mom | Lullaby train, Tiptoe |
| 5 Hold on to the balloons! | 7 of 10 balloons on the roof | Car wash, Balloon pump |
| 6 Who said turn left? | Coco tricks you three times at most | Family photo, Teach Coco a tune |

In drive 5 bumps are good: Mom's balloons float above them, and the car hops up to catch one. Nobody in the car tells you which way to steer, except Coco in drive 6: the parrot's green sign, dashed and with a feather, always points the wrong way; a cracker keeps the parrot quiet for a while. The story of both is in [`aunt-kate-design.md`](aunt-kate-design.md).

**Stars:** three per drive: on time, 70% of the buttons, and the drive's own rule. Each star, 18 in all, unlocks one thing for the car in the garage. All drives can be picked from the map. The bin on the map starts from scratch, after asking.

## Change the balance

Every number is in [`src/config.ts`](src/config.ts). The useful ones:

- `mom.pothole`, `bump`, `squeeze`, `rumble`, `sink`: how fast she worries and calms down
- `time.retry`: how generous the clock is after being late
- `help.rest`: the pause of the Solomiia button
- `wobble`: how easily jars and cake get upset
- `car.cruise`: the pace of the whole game; change the times with it

The time for each drive (`time`, **the main difficulty dial**) and everything on the road are in [`src/drives.ts`](src/drives.ts). To see the effect, let bots play every drive 30 times at three skill levels (a few seconds):

```bash
node scripts/run-ts.mjs games/grandparents-road/scripts/balance.ts
```

At the moment beginners arrive on the first try in 93-100% of drives, and average and good players always. A child who never presses anything arrives on the second try.

## The restaurant's name

The second stop of drive 1 shows the name and logo of McDonald's, as the owner of this project asked. That is a registered trademark, used here for a private, free game. To switch the building, sign and all packages to our own parody "MacDack", change one word in [`src/brand.ts`](src/brand.ts):

```ts
export const BRAND = 'macdack' as BrandId;
```

## Models

All models are made with Python scripts in [`blender`](blender), without downloads or AI generators; [`blender/briefs.md`](blender/briefs.md) has the plan. `blender/road-trip.blend` holds everything side by side for looking around. The scripts are the source: change them, not the file.

```bash
games/grandparents-road/blender/build.sh
```

```bash
npm run models -- grandparents-road
```

`build.sh car` builds only one part. `blender/save_blend.py` writes the `.blend` again.

## Choices made where the brief left room

- **Mom worries faster than in the brief** (pothole 42 instead of 20, bump 30 instead of 12, squeezing past 20 instead of 12, calming down 0.7 per second instead of 2). With the original numbers her "STOP THE CAR!" never came. Even now careful players rarely see it.
- Small things such as flowers and fences are drawn only near the car, things behind the camera not at all, and only near things cast shadows. That keeps every frame light.
- Solomiia, Dad, Mom and the pigs are drawn only in the mirror while driving, because the camera looks at the back of the car. A pig that leans out of the window is drawn outside too.
- Mom, Dad, Solomiia and the pigs use copies of the first game's scripts, with new movements for sitting, driving and holding things.
- A few models are bigger than the guideline of 2,000 triangles for props: houses, rooms and the playground (4,000-13,000) and the car (about 16,000 with wheels and seats, guideline 12,000). The whole picture stays inside its budget.
- In the drives, buttons already collected and stars already won are never lost.

## Tests

`npm test` covers steering, animals and vehicles that can never be hit, the button's choices, the meter, time and retries, a free way past everything on all drives, every star, every mini-game, the car-sick pigs, Mom's jobs, and saving. In the browser console, `window.dev` (development only) jumps anywhere, for example `dev.drive(3, 900)`, `dev.mini(2, 1)` or `dev.play(4)`.
