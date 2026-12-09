# Design notes

Rules, architecture and the reasons behind a few decisions. The in-app version of the rules is generated from the current configuration in **Settings → How it works**.

## Game rules

**Economy** (all editable in Settings → Economy)
- 1 book page = 1 coin. 1 manga chapter = 10 coins.
- A berry costs 5 coins and gives 10 XP.
- Finishing a book gives 50 coins and one free berry rolled with better odds.

**Levels and evolution**
- XP needed to leave level N: `6 + 2 × N`.
- 3-stage lines evolve at levels 16 and 32, max level 40.
- 2-stage lines evolve at level 15, max level 30.
- 1-stage lines have a max level of 20.
- On finishing the max level the line goes into `done` and the next line starts. After the last line the dex is complete.

**Hunger**
- 0-100%. It loses 1 point every 6 minutes (10 per hour), computed from wall-clock time, so it keeps dropping with the app closed.
- Each berry restores 25. **Below 50% a berry only feeds the pet and gives no XP** (checked before eating).
- No other penalty: the pet never dies.

**Streak**
- A day counts when reading was logged, by local date.
- +5% reading coins per consecutive day from day 2, capped at +50% on day 11.
- Every 7 consecutive days you bank 1 grace day (max 1), which covers one missed day.

**Special food**
- Each purchased berry rolls: common 90.5%, onigiri 8% (2× XP), burger 1.5% (5× XP).
- Pity: the 50th purchase in a row without a special one is guaranteed special (85% onigiri, 15% burger).
- "Finished a book" rolls 50% common, 40% onigiri, 10% burger.
- Special food can only be given at 50% hunger or more, so it isn't wasted. (In the code and saves they are still `gold` and `crystal`.)

**Badges**: 8, earned on completing the line that ends at dex #18, #38, #57, #76, #94, #112, #132 and #151 (the effort is split roughly evenly).

## Architecture

Plain ES modules, no build, no framework. State is one object `S` that every module imports and mutates in place; `main.js` wires the buttons, saves, then calls `render()`.

| Module | Responsibility |
| --- | --- |
| `data.js` | Evolution lines, badge positions and shapes |
| `state.js` | The state object, `sanitize()` for anything coming from outside, backup export/import |
| `economy.js` | All rules above. Pure game logic plus toasts |
| `sprites.js` | IndexedDB store, lazy fetcher with a concurrency limit, import of files/ZIP |
| `theme.js` | Reads a 32×32 sample of the current sprite and derives the app colours |
| `art.js` | Original placeholder art, generated as SVG per dex number |
| `ui.js` | Rendering from state (text goes through `textContent` or is built from numbers only) |
| `evolve.js` | Evolution animation (CSS-class driven; calm cross-fade when reduced motion is on) |
| `pwa.js` | Service worker, `storage.persist()`, install button |

**Persistence**
- `localStorage['bookling-v1']`: the game state (JSON).
- IndexedDB `bookling-sprites`, store `s`: blobs. Numeric key = a file the user imported, `rN` = a fetched sprite, `bN` = a badge image.
- Sprite priority: imported > fetched > placeholder art.

**Log entries** are `{ d: 'YYYY-MM-DD', k: 'pages' | 'chaps' | '', t: text }`. The streak is rebuilt from the dates of the `pages`/`chaps` entries, never from text.

## Decisions worth knowing

- **No sprites in the code.** They are third-party artwork (the README screenshots are the one deliberate exception). The app fetches them from the open PokeAPI/sprites project at run time, pinned to a commit, and stores them locally.
- **raw.githubusercontent.com first, jsDelivr as fallback.** jsDelivr answers 403 for some files of that (very large) repository, so it can't be the only source.
- **Network-first service worker.** Updates are never served stale and files can't end up half old, half new. The cache is only the offline fallback.
- **Strict CSP, no inline anything.** This is why styles live in CSS classes and the sprite hosts are listed explicitly in `connect-src`.
- **Everything imported is untrusted.** `sanitize()` rebuilds the state from the default object's keys, so unknown keys and prototype tricks are dropped and every field is clamped.

## Making a release

1. Update `CHANGELOG.md`.
2. In `sw.js`, bump `CACHE` and make sure `SHELL` lists every file the app needs (a missing file makes the service worker install fail).
3. Run the leak check: `node scripts/check-secrets.mjs --all`.
4. Tag it (`git tag vX.Y.Z`) and push. GitHub Pages deploys from `main`.
