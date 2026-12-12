# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/). Releases happen when I feel like it.

## [Unreleased]

## [0.6.1] - 2026-12-11

### Fixed
- Shared links now show a proper preview image (a strawberry with the app name) instead of the first image on the page, which had become the UK flag.

## [0.6.0] - 2026-12-11

### Added
- Portuguese (Brazil) and Spanish translations, with a language picker (real flag images, so they also show on Windows) at the top of Settings. The first language is picked from the browser; the choice is kept on the device and is not part of the backup code.

## [0.5.0] - 2026-12-11

### Changed
- Backup: saving and restoring are now separate. Restore is hidden behind "Restore from a backup…" with its own empty field and a two-tap confirmation; "Start over" is hidden too.
- The History log is replaced by a Stats card (pages, chapters, books, coins spent, snacks eaten). Backup codes no longer grow with use.
- Backup codes are about 3× shorter (`BK1.…`), carry a check that rejects truncated or mistyped codes, and ignore line breaks added by chat apps. Codes in the old format can still be restored.
- Importing sprites and badges now has size limits (2 MB per file, 30 MB per ZIP, 2000 files), checked before unzipping, so a booby-trapped ZIP can't freeze the page.
- Saves from very old versions that predate the stored day streak start the streak over.

## [0.4.0] - 2026-12-08

### Changed
- Buying berries now opens a window with one sticker card per kind received, replacing the small tags under the berry stand.
- The feed buttons now read "Give 🍓".
- The golden ✨ and crystal 💎 berries are now an onigiri 🍙 and a burger 🍔. Same odds and XP; saved progress carries over.
- The installed app's top bar is near-black instead of orange.
- New app icon and favicon: a strawberry on light red.

## [0.3.0] - 2026-12-06

### Added
- Evolution animation: the creature flashes white faster and faster, then the new form fades in with a pop, a burst of stars and the app colours shifting to match. With "reduce motion" on in the system, a calm cross-fade plays instead (no flashing, no stars).

### Fixed
- Dark mode: switching the system theme while the app was open left text light on a light background. Light/dark colours are now computed in CSS from the creature's hue only.
- Text on the dynamic accent colours (buttons, active tab, dex numbers) is now always readable: black or white is picked by lightness, and every pair measured at 4.5:1 or better across 24 hues in both modes.

## [0.2.0] - 2026-12-06

### Added
- Copy button for the backup code, and "Generate code" now copies it automatically. Both buttons show a "Copied ✓" confirmation.

### Changed
- Settings reorganized: Install comes first, and Economy, Sprites, Backup and How it works are collapsible sections.

### Fixed
- Updates could take a while to show up: the service worker now always revalidates files with the server instead of trusting the browser's HTTP cache (GitHub Pages keeps files for 10 minutes).

## [0.1.0] - first public version

### Added
- Reading-powered pet game: log pages and manga chapters, earn coins, buy berries, feed, level up and evolve through the 151 first-generation creatures, with badges, day streak with a grace day, golden and crystal berries, and a "finished a book" bonus.
- Installable PWA with original icons, offline support and a request for persistent storage.
- Sprites fetched on demand from the open PokeAPI/sprites project and kept for offline use, with a toggle, a "download all" button and your own files taking priority. No artwork is stored in this repository.
- Manual backup and restore through a text code.
- Adaptive theme colours derived from the current creature's sprite.

### Security
- Strict Content-Security-Policy (no inline script or style, only the sprite hosts allowed).
- Everything imported (backup codes, stored data) is validated and clamped before use.
- Leak checker run as a pre-commit hook and in CI, plus gitleaks.

### Changed
- Rewritten from a single-file Portuguese prototype into ES modules with an English interface. Backup codes from the prototype still import.
