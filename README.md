# Cat Collector

A cat-collecting app prototype — photograph cats, save them to a journal, and
the app generates a pixelated "catavator" sprite from each photo's colors and
coat pattern.

This is a **web React prototype** built for a portfolio/design case study.
A native iOS build would be a separate effort (see "Roadmap").

## Quick start

```bash
npm install
npm run dev
```

See `SETUP.md` for full details.

## Current features

- **Three-tab navigation**: Journal · Add (+) · Settings (inline SVG icons)
- **Add Cat**: photo upload, then a crop step, then inline color extraction +
  pattern detection + a live catavator preview, plus name/date/location/memo
- **Catavator engine**: extracts dominant colors from the cropped photo,
  guesses a coat pattern (solid/tuxedo/tabby/calico), user can correct it, and
  renders a recolored layered pixel sprite
- **Cat Journal**: grid of saved cats showing each catavator, with filter chips
  (All / Recently added / Favorites)
- **Cat Detail**: full info, the catavator, source colors, favorite toggle
- **Settings**: stats and data reset

## Known limitations (intentional, for a prototype)

- Data is in-memory only — it resets on page reload. No persistence yet.
- The crop is a coarse rectangle, not true subject isolation; busy backgrounds
  can still contaminate the extracted colors.
- The pattern guess is a heuristic and is wrong sometimes — the correction
  chips are the intended fix.
- "Add more details" on the Cat Detail screen is a non-functional button.

## Roadmap

1. **Persistence** — localStorage (web) or Core Data / SwiftData (native).
2. **Component split** — break the single `App.jsx` into per-screen files.
3. **Better subject isolation** — replace the rectangle crop with an ML cutout.
4. **Animations**, then a **virtual world**, per the original concept.

## Stack

- React 18
- Vite 5
- Inline SVG icons (Lucide paths) — no external icon dependency
- shadcn-style component structure (radius scale, chip/card shapes)
