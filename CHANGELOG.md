# Changelog

## [Unreleased]

## [0.14.0] - 2026-12-27

### Added
- The card about social networks says that posts to X, Instagram and TikTok can be published from the app (vasyaapp 1.34.0). Choice recorded in `docs/copy-notes-posts.md`.

## [0.13.0] - 2026-12-27

### Added
- **The iOS card offers a way to install the app** instead of "Coming Soon": a button copies a ready prompt for Claude Code, which builds Vasyapp from source on the reader's Mac and installs it on their iPhone. The prompt can be read on the card, in English and Russian, and a second button opens the guide for those who build it themselves. The card says that the app has been checked in the simulator only. Choice recorded in `docs/copy-notes-ios.md`.
- On an iPhone or iPad the iOS card is highlighted. Before, the site took an iPhone for a Mac.

### Removed
- Four files in `src/fonts` that were web pages saved under font names. Nothing used them.

## [0.12.0] - 2026-12-24

### Added
- **Facebook on the site, in beta.** It is the twelfth channel in the architecture section and joins the other social networks in their card, because the conditions are the same: sign in on the network's own page, web version only, unofficial, and the network can restrict the account. The terms name it too, in English and Russian, and so does the page description, which is English only. Choice recorded in `docs/copy-notes-facebook.md`.

### Changed
- The channels stand in three full rows of four; on phones in two columns, as before.

## [0.11.1] - 2026-12-24

### Fixed
- **Download links stay current when the GitHub API refuses the build.** The site then showed v1.15.1 and offered its files, although newer releases were out. The version now comes from GitHub's "latest release" page in that case, and a build that cannot learn the version stops instead of publishing old links.

## [0.11.0] - 2026-12-24

### Added
- **YouTube comments on the site, in beta.** YouTube is the eleventh channel in the architecture section. The social inbox card says what is different about it: these are public comments, not messages, and Vasya keeps them in a list of their own. The page description and terms name them too, in English and Russian. Choice recorded in `docs/copy-notes-youtube.md`.

### Changed
- The channels stand in rows of four, four and three, in line with the clients above; on phones in two columns, as before.

## [0.10.0] - 2026-12-24

### Added
- **Threads on the site, in beta.** It is the tenth channel in the architecture section and joins LinkedIn, X, Instagram, Pinterest and TikTok in their card, because all six work the same way: sign in on the network's own page, web version only, unofficial, and the network can restrict the account. The page description and terms name it too, in English and Russian. Choice recorded in `docs/copy-notes-threads.md`.

### Changed
- The channels stand in two rows of five; on phones in two columns, as before.

## [0.9.0] - 2026-12-24

### Added
- **TikTok on the site, in beta.** It is the ninth channel in the architecture section and joins LinkedIn, X, Instagram and Pinterest in their card, because all five work the same way: sign in on the network's own page, web version only, unofficial, and the network can restrict the account. The page description and terms name it too, in English and Russian. Choice recorded in `docs/copy-notes-tiktok.md`.

### Changed
- The channels stand in three rows of three; on phones in two columns, as before.

## [0.8.0] - 2026-12-24

### Added
- **Pinterest on the site, in beta.** It is the eighth channel in the architecture section and joins LinkedIn, X and Instagram in their card, because all four work the same way: sign in on the network's own page, web version only, unofficial, and the network can restrict the account. The page description and terms name it too, in English and Russian. Choice recorded in `docs/copy-notes-pinterest.md`.

### Changed
- The hero, the accounts text and the footer say "social networks" instead of listing four names. The names stay in the channels row, the card, the page description and the terms.
- The channels stand in two rows of four; on phones in two columns, as before.

## [0.7.0] - 2026-12-24

### Added
- **Instagram on the site, in beta.** It is the seventh channel in the architecture section and joins LinkedIn and X in their card, because all three work the same way: sign in on the network's own page, web version only, unofficial, and the network can restrict the account. The hero subtitle, feature text, footer, page description and terms name it too, in English and Russian. Choice recorded in `docs/copy-notes-instagram.md`.

### Changed
- The channels row is seven columns wide, and four on screens up to 960 px, where the names no longer fit in one row.

## [0.6.0] - 2026-12-24

