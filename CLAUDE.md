@AGENTS.md

# CLAUDE.md

Personal portfolio site for **Danyal Moghadam Doust** (دانیال مقدم دوست), a power electrical engineer
in Ahvaz, Iran, working at the intersection of power systems and machine learning: grid / EV-charging
load forecasting, deep RL for charging prices, substation design, and applied LLM/RAG work. Currently
an AI instructor at the National Iranian Drilling Company and a power engineer at Tasha Machine
Manufacturing; MSc from Iran University of Science and Technology, BSc from Shahid Chamran University
of Ahvaz.

The site is one page with an AI "digital twin" chat that answers visitors' questions about the career.

## Stack

- Next.js 16 (App Router, Turbopack, `cacheComponents`), React 19, TypeScript, Tailwind CSS 4
  (via the `@tailwindcss/turbopack` loader in `next.config.ts`, not PostCSS).
- No database, no auth. The only server code is `POST /api/twin`.
- Next 16 differs from older versions: check `node_modules/next/dist/docs/` before using an API.

## Commands

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # must pass before pushing; Vercel runs the same command
npm run lint
```

There are no tests. Verify changes with `npm run build && npm run lint`.

## Layout

| Path | What it is |
|---|---|
| `src/content/profile.ts` | **Single source of truth** for all content: profile, links, `journey` (roles/degrees), publications, projects, recognition, training, toolkit, `caseStudies`. |
| `src/app/page.tsx` | The whole page (header, hero, about, journey, research, portfolio, contact, footer). Server component. |
| `src/app/layout.tsx` | Fonts (Archivo, IBM Plex Sans/Mono, Vazirmatn) and metadata. |
| `src/app/globals.css` | Design tokens (`--cabinet`, `--signal`, phase colours) and Tailwind theme. |
| `src/components/Scope.tsx` | Animated three-phase oscilloscope in the hero (client). |
| `src/components/Journey.tsx` | Career timeline drawn as a single-line electrical diagram (client). |
| `src/components/Twin.tsx` + `useFloatingWindow.ts` | Digital-twin chat UI: draggable/resizable window on desktop, full-screen on phones; position saved in `localStorage`. |
| `src/components/Reveal.tsx`, `CopyEmail.tsx` | Scroll-reveal wrapper, copy-to-clipboard email. |
| `src/app/api/twin/route.ts` | Streams chat replies from any OpenAI-compatible endpoint. Caps history (16 turns) and length (1500 chars), 45 s timeout, per-IP rate limit (30 req / 10 min, in-memory). |
| `src/lib/twin-prompt.ts` | Builds the twin's system prompt from `profile.ts`. |
| `src/lib/server-env.ts` | Reads env vars: `process.env` first, then falls back to a `.env` one directory above the app (the original local setup). |

## Conventions

- **Edit content only in `profile.ts`.** The page and the twin's knowledge both derive from it, so they never drift.
- Dates are `YYYY-MM` Gregorian, converted from the Persian résumé (each Solar Hijri month → the Gregorian month it starts in). Omit `end` for an ongoing role.
- A `caseStudies` entry with `href` becomes the featured live card; entries without one show as "Coming soon" and the twin is told they are unpublished.
- Empty strings in `profile.links` hide that link everywhere.
- The twin must never invent facts: keep the guardrails in `systemPrompt()` intact when editing it.
- Design language is industrial switchgear: RAL 7035 grey, ink, safety-yellow accents, mono labels. Keep new UI consistent with the tokens in `globals.css`.

## Environment & secrets

Server-only variables (see `.env.example`):

- `OPENAI_API_KEY` (required for the twin), `OPENAI_API_BASE` (default `https://api.openai.com/v1`), `DDR_ROUTER_MODEL` (default `gpt-4o-mini`)
- Optional: `TWIN_MODEL`, `OPENROUTER_API_KEY` / `OPENROUTER_BASE_URL` / `OPENROUTER_MODEL` (fallback provider)

Never commit real keys. `.env*` is git-ignored except `.env.example`. Without a key the site still works; the twin replies with a 503 "offline" message.

## Deployment (Vercel)

- Framework preset: Next.js; root directory: the repo root (this folder). Build `npm run build`, no custom output dir.
- Set the env vars above in Vercel → Project Settings → Environment Variables, then redeploy.
- `/api/twin` exports `maxDuration = 60` so the 45 s upstream timeout fits the function limit.
- The rate limiter is in memory, so on serverless it is per instance (best effort, not global).

## Deployment (Render)

- Must be a **Web Service** (Node), not a Static Site, because of `/api/twin`. Config lives in `render.yaml`.
- Build `npm ci && npm run build`, start `npm start`; Next binds to Render's `PORT`. `NODE_VERSION=22`.
- Same env vars as above; `OPENAI_API_KEY` and `OPENAI_API_BASE` are set in the dashboard (`sync: false`).
- One long-running instance, so the in-memory rate limiter works as intended there.
