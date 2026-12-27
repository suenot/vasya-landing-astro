# Landing copy notes: iPhone from source (2026-12-27)

Rule: meanings first, then variants, then the body, written by one author (Claude), recorded here.

## Meanings
1. There is a way to get the app on an iPhone today, although it is not in the App Store.
2. The reader does not have to know iOS development: Claude Code does the build, on the reader's own Mac.
3. How far it is checked: in the simulator, not on a real iPhone. A reader who spends an evening on it must know this first.

Dropped from the card: the Apple ID, the signature that ends after 7 days with a free account, Xcode and its size. The guide says them, and the prompt makes Claude Code say them at the right step.

## Main button
- "Copy the prompt for Claude Code" (chosen: says what the click does and what the text is for)
- "Copy prompt" (for what?)
- "Copy the Claude Code prompt" (reads as a prompt that belongs to Claude Code)
- "Install with Claude Code" (promises an installation, the click only copies)
- "Build with Claude Code" (the same)
- "Let Claude Code build it" (does not say that something is copied)
- "Get the iOS prompt" ("get" is vague)
- "Copy instructions for your agent" (which agent?)
- "Ask Claude Code to install it" (the click asks nobody)
- "Copy, paste, install" (a slogan, and too easy a promise)

Russian: "Скопировать промпт для Claude Code".

## Second button
"Build it yourself" ("Собрать самому") opens the guide. Rejected: "Read the guide" (does not say it is a way without Claude Code), "Build from source" (repeats the note).

## Note
- "Not in the App Store yet. Claude Code builds the app on your Mac and puts it on your iPhone. So far we have checked it in the iOS simulator." (chosen: all three meanings, one sentence each)
- "Build it from source: you need a Mac and an iPhone." (meaning 2 and 3 are lost)
- "Paste the prompt into Claude Code on your Mac. It does the rest." (not true: some steps in Xcode and on the phone are left to the reader)
- "Experimental: checked in the simulator only." (says nothing about how it works)

## Prompt
It is the prompt from `docs/ios.md` of vasyaapp, in English and in Russian. The two places are changed together. It keeps the Telegram keys out of the chat, asks before every installation and names the steps that only the owner of the iPhone can do.
