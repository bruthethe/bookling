# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/). Releases happen when I feel like it.

## [Unreleased]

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
