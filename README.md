# Bookling

**Read books and manga to feed and evolve your virtual pet.**

A small pet game where *reading is the food*. You log the pages and manga chapters you read, earn coins, buy berries and feed your creature. It levels up, evolves, and when its line is complete the next one arrives, all the way through the 151 creatures of the first generation.

It runs entirely in your browser, installs on your phone like an app, works offline, has no accounts and no tracking.

<p>
  <img src="docs/screenshots/pet.png" alt="The pet screen" width="24%">
  <img src="docs/screenshots/read.png" alt="Logging reading and the streak" width="24%">
  <img src="docs/screenshots/dex.png" alt="Badges and the dex" width="24%">
  <img src="docs/screenshots/settings.png" alt="Settings, install and backup" width="24%">
</p>

> **Project status: hobby project, maintained at my own pace.**
> I built this for myself and shared it. There is no roadmap, no support and no response-time promise.
> **I don't accept pull requests.** If you want to take it further, fork it and make it yours (MIT).
> Ideas and suggestions are welcome in [Discussions](../../discussions), and bug reports in [Issues](../../issues).

## Try it

Open the app in your browser: **https://bruthethe.github.io/bookling/**

### Install it on your phone (recommended)

- **Android (Chrome):** menu ⋮ → **Install app** (or *Add to Home screen*).
- **iPhone (Safari):** Share → **Add to Home Screen**.
- **Desktop (Chrome / Edge):** the install icon in the address bar.

Installed, it opens full screen with its own icon and works without a connection.

## How it works

1. **Log what you read.** 1 book page = 1 coin, 1 manga chapter = 10 coins. Reading on consecutive days builds a **streak** that boosts your coins (up to +50%), and a **grace day** covers one missed day.
2. **Buy berries** with coins at the berry stand. Some turn out to be an **onigiri 🍙** (2× XP) or a **burger 🍔** (5× XP), with a pity counter so luck can't ignore you forever.
3. **Feed your pet.** Berries give XP. Hunger drops over real time (even with the app closed), and a very hungry pet gets no XP from berries, so don't let it starve.
4. **Level up and evolve.** Lines of three stages evolve at levels 16 and 32, lines of two at level 15. Finish a line and the next creature appears. Completing certain lines earns **badges**.
5. **Finished a whole book?** One tap gives a coin bonus and a free snack with a better chance of being special.

All the numbers (coin rates, berry price, XP) can be tuned in **Settings → Economy**. The full rules are listed in **Settings → How it works** and in [docs/DESIGN.md](docs/DESIGN.md).

## Back up your progress (important)

There are no accounts and no server. **Your progress lives only in your browser**, so clearing site data, switching phones or browsers, or (on some systems) a long time without opening the app can erase it. A manual backup takes ten seconds:

**Save a backup**
1. Open **Settings → Backup**.
2. Tap **Generate code**. A long block of text appears and is **copied to your clipboard automatically** (the **Copy** button copies it again).
3. Paste it somewhere safe: a notes app, a message to yourself, a password manager.

**Restore a backup**
1. Open **Settings → Backup** on the new device or browser.
2. Paste the code into the box.
3. Tap **Import code**.

Good to know:
- Make a backup now and then, for example after a long reading session, and always before changing phones or clearing browser data.
- The code contains your progress and settings. It does **not** contain sprites: they download again by themselves (or re-import your own files).
- On iPhone, an app added to the Home Screen has its own storage, separate from Safari. Use a backup code to move your progress between the two.
- Settings shows whether the browser has agreed to protect the storage from automatic cleanup. Even then, keep a backup.
- Only paste codes you generated yourself. Imports are validated, but treat codes from strangers like any untrusted input.

## Sprites and Pokémon

Bookling is an **unofficial fan project**. It is not affiliated with, endorsed by or connected to Nintendo, Creatures Inc., GAME FREAK inc. or The Pokémon Company. Pokémon and its characters are trademarks of their respective owners.

**The app's source code contains no Pokémon artwork.** The only exception is the four screenshots in `docs/screenshots`, which show a sprite so you can see what the app looks like. By default, when your pet reaches a creature, the app fetches that creature's sprite from the open [PokeAPI/sprites](https://github.com/PokeAPI/sprites) project (via `raw.githubusercontent.com`, with jsDelivr as a backup) and stores it in your browser so it works offline. Only the creatures your pet has reached are fetched, unless you press **Download all sprites for offline**.

- Don't want any fetching? Turn off **Load sprites automatically** in Settings. Creatures then use original placeholder art drawn by the app.
- Prefer your own art? In Settings you can import image files named by dex number (`1.gif`, `25.png`, ...) or a ZIP of them. Your files take priority over downloaded ones.
- If you fork this project, please don't commit third-party artwork to the code. Retake the screenshots with the placeholder art (turn off automatic sprite loading) if you want to stay clear of it.

## Privacy

- No accounts, no analytics, no cookies, no ads, no server of mine.
- Everything you do is stored on your device (`localStorage` and IndexedDB).
- The only network requests are the optional sprite downloads above, sent without cookies or referrer.
- The app ships a strict Content-Security-Policy: no inline scripts or styles, and only the sprite hosts are reachable.

## Run it locally

No build step and no dependencies. It uses ES modules, so open it through a local web server (not `file://`):

```sh
python -m http.server 8000
# then open http://localhost:8000
```

The service worker only registers on `https` or `localhost`.

## Project layout

```
index.html            app shell and UI
css/style.css         styles (no inline styles: the CSP forbids them)
js/data.js            evolution lines, badge data
js/state.js           game state, validation of anything imported, backup codes
js/economy.js         rules: hunger, levels, evolution, streak, berries
js/sprites.js         sprite storage (IndexedDB) and the lazy fetcher
js/theme.js           app colours derived from the current sprite
js/art.js             original placeholder creature art
js/ui.js              rendering
js/evolve.js          evolution animation
js/pwa.js             service worker registration, storage persistence, install button
sw.js                 offline support (network first, cache fallback)
manifest.webmanifest  install metadata
vendor/jszip.min.js   JSZip 3.10.1, for importing ZIPs of sprites
scripts/              leak checker and the icon generator
docs/DESIGN.md        rules, architecture and design notes
```

## Feedback and contributions

I'm not accepting code contributions, so please don't open pull requests (they will be closed automatically). You are very welcome to:

- **Fork it** and build your own version: the code is MIT licensed.
- Share ideas in **Discussions**.
- Report bugs in **Issues**, with the steps to reproduce them.

I read things when I have time, and I may never act on them. Thanks for understanding.

## License and credits

- Code: [MIT](LICENSE). The license covers the code only, not any third-party artwork.
- [JSZip](https://stuk.github.io/jszip/) 3.10.1, dual-licensed MIT / GPLv3 (used here under MIT), in `vendor/`.
- Sprites are fetched at run time from [PokeAPI/sprites](https://github.com/PokeAPI/sprites) and belong to their respective owners.
- App icon: the strawberry from [Noto Emoji](https://github.com/googlefonts/noto-emoji) (Apache License 2.0), composed by `scripts/make-icons.py`.
- Flags in the language picker: [flag-icons](https://github.com/lipis/flag-icons) (MIT), in `icons/flags/`.
