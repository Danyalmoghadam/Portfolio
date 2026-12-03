# Danyal Moghadam Doust — personal site

Next.js 16 (App Router) + Tailwind CSS 4. One page, statically prerendered.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000, hot reload
# or the production build:
npm run build && npm start
```

## Digital twin chat

"Ask my digital twin" is an AI chat that answers visitors' questions about the career. It knows only
what's in `src/content/profile.ts`; the system prompt is built from that file in
[`src/lib/twin-prompt.ts`](src/lib/twin-prompt.ts), so editing the profile updates the twin too.

It talks to any OpenAI-compatible endpoint. Copy `.env.example` to `.env.local` and fill it in
(read by [`src/lib/server-env.ts`](src/lib/server-env.ts); a `.env` one level above this folder also works):

```bash
OPENAI_API_KEY=...
OPENAI_API_BASE=https://api.openai.com/v1  # optional, any OpenAI-compatible base URL
DDR_ROUTER_MODEL=gpt-4o-mini               # model name
# TWIN_MODEL=...                           # optional override just for the twin
# OPENROUTER_API_KEY=...                   # used only if OPENAI_API_KEY is absent
```

Restart the server after changing them. The API route (`src/app/api/twin/route.ts`) streams replies,
caps message length and history, times out after 45 s, and rate-limits each IP to 30 requests per 10 minutes.

On desktop the chat window can be dragged by its title bar, resized from any edge or corner, expanded
(double-click the title bar), or docked back to the corner; its position is remembered. On phones it opens full-screen.

## Edit content

Everything on the page comes from [`src/content/profile.ts`](src/content/profile.ts):

- `profile.links`: LinkedIn / GitHub / Google Scholar URLs; set ones appear in the header, contact section and footer.
- `journey`: roles and degrees. Leave `end` out for a current role; it gets the energized feeder and a live tenure.
- `publications`, `projects`, `recognition`, `training`, `toolkit`.
- `caseStudies`: portfolio slots. One with an `href` becomes the featured live card; the rest show as "Coming soon".

Dates are Gregorian months converted from the Persian résumé (each Persian month → the Gregorian month it starts in).

## Design notes

- Palette: RAL 7035 switchgear grey (`--cabinet`), ink, safety yellow (`--signal`), and three phase colours for the oscilloscope. Tokens live in `src/app/globals.css`.
- Type: Archivo Expanded (display), IBM Plex Sans (body), IBM Plex Mono (labels), Vazirmatn (Persian name).
- `src/components/Scope.tsx`: the three-phase oscilloscope in the hero. Hover to probe instantaneous values.
- `src/components/Journey.tsx`: career timeline drawn as a single-line diagram (breakers, disconnectors, transformers).

## Deploy to Vercel

1. Push this folder to GitHub and import the repo at [vercel.com/new](https://vercel.com/new). Vercel detects Next.js; keep the defaults.
2. In **Settings → Environment Variables**, add `OPENAI_API_KEY`, `OPENAI_API_BASE` and `DDR_ROUTER_MODEL` (Production and Preview).
3. Deploy. Every push to `main` redeploys automatically.

The page is static; only `/api/twin` runs as a serverless function (`maxDuration` 60 s). The rate limit is in memory, so it applies per function instance.

## Deploy to Render

The site is not purely static: `/api/twin` needs a running server, so deploy it as a **Web Service**, not a Static Site.

- One click: Render → **New → Blueprint**, pick this repo; it reads `render.yaml`.
- Or manually: **New → Web Service**, runtime Node, build `npm ci && npm run build`, start `npm start`.
- Environment variables: `OPENAI_API_KEY`, `OPENAI_API_BASE`, `DDR_ROUTER_MODEL`, and `NODE_VERSION=22`.

Next.js reads Render's `PORT` automatically. On the free plan the service sleeps after inactivity, so the first visit can take ~30–60 s.
