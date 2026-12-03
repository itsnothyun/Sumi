<p align="center">
  <img src="docs/brand/header.png" width="640" alt="Sumi: icon and dot-matrix name">
</p>

<p align="center">A pond of fish drawn in letters that swim around the page and make room while you type.</p>

<p align="center">
  <img src="notes/enhance-2026-12-03/after-default.png" width="820" alt="Sumi: monochrome letter-koi around the 'Ask the pond.' prompt, with the parameter panel on the right">
</p>

## What it is

Sumi is an ink-and-paper study of a letter-drawn fish shoal animation. It started as a study of
the Shoal demo at metalforge.xyz/shoal and became our own rebuild in `replica/`:

- A Canvas 2D engine draws six kinds of swimmer (koi, shark, orca, manta, turtle, jelly) as a grid
  of letter tiles. Each body is rasterised into an 8×12 px cell grid, shaded from its coverage
  and lit from one direction, then drawn as glyphs from a pre-rendered atlas.
- Swimmers wander, keep their distance, shy away from the pointer, flee click ripples, and
  move out of the way of the text box while you type. Bodies bend with a travelling wave.
- Monochrome by default, with a colour set one toggle away.
- A side panel of about 70 parameters, presets, and a share link that stores the state in the URL
  hash.
- Pause and play (button or `k`), a calmer mode for `prefers-reduced-motion`, keyboard and
  screen-reader support.

The text box is a prop: pressing Enter sends a ripple through the pond and calls an optional `onAsk` hook. Nothing is sent over the network.

<p align="center">
  <img src="notes/enhance-2026-12-03/after-dark.png" width="400" alt="Sumi in dark mode">
  &nbsp;
  <img src="notes/enhance-2026-12-03/after-mixed.png" width="400" alt="Sumi with mixed species">
</p>

## Run it

No build step and no dependencies. Serve the folder and open the printed URL:

```sh
python3 -m http.server --directory replica
```

Add `?debug` to the URL (or press Ctrl+Shift+D) for the HUD.

## Structure

| Path | What it holds |
|---|---|
| `replica/` | The app: `index.html`, `styles.css`, `app.js` (engine, panel and state), `assets/fonts/` (Geist, Geist Mono and their OFL licence) |
| `replica/icons/` | Favicon and touch icons generated from `docs/brand/icon.svg` |
| `ENHANCEMENTS.md` | Current state, ranked improvements, researched libraries, what was built and open decisions |
| `notes/AUDIT.md` | Our written analysis of how a letter-drawn pond works, with the parameters we matched |
| `notes/enhance-2026-12-03/` | Screenshots of the current version |
| `docs/brand/` | Icon masters (`symbol.svg`, `icon.svg`, `icon-full-bleed.svg`), `icon.png` (1024), `header.png`, `concepts.png` (the three concepts and why one was chosen) and `explorations/` (earlier image-model sketches) |

## Credits and licences

- **Licence**: our code is MIT licensed (see [LICENSE](LICENSE)).
- **Fonts**: [Geist and Geist Mono](https://github.com/vercel/geist-font), SIL Open Font
  License 1.1 (`replica/assets/fonts/OFL.txt`).
- **Inspiration**: the Shoal demo at metalforge.xyz/shoal. Sumi is an independent rebuild; this
  repository contains none of that site's code, fonts or images. The captured material we studied is
  not ours to redistribute and is kept out of the repository.
- The icon is our own dot-matrix drawing, built as SVG following the [logo-design skill](https://github.com/kaankiziltug/logo-design-skill) (MIT); see `docs/brand/`.
