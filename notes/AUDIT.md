# Sumi: how a letter-drawn fish pond works

Our own written analysis, made while studying the Shoal demo at metalforge.xyz/shoal (2026-11-30)
and while building `replica/`. It describes the technique in our words and records the numbers we
tuned against. It contains no code from the reference; the captured reference files are kept
outside this repository.

## The idea

Fish are not drawn as sprites. Each fish is a soft shape that is rasterised into a coarse grid of
cells (8 px wide, 12 px tall, 1 px gap, slightly rounded). Every covered cell is then drawn as a
letter. The letter's "thickness" (from a ramp of glyphs that runs from light punctuation to dense
capitals and symbols) and the cell's tone both come from how much of the body covers that cell, so
the fish reads as a picture made of type. Water, grid lines and a soft mist sit behind the canvas
as plain CSS.

## Bodies

- A fish body is a tapered profile along its spine: a small table of half-widths from head to tail,
  smoothly interpolated, with a forked tail fan at the end and fins added as capsule shapes around
  moving points.
- The spine follows the fish's recent path, so the body curves as it turns. In our rebuild the body
  also bends with a travelling wave (small at the head, largest at the tail) whose frequency rises
  with swim speed.
- Koi markings come from seeded value noise over the body, giving each fish a breed pattern (white
  with red patches, all gold, tri-colour, black with patches, a single red crown spot).

## From coverage to letters

1. Sample each body across its width at about half a cell apart and count samples per cell.
2. Normalise the counts and blur them with a small 3×3 kernel so edges fall off softly.
3. Light the result from one direction (default from the upper left, 315°) using the gradient of
   the blurred coverage, so bodies look rounded.
4. Pick a tone level (16 steps) and a glyph from the ramp for each cell; eye cells always use the
   densest glyph. Cells just under the edge threshold become small specks instead of letters.
5. Draw each cell by copying a pre-rendered tile from a glyph atlas (tones × palettes × glyphs),
   which is far cheaper than drawing text every frame.

## Motion and behaviour

- A fixed 60 Hz simulation step with up to four substeps per animation frame; rendering happens once
  per frame and pauses when the page or pond is hidden.
- Forces: a slow noise-driven wander, separation from neighbours, shyness from the pointer, fleeing
  from click ripples, and moving out of the way of the text box while the visitor types. The
  "make room" amount ramps up while typing and relaxes about 1.6 s after typing stops.
- Steering turns towards the summed force with a capped turn rate. Near the pond's edge the fish
  look ahead along their arc and search for a safe turn, so they never leave the pond.
- Wake marks trail behind the tail and bubbles rise from the head; click ripples expand at about
  460 px/s for about 2 s as a speckled band.

## Parameters we matched first

Cell 8 px, cell height ratio 1.5, gap 1, roundness 1, letter size 0.78, mist 0.55, five koi, seed 7,
light angle 315°, body depth 0.4, edge threshold 0.14, relief 0.78, fringe 0.32, shimmer 0.14,
grain 0.06, wake 0.8 (lasting 3.2 s), bubbles 0.5, room around the words 70 px, pointer shyness
120 px, ripple speed 460 px/s.

Since 2026-12-04 the defaults in `replica/app.js` are retuned to our own look (for example 9 px cells at 1.4 tallness, our own glyph ramp, light from 300°), and every control is named in our own words.

## What our rebuild adds

Six species (koi, shark, orca, manta, turtle, jelly) with their own shapes and colours, a
real-world size mode, predator and school behaviours, per-creature selection, a generated panel of
about 70 parameters with presets and share links, a monochrome default, our own name and OFL fonts,
reduced-motion support, a pause control, and keyboard and screen-reader access. See
`ENHANCEMENTS.md` for the details and measurements.

## Run

```sh
python3 -m http.server --directory replica
```

Then open the printed URL. Hash parameters such as `#appearance=dark&koi=8` set the initial state.
