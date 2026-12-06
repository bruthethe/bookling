# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/). Releases happen when I feel like it.

## [Unreleased]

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
