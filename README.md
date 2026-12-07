# Alexander Klondiras — Portfolio

Static Next.js (App Router) portfolio for freelance film editor Alexander Klondiras, Stockholm.

## Stack

- Next.js App Router + React + TypeScript
- CSS Modules + CSS variables (no UI library)
- Client components only for theme toggle and video dialog
- No backend, API routes, or server actions

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build (homepage is statically prerendered)
npm start       # serve the production build
```

## Theme

- Default: dark
- Preference is stored in `localStorage` under `ak-theme`
- Applied before first paint via an inline boot script (no flash)

## Adding films

Edit `data/projects.ts`. Each project needs:

| Field | Notes |
| --- | --- |
| `title` | Display title |
| `poster` | Path under `public/` (e.g. `/images/work-01.jpg`) |
| `video` | `{ kind: "mp4", src }`, `{ kind: "vimeo", id }`, `{ kind: "youtube", id }`, or `{ kind: "missing", note }` |
| `wide` | Optional — spans full grid width |

Put poster stills in `public/images/`. Prefer external hosts for large video files.

If a real video URL is not available yet, keep `kind: "missing"` with a clear note. Do not attach unrelated demo footage.

## Deploy on Vercel (import)

1. Push this repo to GitHub.
2. In Vercel: **Add New… → Project → Import** the GitHub repo.
3. Framework Preset: **Next.js** (defaults are fine).
4. Do **not** set `output: 'export'` or a custom `dist` directory.
5. Deploy.

This README is prepared for Vercel import; publishing is left to you.
