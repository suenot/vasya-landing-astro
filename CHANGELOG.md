# Changelog

## [Unreleased]

## [0.1.1] - 2026-12-19

### Fixed

- The version the site falls back to when the GitHub API does not answer at build time is now v1.15.1, not v0.8.0, so the badge and download links stay current even then.

## [0.1.0] - 2026-12-19

### Changed

- The site now describes the 1.x app. New headline "All your messengers in one quiet window": Telegram, with WhatsApp and Email in beta, accounts on one rail, folders such as Work and Home. Feature cards, page title, meta description and the OG image follow. Copy choices are in `docs/copy-notes-1x.md`.
- The hero demo shows the account rail: four accounts with a messenger badge each and a Work folder that unfolds in place. Clicking an account switches to its own chat list. All names are invented.
- Release, changelog and source links point to `suenot/vasyaapp`, so the version badge and download buttons can follow the app's releases.

### Fixed

- Two cards promised things the downloads do not do. "Notifications only from favorites" became the real noise tools (mute, Favorites tab, pin and archive, bulk leave). "Local Whisper, data never leaves your device" became "No middleman": the desktop app runs the engine itself; local Whisper is mentioned only for builds from source. The privacy and terms pages say the same.

## [0.0.3] - 2026-12-14

### Changed

- Architecture section: WhatsApp and Email are no longer marked "Planned" but "Beta"; a new block explains the three WhatsApp ways (with the ban risk of the personal-number one), translation with the reader's own AI key, and Claude Code through MCP. English and Russian. Copy choices are in `docs/copy-notes-channels.md`.

## [0.0.2] - 2026-11-21

### Fixed

- Show versioned notes from the Vasyapp repository on the public changelog, including versions without a downloadable release.
