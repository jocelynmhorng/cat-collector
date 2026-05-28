# CLAUDE.md

Context for Claude Code working in this repository.

## What this is

Cat Collector — a cat-collecting app prototype. The user photographs cats,
saves them to a journal, and the app generates a pixelated "catavator" sprite
from each photo's colors and coat pattern. Inspired by Neko Atsume; the
differentiator is using real cat photos as the source for the avatars.

## Goal and stage

- This is a **portfolio / design case study**, not a shipped product.
- It is a **web React prototype** (Vite + React). The user has mentioned iOS
  native eventually — that would be a separate Swift/SwiftUI rebuild, not a port.
- Prioritize clear, readable code and good UX over production hardening.

## Current structure

- Single-file app: everything is in `src/App.jsx` (~780 lines).
- Three tabs behind a tab bar: Journal, Add, Settings.
- Cat Detail is a **child screen of Journal** (pushed when a cat is tapped),
  not a fourth tab.

## The catavator system (the core feature)

- The cat sprite is a layered asset: 6 layers (base, belly, markings, patches,
  lineart, eyes), each a 14x20 grid of palette-index | null. It is embedded as
  the `SPRITE` constant in App.jsx. Source of truth is `cat-sprite.json`.
- A "pattern" (solid / tuxedo / tabby / calico) is just which layers render.
- Add Cat flow: upload photo -> crop modal opens (drag a box over the cat) ->
  back inline on the Add Cat screen: dominant colors are extracted (median-cut),
  a coat pattern is guessed by heuristic, the user can correct the pattern with
  chips, and a live catavator preview renders.
- On save, each cat record stores `colors[]`, `pattern`, and `palette{}`.
- The catavator renders in the Journal grid cards and on Cat Detail.

## Known limitations / next tasks

1. **No persistence** — cat data is in React state and resets on reload.
   This is the most important next task before the app is demoable.
2. **Single-file** — App.jsx should be split into per-screen component files
   plus a shared data store/context.
3. **Crop is a coarse rectangle**, not true subject isolation. A busy
   background can still contaminate extracted colors.
4. **Pattern heuristic guesses wrong sometimes** — by design; the chips are the
   correction path. Not a bug.
5. "Add more details" button on Cat Detail is non-functional.

## Conventions

- Styling is inline-style objects with a `C` color-token object and a `RADIUS`
  constant. Keep this approach unless the user asks to switch to CSS/Tailwind.
- Icons are inline SVG (Lucide paths) in the `ICON_PATHS` map — NO external
  icon dependency. Do not reintroduce the Iconify CDN.
- Fonts: Fredoka (display) and Nunito (body), loaded in `index.html`.

## Things to confirm with the user before doing

- Any switch to a different styling system (Tailwind, CSS modules).
- Any move toward the native iOS build (different language, different repo).
- Adding dependencies — keep the dependency list minimal.
