# 🎄 Ellie Devlog — Hack-mas Fly.io 2026

> My dog reads my git commits and narrates the devlog. She wears an ugly sweater. This is a serious product.

**Ellie Devlog** is a tiny personal agent running on a [Fly.io Sprite](https://fly.io/hackmas/) that turns recent git commits from my game project into a friendly, tester-facing devlog — written and narrated by **Ellie Maria**, my caramel dog, in her most gloriously ugly Christmas sweater.

Built during **Hack-mas 2026** (Dec 26, 2026 – Jan 1, 2027).

## What it does

1. **Reads commits** — via the Sprites **GitHub connector** (the required connector for this entry), or from a local sample file for demos.
2. **Writes the devlog** — an LLM (Claude connector) rewrites raw commit messages into a warm, funny changelog for game testers, in Ellie's voice.
3. **Narrates it** — text-to-speech audio of the devlog (optional Deepgram connector if available; simple TTS fallback otherwise).
4. **Serves a gloriously ugly page** — blinking lights, sweater energy, devlog of the day, and a play button. Ugly on purpose. Ugly with pride. 🧶

## Why

I'm building an idle squad game solo. Testers don't read commit logs; they *do* listen to a dog in a sweater telling them what changed. Ellie Devlog is my personal release-notes agent — and a love letter to ugly sweaters.

## Privacy note

The game repo is private and is **never** exposed here. This repo only contains the agent code and **fictional sample commits** (`examples/`). Real devlogs use only commit titles I explicitly approve.

## Structure

```
.
├── src/          # agent code (fetch commits → generate devlog → serve page)
├── prompts/      # Ellie's voice: devlog prompt template
├── examples/     # fictional sample commits for demo/testing
├── public/       # the ugly sweater page (static assets)
└── output/       # generated devlogs (markdown + audio), gitignored if desired
```

## Running it

_TODO during Hack-mas: one command to generate today's devlog, one to serve the page._

## Prizes we're shamelessly aiming for

- 🏆 Main prize — a genuinely useful personal agent
- 🧶 Ugliest sweater — have you seen the page?
- 🎙️ Deepgram partner prize — if narration runs on their TTS

---

Made with 🎄, git history, and one very good dog.
