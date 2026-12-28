# 5 more minutes, pleeease!

A cartoon chase game for the browser. Solomiia runs from Mom with two guinea pigs, Capybara and Johnson, whose poops stop the chase. Six levels: five of about 1.5 to 3 minutes, then the school with up to 10. It runs locally: no accounts, no network calls.

## Run it

See the [README of the collection](../../README.md): how to start it, play it on a phone and publish it. While developing, this game is at http://localhost:5173/games/five-more-minutes/index.html

## Controls

| | Computer | Phone |
|---|---|---|
| Run | Arrows or WASD | Joystick on the left |
| Capybara / Johnson poops | 1 / 2 | Buttons on the right |
| Pause | Esc | Pause button |
| Leave the level | Pause, then Exit (back to all games) | the same |

Up + Left or Right keeps turning, in a full circle if you hold it. Left or Right alone is a quarter turn; next to a wall she runs on along it and takes the next opening on that side. Up is straight ahead. She turns only while a button is pressed.

## Levels and progress

Every level can be picked from the start (star button on the title screen). **Play** continues after the last level won. The bin at the top right of the level screen starts from scratch, after asking: stars, outfits and progress are deleted, only the sound setting stays. Progress is stored in the browser.

## Change the balance

Every balance value is in [`src/config.ts`](src/config.ts). The useful ones:

- `mom.accel`: one number per level; how fast Mom gets back to full speed after a stop; lower is easier
- `mom.speed`: her top speed, per level. **The main difficulty dial: lower is easier.**
- `mom.breather`: her rest after cleaning, per level
- `school`: everything about level 6 (number of kids, lesson and break times, how long they hold Mom up)
- `steer`: how sharply she turns
- `poop`: cleaning times and the bonus per snack
- `near`: slow motion and time to react when Mom almost catches Solomiia
- `player.speed`: the pace of the whole game; change `mom.speed` with it
- `player`: also boosts and slowdowns

Level length, mazes and item positions are in [`src/levels.ts`](src/levels.ts).

To see the effect, let bots play every level 60 times (about a minute; `SKILL=average` or `LEVEL=3` runs only a part):

```bash
node scripts/run-ts.mjs games/five-more-minutes/scripts/balance.ts
```

## Level 6: the last bell

- Ten things are spread over the school; two of them are with friends who borrowed them. Packing all ten wins at once, with the star. If the 10 minutes run out first, the level is won without it.
- **Classrooms** (rainbow doors): Mom cannot come in. The clock stands still inside, and Mom loses Solomiia and searches elsewhere.
- **High five:** running past a friend sends them to Mom to show her a drawing (4 seconds). Kids who are simply in Mom's way hold her up for a moment.
- **The bell** switches between lessons (few kids) and breaks (corridors full of running kids).
- If Mom catches her, everything packed stays packed and the clock carries on.
- **The hall** in the middle has a school play: costumed friends on the stage, parents on chairs, and Dad next to them, filming.
  - Stepping into the spotlight lets Solomiia join in for 8 seconds, seen through Dad's phone. Everybody watches, also Mom, and thrown carrots fill the pigs up again. Moving ends it early; after that the stage rests for 50 seconds.
  - When Mom comes close to Dad, he stops her for 5 seconds ("Shh! I am filming!"), at most every 25 seconds.
  - Mom tiptoes in the hall, at 60% of her speed.

## Choices made where the brief left room

- The pace is tuned for a 6-year-old: Solomiia runs 3.6 m/s and Mom 3.9, but she needs about 4 seconds to get up to speed after a corner or a stop (the brief had 5.0 and 5.3-5.7), and there are 3 seconds, not 2, to press a pig button when Mom gets close.
- Mom always looks kind and her hair stays tidy. The pigs have real guinea pig proportions and get only a little rounder from snacks.
- Any snack fills empty pigs up again, so they can poop more than once per level (the brief had one poop each). A pig that is still full gets rounder instead, for a longer clean-up.
- A red-framed "mirror" shows Mom's face when she is close behind, cleaning or distracted. Otherwise she would be off-screen, or seen only from the back.
- Solomiia and the pigs turn their faces to the player at big moments.
- Running past a phone or the neighbour sets it off. It holds Mom for 5 seconds, but only when she comes within 2.5 m of it herself.
- Solomiia enjoys the chase: when Mom is close she grins or squeals, never looks scared.
- The squeaky duck in level 1 makes Mom sprint for 3 seconds.
- Mom cannot enter kid-only gaps, but reaches in if Solomiia hides in one for more than 1.8 seconds.
- Ice cream, scooter and skateboard come back after 14 seconds.
- Unlocked outfits can be combined, but Capybara wears one hat at a time.
- `photos/pigs/` did not exist, so the pigs' fur and patches are invented from the written description. The photo in `photos/` was not opened.
- All models load at the start (about 3 MB), so levels start without waiting.

## Project layout

Paths are inside `games/five-more-minutes/`; the compressed models are in `public/games/five-more-minutes/models/`.

- `src/sim/`: the rules, with no graphics; this is what the tests run
- `src/view/`: scene, characters, effects, endings
- `src/ui/`, `src/input.ts`, `src/audio.ts`, `src/save.ts`, `src/camera.ts`: as named; all sound is generated in code
- Dad (`blender/dad.py`) follows a written description, in the same cartoon style as Mom and Solomiia. In Blender his clothes, beard and shoes are separate objects; `export_dad.py` joins them for the game
- `blender/`: the Python scripts that build every model, and `game-assets.blend`. After exporting from Blender, run `npm run models -- five-more-minutes` in the main folder
- `tests/`, `scripts/`: tests, bots, maze check
- `src/dev.ts`: `window.dev` helpers for the browser console, development only

Not tested on a real phone: touch was checked with simulated touches on an 844x390 screen.
