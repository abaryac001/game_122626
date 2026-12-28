# Kautuka (कौतुक)

*Kautuka* — amusement, playful diversion. A portal for small browser games.

Built with React, TypeScript, and Vite. Games render on HTML canvas with
synthesized sound via the Web Audio API — no assets, no backend.

**Play live:** https://abaryac001.github.io/kautuka/

## Games

| Game | Sanskrit name | Route | Description |
|------|---------------|-------|-------------|
| Ahi | अहि — "the seizer" | `#/ahi` | Classic Snake: wrap-around board, obstacles mode, synthesized SFX |
| Gulli Danda | गुल्ली डंडा — "India's desi cricket" | `#/gulli-danda` | Time your swing, advance down the village field, race the CPU to 50 |

## Development

```bash
npm install
npm run dev      # dev server
npm run build    # typecheck + production build to dist/
npm run lint     # oxlint
```

## Deployment

GitHub Pages via `.github/workflows/deploy.yml` — every push to `main`
builds `dist/` and deploys automatically. Vite `base` is set to `/kautuka/`
in `vite.config.ts`.

## Specs

Behavioral specs and design docs live in `openspec/` (OpenSpec).
