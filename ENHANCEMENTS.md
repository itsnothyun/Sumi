# Sumi: enhancement plan

> **Note (2026-12-03, before publishing):** the captured reference code, the beautified copies of it and the screenshots that showed the reference site were moved out of this repository, and the history was rewritten. Paths to them and commit hashes quoted below may no longer resolve.

Written 2026-12-03 after reading the whole project (`README.md`, `notes/AUDIT.md`, `replica/*`) and rendering the replica in headless Chromium at 1440×900 @2x.

## 1. Current state

**What exists.** `replica/` is a no-build, no-dependency page: `index.html` (55 lines), `styles.css` (236), `app.js` (1,148, one IIFE). A Canvas 2D engine rasterises six swimmer species (koi, shark, orca, manta, turtle, jelly) into an 8×12 px cell grid, shades each cell from the coverage gradient, and blits pre-tinted letter tiles from a glyph atlas. A fixed 60 Hz step runs steering (wander, separation, pointer shyness, click ripples, typing "make room", wall look-ahead, predator/school behaviour). The right panel is generated from a 70-entry `KNOBS` table, state round-trips through the URL hash, and `window.__shoal.debug` exposes freeze/step/render hooks. `source/` and `notes/*.pretty.js` are the captured reference, for study only.

**Stack.** Plain HTML/CSS/JS, served with `python3 -m http.server --directory replica`. No package.json, no tests, no build.

**What works.** 60 rAF/s at defaults; hash parsing with per-type validation; atlas blitting through `createImageBitmap`; wall steering never lets swimmers leave the pond; the knob panel, presets, share link, HUD (`?debug`, Ctrl+Shift+D) and per-creature selection all function; console is clean apart from a missing favicon.

**What is rough or broken** (measured before any change: draw 2.2 ms/frame at 5 koi, 4.8 ms at 10 mixed; `applyPage()` 10.4 ms):

| # | Problem | Evidence |
|---|---|---|
| B1 | Bodies render broken into pieces, tails often vanish. Lateral samples are spaced `0.03·S` (≈5.7 px at S=190) while the normaliser assumes one sample per half-cell (4 px), so most cells get 3–4 samples against a divisor of 6 and fall under the `edge` threshold. | `app.js:727-731` (`latStep`), `app.js:745` (`divisor`) |
| B2 | Edge specks, fringe, wake, bubbles and ripples draw as solid grey rounded blocks instead of small marks. The atlas fills special tiles with `bg = colr` and then draws the glyph in the same colour, so the glyph is invisible and the cell is opaque. | `app.js:226-229`, `put()` at `app.js:196-213` |
| B3 | No body undulation. The spine follows the position history only; `phase` animates fins but the body never bends with a travelling wave, so fish glide like stiff cut-outs. | `draw()` `app.js:728-734` (no lateral offset), `step()` `app.js:660` |
| B4 | Every slider/colour/text input calls `applyPage()` → `buildAtlas()` (≈5,000 `roundRect` + `fillText`, ~10 ms), even for knobs that do not touch the atlas (speed, wake, avoid…). Dragging a slider drops frames. | `app.js:984`, `app.js:269` |
| B5 | Per-frame allocations: a new `Float32Array(cols·rows)` for the blur, `palette()` (dozens of `mixHex` strings) once or twice per frame, a `fin` closure per coverage call (~1,700 per swimmer), `particles.filter`, `Array.from(ramp)`. | `app.js:754`, `769`, `854`, `342`, `696`, `773` |
| B6 | `spineAt()` walks the history from the start for each of ~55 samples per swimmer (O(n²) per fish per frame). | `app.js:505-523`, called at `730` |
| B7 | No reduced-motion path and no way to pause. Continuous motion beside other content fails WCAG 2.2.2 (Pause, Stop, Hide) and ignores `prefers-reduced-motion`. The CSS caustics, card pulse and chip lift also animate unconditionally. | `frame()` `app.js:868`, `styles.css:113-121`, `164-169` |
| B8 | Simulation keeps running while the pond is hidden (Code tab) or scrolled off-screen; only `document.hidden` pauses. | `app.js:870`, `showCode()` `1097` |
| B9 | Keyboard/AT gaps: segmented selects are clickable `<span>`s (not focusable), toggles have no `aria-pressed`, the textarea has no label, the canvas is not hidden from AT, buttons have no reset (UA grey chrome on tabs and `×`) and there is no visible focus style. | `app.js:1010-1024`, `999-1008`, `index.html:31`, `styles.css` (no `:focus-visible`) |
| B10 | Branding and assets are the reference's: top bar reads "MetalForge / Shoal", the code tab offers a `<shoal-sea>` tag that does not exist, and `assets/fonts/Shoal*.woff2` were decoded from the reference bundle (AUDIT third pass), i.e. shipped reference assets with no licence. | `index.html:6,11`, `app.js:267`, `styles.css:1-12` |
| B11 | Colour-first defaults (red/gold koi, blue-violet `--accent #6f6ff0`, teal wake, blue caustics), at odds with the monochrome direction. | `app.js:48,55`, `styles.css:27,115-118` |
| B12 | Hash colours are not validated (`#zzz` gives `NaN` strings to the canvas), and dark-mode colour edits (`koiRedDark` etc.) never reach the hash, so a dark share link loses them. | `app.js:98-99`, `writeHash()` `899-907` |

