# 🐱 Cat Collector

A cat-collecting app prototype — snap a photo of a cat, save it to your journal, and watch the app turn it into a pixelated "catavator" sprite generated from that photo's actual colors and coat pattern.

Built as a web React prototype for my portfolio / design case study. A native iOS build is on the roadmap, but treated as a separate effort for now.

## Quick Start

```bash
npm install
npm run dev
```

See [`SETUP.md`](./SETUP.md) for full setup details.

## Current Features

- **Three-tab navigation** — Journal · Add (+) · Settings, with inline SVG icons
- **Add Cat flow** — photo upload → crop → inline color extraction + pattern detection + a live catavator preview → name/date/location/memo
- **Catavator engine** — extracts dominant colors from the cropped photo, guesses a coat pattern (solid / tuxedo / tabby / calico), lets you correct it, and renders a recolored layered pixel sprite
- **Cat Journal** — grid of saved cats showing each catavator, with filter chips (All / Recently added / Favorites)
- **Cat Detail** — full profile view with the catavator, source colors, and a favorite toggle
- **Settings** — stats and a data reset option

## Known Limitations *(intentional, for a prototype)*

- Data is in-memory only — it resets on page reload. No persistence yet.
- Cropping is a coarse rectangle, not true subject isolation, so busy backgrounds can still sneak into the extracted colors.
- Pattern detection is a heuristic and gets it wrong sometimes — the correction chips are the intended fix, not a bug.
- "Add more details" on the Cat Detail screen is currently a non-functional placeholder.

## Roadmap

1. **Persistence** — localStorage (web) or Core Data / SwiftData (native)
2. **Component split** — break the single `App.jsx` into per-screen files
3. **Better subject isolation** — swap the rectangle crop for an ML-based cutout
4. **Animations → a virtual world**, per the original concept

## Stack

- React 18
- Vite 5
- Inline SVG icons (Lucide paths) — no external icon dependency
- shadcn-style component structure (radius scale, chip/card shapes)

---

*A little project born from wanting to turn my cat photos into something more fun than a camera roll.*
