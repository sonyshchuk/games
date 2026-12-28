# Our games

A small collection of browser games with one start page. Each game lives in its own folder and appears on the start page by itself.

| Game | Folder |
|---|---|
| 5 more minutes, pleeease! | [`games/five-more-minutes`](games/five-more-minutes/README.md) |
| Are we there yet? | [`games/grandparents-road`](games/grandparents-road/README.md) |

## Run it

Needs Node.js 22.12 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173 for the start page.

**On a phone:** connect it to the same Wi-Fi, open the `Network` address that `npm run dev` prints, and turn the phone sideways. If it does not load, allow incoming connections for Node in the computer's firewall.

## Add a game

```bash
npm run new-game -- space-cats "Space cats"
```

This makes `games/space-cats/` with a small game that already runs (a ball to steer with keys or touch). The first part is the id, used in the web address; the second is the title.

A new game starts as a **draft**: you see it while developing, but it is not published. When it is finished:

1. Add a cover picture, `games/space-cats/cover.jpg` (16:10, about 960x600; `.png` and `.webp` work too).
2. Set `status` to `ready` in `games/space-cats/game.json`.

## Settings

`games/<id>/game.json`, one per game:

| Setting | Meaning |
|---|---|
| `title`, `tagline` | Name and one-line description on the card |
| `color` | Card colour, such as `#7fd45c` |
| `order` | Lower numbers come first |
| `status` | `ready`: can be played. `soon`: shown with a "Soon!" label, not clickable. `draft`: only visible while developing |

`hub/site.json` holds the browser tab title and the heading of the start page.

## Where things are

- `index.html`, `hub/`: the start page
- `games/<id>/`: everything that belongs to one game (code, tests, cover, Blender files)
- `public/games/<id>/`: its models, pictures and sounds
- `templates/game/`: the starter that `npm run new-game` copies
- `scripts/`: shared tools

Games share the web address, so each must save its progress under a `localStorage` key that starts with its own id.

## Other commands

| Command | What it does |
|---|---|
| `npm test` | Tests of the start page and of every game |
| `npm run build` | Type check, then the finished site in `dist/` |
| `npm run preview` | Serves the finished site |
| `npm run models -- <id>` | Compresses `games/<id>/blender/export/*.glb` into `public/games/<id>/models/` |

## Publish

**GitHub Pages:** in the repository's Settings → Pages, set Source to "GitHub Actions" once. After that, every push to `main` is tested and published by `.github/workflows/pages.yml`.

**Anywhere else:** run `npm run build` and upload the **contents** of `dist/` to any static host (Netlify Drop, itch.io). Players need only a browser.