## 2. Ranked improvements

Ranked by value for effort. ✅ = built in this pass (see §4).

1. ✅ **Continuous bodies (B1).** Sample across the body at `0.5·min(cellW, cellH)` px, matching the normaliser. Biggest visual win for one line of maths.
2. ✅ **Specks as marks, not blocks (B2).** Special tiles draw only the glyph (or the small square) in the speck/wake ink, no cell fill.
3. ✅ **Natural swimming (B3).** Our own midline kinematics: lateral offset `h(c,t) = A·S·(a0 + a1·c + a2·c²)·sin(φ − k·c)` with a Videler–Hess style envelope (small at the head, largest at the tail), wave number ≈ one body wave per length, tail-beat frequency tied to swim speed (Strouhal-style), per-species amplitude (koi/shark lateral, orca/manta/turtle/jelly almost none from above), plus a small thrust surge per beat.
4. ✅ **Rebuild the atlas only when it changes (B4)** and cache the palette per look change.
5. ✅ **Allocation-free frame (B5, B6):** preallocated blur buffer, hoisted fin test, incremental spine walk with a per-fish arc-length table, in-place particle compaction.
6. ✅ **Reduced motion + pause (B7, B8):** honour `prefers-reduced-motion` (slower, calmer swimmers, no ripples' burst, no caustic drift or UI bounces), a Pause/Play button and `k` shortcut, auto-pause when the pond is hidden, off-screen (IntersectionObserver) or the window is blurred.
7. ✅ **Monochrome-first (B11):** neutral "sumi" ink palette by default, neutral accent, grey wake and caustics; the colour set stays one toggle away (`colorful`), with a "Colour" preset.
8. ✅ **Our own identity and licensed fonts (B10):** top bar "Sumi", `<sumi-pond>` snippet labelled as a sketch, Geist / Geist Mono (OFL-1.1) replacing the decoded reference fonts.
9. ✅ **Keyboard and AT (B9):** real buttons with `aria-pressed`, labelled textarea, `aria-hidden` canvas plus a live description, `:focus-visible` rings, button resets.
10. ✅ **Hash hardening (B12):** hex validation; dark colour variants written as `<key>Dark`.
11. **Visual regression check.** A Playwright (Apache-2.0) script that freezes the sim with `debug.freeze/step`, screenshots fixed seeds per species and both themes, and diffs. The scratch harness used for this pass is a starting point.
12. **Render in a worker.** Move `step()`+`draw()` to an `OffscreenCanvas` worker so the panel never competes with the sim; worthwhile once swimmer counts go above ~15.
13. **Smoother wander.** Replace the value-noise wander with simplex noise (`simplex-noise`, MIT) or a Reynolds wander circle; value noise has visible direction kinks at lattice points.
14. **Swimmer depth.** Give each fish a depth `z` that scales size, tone and mist so the pond reads as layered water; occlusion by depth instead of last-writer-wins per cell.
15. **Panel polish.** Collapsible groups, a search box for 70 knobs, and paired light/dark swatches for colour knobs. Tweakpane (MIT) or lil-gui (MIT) would give this off the shelf but would also bring their own look; a small in-house version keeps the quiet style.
16. **Real embed.** Package the engine as a `<sumi-pond>` custom element with a shadow root so the Code tab's snippet is true.
17. **Tests for maths.** Unit tests for `halfWidth`, `coverage`, `spineAt`, hash parse (node `--test`, no deps).

## 3. Research: libraries, references, papers

Checked on GitHub 2026-12-03 (stars / licence / last push).

| Resource | Stars | Licence | Last push | What it gives us |
|---|---|---|---|---|
| [vercel/geist-font](https://github.com/vercel/geist-font) via `@fontsource-variable/geist{,-mono}` 5.3.0 | 3.8k | OFL-1.1 | 2026-11 | **Adopted.** Quiet grotesk + mono with variable weight; replaces the reference fonts. Licence text shipped in `replica/assets/fonts/OFL.txt`. |
| [rsms/inter](https://github.com/rsms/inter), [IBM/plex](https://github.com/IBM/plex), [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono) | 20k / 12k / 13k | OFL-1.1 | active | Alternatives if the owner prefers another voice (Plex Mono has the most "typewriter" letter tiles). |
| [microsoft/playwright](https://github.com/microsoft/playwright) | 102k | Apache-2.0 | 2026-12 | Used (playwright-core, outside the repo) for screenshots and benchmarks; basis for improvement 11. |
| [jwagner/simplex-noise.js](https://github.com/jwagner/simplex-noise.js) | 1.9k | MIT | 2024-07 | Smooth, seedable 2D/3D noise for wander and caustics (improvement 13). Small, stable, no deps. |
| [cocopon/tweakpane](https://github.com/cocopon/tweakpane) | 4.8k | MIT | 2026-03 | Mature parameter panel (folders, colour, monitors). Option for improvement 15. |
| [georgealways/lil-gui](https://github.com/georgealways/lil-gui) | 1.7k | MIT | 2025-10 | Lighter dat.gui successor; same use. |
| [mrdoob/stats.js](https://github.com/mrdoob/stats.js) | 9.2k | MIT | 2024-10 | Frame-time graph; our HUD covers most of it. |
| [mrdoob/three.js](https://github.com/mrdoob/three.js) `AsciiEffect` | 120k | MIT | 2026-12 | Reference for luminance→glyph ramps; technique only, we do not need WebGL. |
| [ertdfgcvb/play.core](https://github.com/ertdfgcvb/play.core) | 0.5k | Apache-2.0 | 2026-11 | Text-mode rendering playground; good study for cell-based shading and glyph ramps. |
| [GarrettGunnell/AcerolaFX](https://github.com/GarrettGunnell/AcerolaFX) | 1.3k | MIT | 2024-06 | ASCII shader with edge-aware glyph choice (study: pick directional glyphs like `/ \ | -` along body outlines). |
| [mattdesl/canvas-sketch](https://github.com/mattdesl/canvas-sketch) | 5.3k | MIT | 2026-06 | Frame export for stills/loops if the owner wants a film or poster pipeline. |
| [chenglou/pretext](https://github.com/chenglou/pretext) | 51k | NOASSERTION | 2026-11 | Text measurement/layout without DOM; interesting for "make room" around real text lines, but the licence is not declared by GitHub, so **study only** until checked. |
| [nature-of-code/noc-book-2](https://github.com/nature-of-code/noc-book-2), [beneater/boids](https://github.com/beneater/boids) | 2.0k / 0.4k | none declared | — | **Study only** (no licence): steering and flocking explanations. |

Papers and references (technique, written in our own code):

- C. Reynolds, *Flocks, Herds, and Schools: A Distributed Behavioral Model* (SIGGRAPH 1987) and *Steering Behaviors for Autonomous Characters* (GDC 1999): separation/cohesion, wander circle, flee/pursue, containment, which is what `step()` already approximates.
- J. J. Videler & F. Hess, *Fast continuous swimming of two pelagic predators, saithe and mackerel: a kinematic analysis*, J. Exp. Biol. 109 (1984): quadratic lateral-amplitude envelope along the body, used for the midline wave.
- M. J. Lighthill, *Note on the swimming of slender fish*, J. Fluid Mech. 9 (1960): travelling-wave body kinematics with wave speed above swim speed.
- G. K. Taylor, R. L. Nudds, A. L. R. Thomas, *Flying and swimming animals cruise at a Strouhal number tuned for high power efficiency*, Nature 425 (2003): St = f·A/U ≈ 0.2–0.4, used to tie tail-beat frequency to speed.
- W3C WCAG 2.2 SC 2.2.2 *Pause, Stop, Hide* and SC 2.3.3 *Animation from Interactions*; MDN `prefers-reduced-motion`.

## 4. Built in this pass

Items 1–10 above, one commit each (see `git log`). Screenshots are in `notes/enhance-2026-12-03/`: `before-*.png` vs `after-*.png` (default light, dark, 10 mixed swimmers, colour toggle, phone width) and `swim-strip-{before,after}.png` (one koi over six 0.2 s steps; after, the body bends with the tail beat).

Measured in headless Chromium 1440×900 @2x, median of three runs:

| | Before | After |
|---|---|---|
| `draw()` at defaults (5 koi) | 2.2 ms | 1.7 ms, while sampling ~2× denser and adding the body wave |
| `draw()` 10 mixed swimmers | 6.0 ms | 5.8 ms |
| Cost of one slider input (`applyPage`) | 12.8 ms (full atlas rebuild) | 0.04 ms |
| rAF rate | 60 | 60 |
| Console | favicon 404 | clean |

Verified behaviours: calm motion under `prefers-reduced-motion` (sim at 0.42×, caustics off, no click ripples); Pause button and `k` stop the sim (typing `k` in the box does not); the Code view stops the sim; Tab order runs top bar → box → chips → panel with visible focus; keyboard Enter on a segment applies it and keeps focus; clicking a caption no longer changes a value; `#koiRed=zzz` is ignored; `koiRedDark` survives the share link; no horizontal scroll at 390 px.

Also fixed on the way: the ramp's top step could pick the eye glyph (bodies full of `o`); `q`/`blur` kept last frame's values at the margins (possible ghost tiles); top bar wrapped on phones.

Not changed: `KNOBS` names and ranges, the `window.__shoal` API (only added `debug.pause/paused/calm`), the hash format (only added `<key>Dark`).

## 5. Open decisions for the owner

- **Fonts.** Geist/Geist Mono replace the decoded reference fonts. If you prefer a warmer mono for the tiles, IBM Plex Mono (OFL) is a one-file swap.
- **Default palette.** Monochrome is now the default; the colour koi remain behind the `Colourful` toggle and the `Colour` preset. Say if you want colour back as default.
- **`source/` and `notes/*.pretty.js`** hold the reference's code in the repo. They are never served by `replica/`, but if this repo ever leaves your machine they should be removed or kept out of it.
