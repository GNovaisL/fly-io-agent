# 🎄 Ellie Devlog — Hack-mas Fly.io 2026

> My dog reads my git commits and narrates the devlog. She wears an ugly sweater. This is a serious product.

**Ellie Devlog** is a tiny personal agent running on a [Fly.io Sprite](https://fly.io/hackmas/) that turns recent git commits into a friendly, tester-facing devlog — written and narrated by **Ellie Maria**, my caramel dog, in her most gloriously ugly Christmas sweater.

Built during **Hack-mas 2026** (Dec 26, 2026 – Jan 1, 2027).

## What it does

1. **Reads commits** — from the public GitHub API for this repository (`GNovaisL/fly-io-agent`), or from a local sample file for demos. The commit titles are the raw material; nothing private is read.
2. **Writes the devlog** — Claude, reached through the Sprites **Anthropic connector** (the required Sprites connector for this entry), rewrites raw commit messages into a warm, funny changelog for game testers, in Ellie's voice. The API key lives in the Fly.io connector and never enters the Sprite. If the gateway fails, a local template keeps the demo standing.
3. **Narrates it** — text-to-speech audio of the devlog, with a play button on the page.
4. **Serves a gloriously ugly page** — blinking lights, sweater energy, devlog of the day, and a play button. Ugly on purpose. Ugly with pride. 🧶

The page shows where the text came from: **"gerado via Claude via conector Sprites"** when Claude wrote it, or a template-fallback badge when it didn't.

## Why

I'm building an idle squad game solo. Testers don't read commit logs; they *do* listen to a dog in a sweater telling them what changed. Ellie Devlog is my personal release-notes agent — and a love letter to ugly sweaters.

## Privacy note

The game repo is private and is **never** exposed here. This repo only contains the agent code and **fictional sample commits** (`examples/`). The demo reads this public repository's own commits.

## Structure

```
.
├── server.mjs    # the whole agent: fetch commits → generate devlog → serve page
├── prompts/      # Ellie's voice: devlog prompt template
├── examples/     # fictional sample commits for demo/testing
└── README-HACKMAS.md  # setup, demo script and submission checklist
```

## Running it

No dependencies — plain Node.js.

```bash
node server.mjs
# open http://localhost:8080
```

Without configuration it generates the devlog from a local template, so the demo never dies. To have Claude write it through the Sprites Anthropic connector, point the app process (and only the app process) at the connector gateway:

```bash
ANTHROPIC_BASE_URL=http://sprite.internal/v1/gateway/anthropic/<connector-id> \
ANTHROPIC_API_KEY=sprites \
GITHUB_REPO=GNovaisL/fly-io-agent \
PORT=8080 \
node server.mjs
```

Find the gateway address inside the Sprite with `sprite-env connectors find anthropic`. The generated devlog is cached for 10 minutes, and a failed Claude call is retried once before falling back to the template.

## Prizes we're shamelessly aiming for

- 🏆 Main prize — a genuinely useful personal agent
- 🧶 Ugliest sweater — have you seen the page?

---

Made with 🎄, git history, and one very good dog.