### Added
- **X on the site, in beta.** It is the sixth channel in the architecture section and shares the LinkedIn card, because both work the same way: sign in on the network's own page, web version only, unofficial, and the network can restrict the account. The hero subtitle, feature text, footer, page description and terms name it too, in English and Russian. Choice recorded in `docs/copy-notes-x.md`.

## [0.5.0] - 2026-12-23

### Added
- **LinkedIn on the site, in beta.** It is the fifth channel in the architecture section, and a new card says what to know before signing in: web version only, unofficial, and LinkedIn can restrict the account. The hero subtitle, feature text, footer, page description and terms name it too, in English and Russian. Choice recorded in `docs/copy-notes-linkedin.md`.

### Changed
- The channels row is five columns wide, and the cards under it stand two by two.

## [0.4.1] - 2026-12-22

### Fixed
- **Accounts can be combined into a folder in the demo right away.** All four accounts started inside folders, and folders never nest, so dropping one account onto another only reordered them. Telegram and WhatsApp now start loose in the rail, next to the Work folder: drop one onto the other and they make a folder.

## [0.4.0] - 2026-12-21

### Added
- **Drag and drop in the demo's account rail, as in the app.** Drag an account up or down to reorder it; drop it onto another loose account and the two make a new folder, which asks for its name at once; drop it on a folder to add it (a closed folder held under the pointer opens), or drag it out. Folders move as a whole and never nest. A line shows where an item lands, the account or folder that would take it lights up, and moved items glide into place (off with reduced motion). Right-click an account for New folder, Move to a folder and Remove from folder, or a folder for Folder settings (name and one of eight colours), Open or Close and Ungroup; on a touch screen, hold for the same menu. Alt+Up and Alt+Down move the focused item, Escape cancels a drag. The rules are a copy of the app's (`src/scripts/railLayout.ts`), checked with the app's own test cases (`npm test`). Nothing is stored: a reload brings the starting rail back.

### Changed
- The hint under the demo says how: "On the left, switch accounts or drag one onto another to make a folder." (Russian: "Слева переключайте аккаунты или перетащите один на другой, чтобы собрать их в папку."). Choice recorded in `docs/copy-notes-demo-rail.md`.
- README describes this site instead of the Astro starter kit.

## [0.3.1] - 2026-12-21

### Fixed
- The points headline said "Three messengers" while the Channels row shows four. It now says "Four channels" ("Четыре канала" in Russian).

## [0.3.0] - 2026-12-21

### Changed
- The Channels row of the architecture section shows WhatsApp as Live (was Beta) and adds Discord as Beta. The row is four columns wide, two on phones.
- Copy that said WhatsApp is in beta now says Telegram and WhatsApp are live and Email and Discord are in beta: hero subtitle, feature text, footer, architecture subtitle, page description and terms, in English and Russian.

## [0.2.1] - 2026-12-19

### Fixed
- The Web card no longer says "Coming soon". The web version works today, but there is no hosted service, so the card now has "Run it yourself (macOS)", which opens the guide for running it on your own Mac, and a note that it runs on your computer.
- The badge on the card for your system says "Рекомендуется" on the Russian page instead of the English "RECOMMENDED".

## [0.2.0] - 2026-12-19

### Changed

- The demo under the hero now looks like the 1.x app at desktop width: the account rail with folders, the chat list with search, new-chat and select buttons and the All / Contacts / Favorites tabs, the chat, and the agent column on the right (Claude Code and Codex tabs, a "Sees" line, a terminal and a prompt). All data is invented.
- Every control in the demo works. You can switch accounts and fold folders, search the list, switch tabs, open a chat, send a message and get a reply, play and record voice messages, attach a photo or a file, start a group or a channel, mute a chat, see its info or delete it, search inside the chat, show the QR code, change the settings (language, agent, transcription), and select chats to leave them in bulk.
- The agent column reads the open chat and drafts a reply that you insert and send yourself. Below 1280 px the column folds into a slim rail and opens over the chat; on phones the list and the chat take turns.
- The hint under the demo promises only what the demo does.

### Fixed

- Search in the demo did nothing; it now filters the chat list (suenot/vasyaapp#70).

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
