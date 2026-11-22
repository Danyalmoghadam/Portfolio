# Danyal Moghadam Doust — personal site

Next.js 16 (App Router) + Tailwind CSS 4. One page, statically prerendered.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000, hot reload
# or the production build:
npm run build && npm start
```

## Edit content

Everything on the page comes from [`src/content/profile.ts`](src/content/profile.ts):

- `profile.links`: add LinkedIn / GitHub / Google Scholar URLs and they appear in the contact section.
- `journey`: roles and degrees. Leave `end` out for a current role; it gets the energized feeder and a live tenure.
- `publications`, `projects`, `recognition`, `training`, `toolkit`.
- `caseStudies`: portfolio slots. Give one an `href` and the card switches from "Coming soon" hazard tape to a live link.

Dates are Gregorian months converted from the Persian résumé (each Persian month → the Gregorian month it starts in).

## Design notes

- Palette: RAL 7035 switchgear grey (`--cabinet`), ink, safety yellow (`--signal`), and three phase colours for the oscilloscope. Tokens live in `src/app/globals.css`.
- Type: Archivo Expanded (display), IBM Plex Sans (body), IBM Plex Mono (labels), Vazirmatn (Persian name).
- `src/components/Scope.tsx`: the three-phase oscilloscope in the hero. Hover to probe instantaneous values.
- `src/components/Journey.tsx`: career timeline drawn as a single-line diagram (breakers, disconnectors, transformers).
