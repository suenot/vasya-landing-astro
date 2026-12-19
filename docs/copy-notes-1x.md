# Copy notes: site for app 1.x (2026-12-19)

Why: the site still described the 0.x app ("The Telegram Client for Deep Focus", accounts in a row, v0.8.0 downloads)
and promised two things the downloads do not do (notifications only from favorites, local Whisper by default).

## Meanings (what the reader should take away)

Chosen:
- A. All your messengers in one window: Telegram, plus WhatsApp and Email in beta. Accounts sit on one rail and group into named folders (Work, Home). Main meaning, carries the hero.
- B. Less noise, with real tools: mute, the Favorites tab, pin and archive, leave dozens of channels at once.
- C. Voice messages as text: Deepgram with your own key; local Whisper only in a source build.
- D. AI agents on your terms: Claude Code or Codex read, or read and reply; you pick accounts and key lifetime (1 hour to 7 days); never edit, delete or forward.
- E. No middleman: the desktop app runs the messaging engine itself, sessions stay on the computer.
- F. 32 interface languages, free, open source (goes to the download line, not the hero).

Dropped:
- Speed numbers: measured for the web app; the desktop keeps the older data path.
- "ADHD-friendly": no feature backs it beyond B.
- "Notifications only from favorites": not in the app.

## Headline variants (meaning A, hint of B)

1. All your messengers in one quiet window  <- winner
2. All your chats. One calm window.
3. Telegram, WhatsApp and Email in one window
4. One window for every chat, none of the noise
5. Every account on one rail
6. Your messengers, sorted into Work and Home
7. Chats without the noise
8. Stop switching apps. Keep your focus.
9. One inbox for Telegram, WhatsApp and Email
10. The messenger for people who need to focus
11. Every chat, every account, one quiet window
12. A quiet messenger for many accounts

ru: "Все мессенджеры в одном тихом окне" (also tried: "Все чаты в одном спокойном окне", "Telegram, WhatsApp и почта в одном окне", "Все аккаунты на одной панели", "Работа и дом по папкам, без шума").

Why 1: it names the main promise (all messengers, one window) and the second one (quiet) in six words.
3 and 9 are more concrete but put two beta services into the headline. 5 and 6 describe a UI detail, not the gain.
8 and 10 promise focus without saying how.

## Subtitle variants

a. Telegram, WhatsApp and Email side by side. Accounts sit in a rail on the left and group into folders like Work and Home. Mute what is loud, read voice messages as text.
b. Keep every account in a rail on the left, group them into folders, mute the noise. Voice messages arrive as text.
c. Telegram today, WhatsApp and Email in beta. One rail for all your accounts, folders for Work and Home, voice messages you can read.

Winner: a + c. It says what works now and what is beta, then the rail and folders, then the two noise tools.
"Telegram today, WhatsApp and Email in beta. Every account sits on one rail, sorted into folders like Work and Home. Mute the loud chats and read voice messages as text."

## Cards

- Voice messages as text: Deepgram with your own key, or local Whisper in a source build (C).
- Less noise: mute, Favorites tab, pin and archive, bulk leave (B). Replaces the false "only favorites notify".
- Accounts on one rail: three messengers, folders by drag and drop (A).
- No middleman: engine inside the desktop app (E). Replaces the false "local Whisper, data never leaves".
- AI agents on your terms (D). Replaces "Agent-Native API", which said how it is built, not what you get.
- Native app: Rust and Tauri, macOS, Windows, Linux, plus Android. "Maximum speed" cut as unmeasured.

## Demo hint under the mockup (2026-12-19, vasya-landing-astro#5)

Why: the demo now matches the app (agent column, search, three tabs), and the old hint promised a list of clicks
("switch accounts, open the Work folder, write a message, leave channels in bulk") that read like a manual.
The hint must promise only what works in the demo.

Meanings, candidates:
- A. The demo is live, not a picture: every control works. Chosen, implied by "Попробуйте".
- B. The agent sees the open chat and drafts a reply. Chosen: the new thing in the app and the reason for the right column.
- C. Several accounts in one window, switched on the left. Chosen: the main promise of the hero.
- D. Voice messages arrive as text. Dropped here: the story in the mockup already shows it.
- E. Bulk leave of channels. Dropped here: a power feature, found by the checklist icon.
- F. Search across chats. Dropped: everyone expects search to work.
- G. Data is invented, nothing is sent. Dropped: true but it is reassurance, not a reason to click.

Variants (ru):
1. Попробуйте: откройте любой чат, и агент справа предложит ответ. Аккаунты переключаются слева.
2. Это живое демо: откройте чат, и агент справа напишет черновик ответа.
3. Нажмите на чат слева: агент справа прочитает его и предложит ответ.
4. Попробуйте: переключите аккаунт слева, найдите чат поиском, вставьте черновик агента и отправьте.
5. Все кнопки работают: откройте чат, послушайте голосовое, вставьте ответ агента.
6. Демо работает как приложение: аккаунты слева, поиск по чатам, агент справа.
7. Кликайте смело: данные выдуманные, ничего никуда не уходит.
8. Попробуйте: откройте чат и нажмите Вставить в панели агента.
9. Каждая кнопка в демо работает. Начните с чата Артема.
10. Попробуйте: поиск, папка Работа, голосовое, ответ агента и выход из каналов разом.
11. Это не картинка: переключайте аккаунты, ищите чаты, отправляйте сообщения.

Winner: 1. It gives one action (open a chat) and its visible result (the agent drafts a reply), then the second
meaning (accounts on the left) in five words. 4 and 10 are checklists again. 2 and 3 skip the accounts.
6 describes the layout instead of an action. 8 names a button the reader has not seen yet. 7 and 9 say nothing about the product.
On narrow screens the agent opens from the strip on the right edge, so "справа" stays true.

en: "Try it: open any chat and the agent on the right drafts a reply. Switch accounts on the left."

## Web card (0.2.1)

The card said "Coming soon", but the web version works: the owner uses it. There is no hosted service; each person runs it on their own Mac (vasya-workspace `deploy/local`).

Meanings, kept: (1) the web version works today; (2) nothing is hosted, it runs on your computer. Left to the guide: the install command and the prerequisites.

Button variants: Run it yourself / Run locally / Install on your computer / Self-host / Setup guide / Open in your own browser / Deploy yourself / Run on your Mac / Local version / How to run it. Winner: "Run it yourself (macOS)", "Запустить у себя (macOS)": a verb that says what you do, and the platform in brackets like the other buttons ("Apple Silicon (.dmg)"). "Self-host" reads as jargon to someone who wants a messenger.

Note variants: "There is no hosted service, the web version runs on your computer" / "Runs in your browser, you run the server yourself" / "Your server, any browser" / "We host nothing, everything runs on 127.0.0.1". Winner: "Opens in your browser and runs on your own computer. There is no hosted service." It says both meanings in plain words; 127.0.0.1 is for the guide.
