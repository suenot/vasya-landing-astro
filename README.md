# vasya.app

The public site of [VasyaApp](https://github.com/suenot/vasyaapp), the messenger client for Telegram, WhatsApp, email, Discord, LinkedIn, X, Instagram, Pinterest, TikTok, Threads, Facebook and YouTube comments: https://www.vasya.app. One page with an interactive demo of the app in the hero, the features, the channels, the architecture and the downloads, plus a changelog page, privacy and terms. English and Russian.

## Stack

- [Astro](https://astro.build) 5, static output (`astro.config.mjs`), with the React integration for a few components.
- Plain TypeScript for the hero demo, no framework.
- Deployed by Vercel from `master`.

## Layout

| Path | What |
| --- | --- |
| `src/pages/index.astro` | The page; its markup is also the demo's first paint and its no-JS version. |
| `src/pages/changelog.astro`, `src/data/changelog.json` | The app's release notes page. |
| `src/data/translations.json` | Every text of the site, `en` and `ru`; the page switches language in place. |
| `src/scripts/demo.ts` | The interactive demo: invented chats, search, tabs, voice, attachments, chat menu, QR, settings, bulk leave, the agent column, and the account rail. |
| `src/scripts/railLayout.ts` | Where the demo's accounts sit in the rail: a copy of the app's `src/store/railLayout.ts` rules (order, folders, drag and drop, keyboard moves). Keep it in step with the app. |
| `src/scripts/railDrag.ts` | Drag and drop in the rail (pointer and touch, insertion line, spring-open folders, glide into place), the app's `railDrag.ts` without Solid. |
| `src/scripts/motion.ts`, `src/styles/motion.css` | The hero story and scroll motion; off with reduced motion. |
| `src/styles/` | Page, demo and section styles. |
| `docs/copy-notes-*.md` | Why the texts say what they say: meanings, variants, the choice. |
| `scripts/gen-og.ts` | Renders `public/og.png`. |

The demo stores nothing: a reload brings back the starting chats and rail.

## Commands

| Command | Action |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at `localhost:4321` |
| `npm run build` | Build the site to `dist/` |
| `npm run preview` | Serve the build locally |
| `npm test` | Tests of the rail rules (the app's own cases) and of finding the latest release (`bun test scripts`) |
| `npm run gen-og` | Regenerate the Open Graph image |

The app's version and download links are read at build time: from the GitHub API, or from GitHub's "latest release" page when the API refuses. A CI build that gets neither fails, so the published site keeps its working links.

Version and changes: `package.json` and [CHANGELOG.md](CHANGELOG.md).
