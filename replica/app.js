(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  const KNOBS = [
    { key: 'appearance', label: 'Theme', group: 'Paper', type: 'select', options: ['auto', 'light', 'dark'], def: 'auto' },
    { key: 'ground', label: 'Paper', group: 'Paper', type: 'color', def: '#fbfaf7', dark: '#050505' },
    { key: 'grid', label: 'Ruled lines', group: 'Paper', type: 'color', def: '#efeee9', dark: '#111111' },
    { key: 'cell', label: 'Cell width', group: 'Paper', type: 'float', min: 5, max: 16, step: 1, def: 9 },
    { key: 'cellRatio', label: 'Cell tallness', group: 'Paper', type: 'float', min: 1, max: 2, step: 0.05, def: 1.4 },
    { key: 'gap', label: 'Space between cells', group: 'Paper', type: 'float', min: 0, max: 3, step: 0.5, def: 1 },
    { key: 'radius', label: 'Cell corners', group: 'Paper', type: 'float', min: 0, max: 4, step: 0.25, def: 1.5 },
    { key: 'glyphSize', label: 'Glyph scale', group: 'Paper', type: 'float', min: 0.4, max: 1.1, step: 0.02, def: 0.72 },
    { key: 'veil', label: 'Haze', group: 'Paper', type: 'float', min: 0, max: 1, step: 0.01, def: 0.4 },
    { key: 'mist', label: 'Haze tint', group: 'Paper', type: 'color', def: '#f3f1ec', dark: '#080808' },
    { key: 'clear', label: 'See-through paper', group: 'Paper', type: 'toggle', def: false },
    { key: 'heading', label: 'Title', group: 'Words', type: 'text', def: 'Write in the water.', max: 60 },
    { key: 'placeholder', label: 'Prompt hint', group: 'Words', type: 'text', def: 'Type, and the fish move aside…', max: 80 },
    { key: 'hint', label: 'Key help', group: 'Words', type: 'text', def: 'esc clears · enter sends', max: 40 },
    { key: 'headingSize', label: 'Title size', group: 'Words', type: 'float', min: 20, max: 80, step: 1, def: 44 },
    { key: 'boxWidth', label: 'Prompt width', group: 'Words', type: 'float', min: 280, max: 820, step: 10, def: 540 },
    { key: 'boxInk', label: 'Prompt ink', group: 'Words', type: 'color', def: '#1c1c1b', dark: '#f2f2ef' },
    { key: 'boxHint', label: 'Hint ink', group: 'Words', type: 'color', def: '#b3b2ad', dark: '#5a5a55' },
    { key: 'box', label: 'Prompt fill', group: 'Words', type: 'color', def: '#fcfbf9', dark: '#0c0c0c' },
    { key: 'boxLine', label: 'Prompt outline', group: 'Words', type: 'color', def: '#e4e3de', dark: '#202020' },
    { key: 'chips', label: 'Example prompts', group: 'Words', type: 'text', def: 'Describe a still morning|How old can a koi get?|Three lines about water', max: 140 },
    { key: 'species', label: 'Creatures', group: 'Pond', type: 'select', options: ['koi', 'shark', 'orca', 'manta', 'turtle', 'jelly', 'mixed'], def: 'koi' },
    { key: 'scaleMode', label: 'Scale', group: 'Pond', type: 'select', options: ['stage', 'true'], def: 'stage' },
    { key: 'koi', label: 'How many', group: 'Pond', type: 'float', min: 0, max: 10, step: 1, def: 6 },
    { key: 'size', label: 'Body size', group: 'Pond', type: 'float', min: 0.5, max: 2, step: 0.05, def: 1 },
    { key: 'speed', label: 'Swim speed', group: 'Pond', type: 'float', min: 0.2, max: 3, step: 0.05, def: 1 },
    { key: 'turn', label: 'Agility', group: 'Pond', type: 'float', min: 0.3, max: 3, step: 0.05, def: 1 },
    { key: 'flap', label: 'Tail beat', group: 'Pond', type: 'float', min: 0, max: 3, step: 0.05, def: 1 },
    { key: 'seed', label: 'Starting layout', group: 'Pond', type: 'float', min: 1, max: 99, step: 1, def: 11 },
    { key: 'ramp', label: 'Glyphs, light to dense', group: 'Ink', type: 'text', def: '.:-=+*oxO%#@', max: 40 },
    { key: 'eye', label: 'Eye glyph', group: 'Ink', type: 'text', def: '•', max: 2 },
    { key: 'edge', label: 'Outline cut-off', group: 'Ink', type: 'float', min: 0.02, max: 0.5, step: 0.01, def: 0.12 },
    { key: 'relief', label: 'Shading', group: 'Ink', type: 'float', min: 0, max: 1.6, step: 0.01, def: 0.7 },
    { key: 'lightAngle', label: 'Light direction', group: 'Ink', type: 'float', min: 0, max: 360, step: 1, def: 300 },
    { key: 'body', label: 'Body fill', group: 'Ink', type: 'float', min: 0, max: 1, step: 0.01, def: 0.5 },
    { key: 'fringe', label: 'Stray dots', group: 'Ink', type: 'float', min: 0, max: 1, step: 0.01, def: 0.25 },
    { key: 'shimmer', label: 'Glyph flicker', group: 'Ink', type: 'float', min: 0, max: 1, step: 0.01, def: 0.1 },
    { key: 'grain', label: 'Paper grain', group: 'Ink', type: 'float', min: 0, max: 0.4, step: 0.01, def: 0.05 },
    { key: 'colorful', label: 'Colour koi', group: 'Colour', type: 'toggle', def: false },
    { key: 'low', label: 'Faintest cell', group: 'Colour', type: 'color', def: '#dcdcd8', dark: '#242424' },
    { key: 'koiWhite', label: 'Koi white', group: 'Colour', type: 'color', def: '#f4efe6', dark: '#ece6db' },
    { key: 'koiRed', label: 'Koi red', group: 'Colour', type: 'color', def: '#c8452c', dark: '#f06a4c' },
    { key: 'koiGold', label: 'Koi gold', group: 'Colour', type: 'color', def: '#d4a02a', dark: '#f2c34e' },
    { key: 'koiBlack', label: 'Koi black', group: 'Colour', type: 'color', def: '#2a2a2e', dark: '#4e5058' },
    { key: 'speck', label: 'Dots and bubbles', group: 'Colour', type: 'color', def: '#a2a19c', dark: '#5f5f5c' },
    { key: 'wakeInk', label: 'Trail', group: 'Colour', type: 'color', def: '#a9b4b0', dark: '#3f4a48' },
    { key: 'sharkGrey', label: 'Shark back', group: 'Colour', type: 'color', def: '#74808b', dark: '#59646f' },
    { key: 'sharkPale', label: 'Shark belly', group: 'Colour', type: 'color', def: '#eef2f2', dark: '#cbd2d6' },
    { key: 'sharkDark', label: 'Shark fins', group: 'Colour', type: 'color', def: '#39434d', dark: '#2a323a' },
    { key: 'orcaWhite', label: 'Orca white', group: 'Colour', type: 'color', def: '#f6f6f3', dark: '#e7e7e4' },
    { key: 'orcaBlack', label: 'Orca black', group: 'Colour', type: 'color', def: '#23272c', dark: '#40464e' },
    { key: 'orcaGrey', label: 'Orca saddle', group: 'Colour', type: 'color', def: '#8a9298', dark: '#666e76' },
    { key: 'mantaDark', label: 'Manta back', group: 'Colour', type: 'color', def: '#3b4f63', dark: '#2c3b4d' },
    { key: 'mantaPale', label: 'Manta shoulders', group: 'Colour', type: 'color', def: '#dfe8ea', dark: '#b9c8cd' },
    { key: 'turtleShell', label: 'Turtle shell', group: 'Colour', type: 'color', def: '#5c7250', dark: '#44563d' },
    { key: 'turtleSkin', label: 'Turtle skin', group: 'Colour', type: 'color', def: '#9aa87b', dark: '#778664' },
    { key: 'jellyBell', label: 'Jelly bell', group: 'Colour', type: 'color', def: '#b9b6d8', dark: '#7d7aa8' },
    { key: 'jellyRim', label: 'Jelly rim', group: 'Colour', type: 'color', def: '#e7d9ef', dark: '#c3b2d2' },
    { key: 'wake', label: 'Trail amount', group: 'Water', type: 'float', min: 0, max: 2, step: 0.05, def: 0.7 },
    { key: 'wakeLife', label: 'Trail fades after', group: 'Water', type: 'float', min: 0.5, max: 8, step: 0.1, def: 2.8 },
    { key: 'bubbles', label: 'Bubbles', group: 'Water', type: 'float', min: 0, max: 2, step: 0.05, def: 0.4 },
    { key: 'motion', label: 'Movement', group: 'Water', type: 'select', options: ['auto', 'full', 'calm'], def: 'auto' },
    { key: 'makeRoom', label: 'Clear space for typing', group: 'Visitor', type: 'toggle', def: true },
    { key: 'returnDelay', label: 'Return after', group: 'Visitor', type: 'float', min: 0.3, max: 6, step: 0.1, def: 1.4 },
    { key: 'room', label: 'Space around text', group: 'Visitor', type: 'float', min: 0, max: 200, step: 2, def: 64 },
    { key: 'avoid', label: 'Pointer distance', group: 'Visitor', type: 'float', min: 0, max: 300, step: 5, def: 110 },
    { key: 'ripple', label: 'Click ripple', group: 'Visitor', type: 'toggle', def: true },
    { key: 'rippleSpeed', label: 'Ripple speed', group: 'Visitor', type: 'float', min: 100, max: 1200, step: 10, def: 420 },
    { key: 'watch', label: 'Keep clear of element', group: 'Visitor', type: 'text', def: '', max: 80 },
    { key: 'behaviour', label: 'Hunting and shoaling', group: 'Visitor', type: 'toggle', def: true },
  ];

  const CFG = {};
  KNOBS.forEach((k) => {
    CFG[k.key] = k.def;
    if (k.type === 'color' && k.dark) CFG[k.key + 'Dark'] = k.dark;
  });

  // Colours must be #rgb or #rrggbb; anything else is ignored rather than
  // turning into NaN strings on the canvas.
  const parseHex = (raw) => {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(raw || '').trim());
    return m ? '#' + m[1].toLowerCase() : null;
  };
  const hash = new URLSearchParams(location.hash.replace(/^#/, ''));
  KNOBS.forEach((k) => {
    // Dark-mode colour variants travel as <key>Dark.
    if (k.type === 'color' && k.dark && hash.has(k.key + 'Dark')) {
      const hex = parseHex(hash.get(k.key + 'Dark'));
      if (hex) CFG[k.key + 'Dark'] = hex;
    }
    if (!hash.has(k.key)) return;
    const raw = hash.get(k.key);
    if (k.type === 'float') {
      const v = Number(raw);
      if (Number.isFinite(v)) CFG[k.key] = clamp(v, k.min, k.max);
    } else if (k.type === 'select') {
      if (k.options.includes(raw)) CFG[k.key] = raw;
    } else if (k.type === 'toggle') {
      CFG[k.key] = raw === 'true';
    } else if (k.type === 'color') {
      const hex = parseHex(raw);
      if (hex) CFG[k.key] = hex;
    } else {
      CFG[k.key] = raw.replace(/[<>]/g, '').replace(/[\r\n\t]/g, ' ').slice(0, k.max || 40);
    }
  });

  // Calm motion: on when the system asks for reduced motion (motion=auto) or
  // when chosen. Swimmers move at under half speed, letters stop flickering,
  // and clicks no longer throw ripples (WCAG 2.3.3).
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => CFG.motion === 'calm' || (CFG.motion === 'auto' && reduceMQ.matches);
  const CALM_TIME = 0.4;
  const darkMode = () => CFG.appearance === 'dark' || (CFG.appearance === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const cv = (key) => darkMode() && CFG[key + 'Dark'] !== undefined ? CFG[key + 'Dark'] : CFG[key];

  function hex2rgb(h) {
    const s = String(h || '#000').replace('#', '');
    const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixHex(a, b, t) {
    const A = hex2rgb(a), B = hex2rgb(b);
    const c = A.map((v, i) => Math.round(lerp(v, B[i], t)));
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  const lum = (hex) => { const [r, g, b] = hex2rgb(hex); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const rgbStr = (hex) => hex2rgb(hex).join(', ');
  const rgba = (hex, a) => 'rgba(' + rgbStr(hex) + ', ' + a.toFixed(3) + ')';

  let palCache = null;
  function palette() {
    if (palCache) return palCache;
    palCache = makePalette();
    return palCache;
  }
  function makePalette() {
    const d = darkMode();
    let white = cv('koiWhite'), red = cv('koiRed'), gold = cv('koiGold'), black = cv('koiBlack');
    // Monochrome (the default): sumi ink on paper, neutral greys with no hue.
    if (!CFG.colorful) {
      white = d ? '#e4e3df' : '#ecebe7';
      red = d ? '#8c8a85' : '#77756f';
      gold = d ? '#c4c2bb' : '#b0aea7';
      black = d ? '#4b4a47' : '#2a2926';
    }
    let sg = cv('sharkGrey'), sp2 = cv('sharkPale'), sd = cv('sharkDark');
    let ow = cv('orcaWhite'), ob = cv('orcaBlack'), og = cv('orcaGrey');
    if (!CFG.colorful) {
      sg = d ? '#5d5d5b' : '#8a8a87'; sp2 = d ? '#c4c4c1' : '#e4e4e1'; sd = d ? '#363634' : '#55554f';
      ow = d ? '#d4d4d1' : '#ededea'; ob = d ? '#3f3f3d' : '#2d2d2b'; og = d ? '#6c6c69' : '#93938f';
    }
    let md = cv('mantaDark'), mp = cv('mantaPale');
    let ts = cv('turtleShell'), tk = cv('turtleSkin');
    let jb = cv('jellyBell'), jr = cv('jellyRim');
    if (!CFG.colorful) {
      md = d ? '#40403e' : '#5f5f5b'; mp = d ? '#b8b8b4' : '#dddddb';
      ts = d ? '#4c4c49' : '#6e6e69'; tk = d ? '#767672' : '#a6a6a1';
      jb = d ? '#7f7f7c' : '#b9b9b5'; jr = d ? '#acaca8' : '#dfdfdb';
    }
    const koi = [white, red, black, gold];
    const shark = [sg, sp2, sd, mixHex(sg, sp2, 0.45)];
    const orca = [ow, ob, og, mixHex(ow, ob, 0.55)];
    const manta = [md, mp, mixHex(md, mp, 0.35), mixHex(md, mp, 0.7)];
    const turtle = [ts, tk, mixHex(ts, tk, 0.3), mixHex(ts, CFG.colorful ? '#202820' : '#22221f', 0.35)];
    const jelly = [jb, jr, mixHex(jb, jr, 0.4), mixHex(jb, '#ffffff', 0.5)];
    return {
      koi, shark, orca, manta, turtle, jelly,
      pals: koi.concat(shark, orca, manta, turtle, jelly),
      low: cv('low'), black, white, speck: cv('speck'),
      wake: CFG.colorful ? cv('wakeInk') : (d ? '#3c3c3a' : '#b1b1ad'), dark: d,
    };
  }

  const pond = document.getElementById('pond');
  const canvas = document.getElementById('sea');
  const ctx = canvas.getContext('2d', { alpha: true });
  const card = document.getElementById('card');
  const prompt = document.getElementById('prompt');
  const titleEl = document.querySelector('.hero h1');
  const hintEl = document.querySelector('.hint');
  const chipsEl = document.getElementById('chips');
  const codeSnippet = document.getElementById('codeSnippet');
  const selPanel = document.getElementById('selPanel');
  const selName = document.getElementById('selName');
  const selSpeed = document.getElementById('selSpeed');
  const selSpecies = document.getElementById('selSpecies');
  let W = 0, H = 0, dpr = 1, S = 110, CW = 8, CH = 12, fontSize = 9;
  let cols = 0, rows = 0, cov, cnt, q, pal, eyeFlag, stamp, blur, stampGen = 0;
  let atlasCanvas = null, atlasBitmap = null, atlasCols = 1, tileW = 1, tileH = 1;
  let glyphTiles = [], atlasGen = 0;

  // The atlas (~5,000 tinted tiles, ~10 ms) depends only on cell geometry, the
  // glyph set and the swimmer colours; rebuild it only when one of those changes.
  const ATLAS_KEYS = ['appearance', 'cell', 'cellRatio', 'gap', 'radius', 'glyphSize', 'ramp', 'eye', 'colorful',
    'low', 'koiWhite', 'koiRed', 'koiGold', 'koiBlack', 'speck', 'wakeInk', 'sharkGrey', 'sharkPale', 'sharkDark',
    'orcaWhite', 'orcaBlack', 'orcaGrey', 'mantaDark', 'mantaPale', 'turtleShell', 'turtleSkin', 'jellyBell', 'jellyRim'];
  let atlasSig = '';
  function atlasSignature() {
    return [dpr, CW, CH, fontSize, darkMode()].concat(ATLAS_KEYS.map((k) => CFG[k] + '/' + CFG[k + 'Dark'])).join('|');
  }
  function ensureAtlas(force) {
    const sig = atlasSignature();
    if (!force && sig === atlasSig && atlasCanvas) return;
    atlasSig = sig;
    buildAtlas();
  }
  function buildAtlas() {
    const P = palette();
    const ramp = Array.from(String(CFG.ramp || '.').replace(/\s/g, '')).slice(0, 40);
    const eye = Array.from(CFG.eye || 'o')[0] || 'o';
    glyphTiles = ramp.length ? ramp.concat([eye]) : ['.', eye];
    const nG = glyphTiles.length;
    tileW = Math.max(1, Math.ceil(CW * dpr));
    tileH = Math.max(1, Math.ceil(CH * dpr));
    const total = 16 * 24 * nG + 16 * 12;
    atlasCols = Math.max(1, Math.floor(4096 / tileW));
    if (!atlasCanvas) atlasCanvas = document.createElement('canvas');
    atlasCanvas.width = atlasCols * tileW;
    atlasCanvas.height = Math.ceil(total / atlasCols) * tileH;
    const a = atlasCanvas.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.clearRect(0, 0, atlasCanvas.width, atlasCanvas.height);
    a.textAlign = 'center';
    a.textBaseline = 'middle';
    a.font = (fontSize * dpr) + 'px "Geist Mono", ui-monospace, monospace';
    const gap = CFG.gap / 2 * dpr;
    const rad = Math.min(CFG.radius * dpr, Math.max(0, (tileW - 2 * gap) / 2));
    const put = (idx, bg, fg, glyph, square) => {
      const ox = (idx % atlasCols) * tileW, oy = Math.floor(idx / atlasCols) * tileH;
      a.fillStyle = bg;
      if (rad > 0 && a.roundRect) {
        a.beginPath();
        a.roundRect(ox + gap, oy + gap, tileW - 2 * gap, tileH - 2 * gap, rad);
        a.fill();
      } else {
        a.fillRect(ox + gap, oy + gap, tileW - 2 * gap, tileH - 2 * gap);
      }
      a.fillStyle = fg;
      if (square) {
        const s = (square === 2 ? 0.38 : 0.3) * tileW;
        a.fillRect(ox + tileW / 2 - s / 2, oy + tileH / 2 - s / 2, s, s);
      } else {
        a.fillText(glyph, ox + tileW / 2, oy + tileH / 2 + 0.04 * fontSize * dpr);
      }
    };
    const mark = (idx, ink, glyph, square) => {
      const ox = (idx % atlasCols) * tileW, oy = Math.floor(idx / atlasCols) * tileH;
      a.fillStyle = ink;
      if (square) {
        const s = (square === 2 ? 0.38 : 0.3) * tileW;
        a.fillRect(ox + tileW / 2 - s / 2, oy + tileH / 2 - s / 2, s, s);
      } else {
        a.fillText(glyph, ox + tileW / 2, oy + tileH / 2 + 0.04 * fontSize * dpr);
      }
    };
    const pairs = [['.', '.'], [eye, eye], ['-', '-'], ['·', '·'], ['°', '°'], [null, null]];
    for (let t = 0; t < 16; t++) {
      const e = t / 15;
      for (let p = 0; p < 24; p++) {
        const base = mixHex(P.low, P.pals[p], smooth(0.04, 0.5, e));
        const f = smooth(0.5, 1, e);
        const bg = P.dark ? mixHex(base, P.white, 0.28 * f) : mixHex(base, P.black, (p === 0 ? 0.2 : 0.34) * f);
        const fg = lum(bg) > 0.55 ? mixHex(bg, P.black, 0.45) : mixHex(bg, P.white, 0.62);
        for (let g = 0; g < nG; g++) put((t * 24 + p) * nG + g, bg, fg, glyphTiles[g]);
      }
      // Specks, wake, bubbles and ripples are marks on open water: ink only, no cell fill.
      const sp = rgba(P.speck, 0.3 + 0.7 * e);
      const wk = rgba(P.wake, 0.25 + 0.75 * e);
      for (let s = 1; s <= 6; s++) for (let v = 0; v < 2; v++) {
        const colr = (s === 3 || s === 6) ? wk : sp;
        mark(16 * 24 * nG + t * 12 + (s - 1) * 2 + v, colr, pairs[s - 1][v], s === 6 ? v + 1 : 0);
      }
    }
    if (atlasBitmap) { if (atlasBitmap.close) atlasBitmap.close(); atlasBitmap = null; }
    const gen = ++atlasGen;
    if (window.createImageBitmap) {
      createImageBitmap(atlasCanvas).then((b) => {
        if (gen === atlasGen) atlasBitmap = b;
        else if (b.close) b.close();
      }).catch(() => {});
    }
  }

  function applyPage() {
    document.body.dataset.appearance = darkMode() ? 'dark' : 'light';
    document.body.classList.toggle('calm', calm());
    document.body.classList.toggle('colorful', !!CFG.colorful);
    const style = document.body.style;
    style.setProperty('--ground', cv('ground'));
    style.setProperty('--grid', cv('grid'));
    style.setProperty('--mist', rgbStr(cv('mist')));
    style.setProperty('--ink', cv('boxInk'));
    style.setProperty('--hint', cv('boxHint'));
    style.setProperty('--box', rgbStr(cv('box')));
    style.setProperty('--line', cv('boxLine'));
    const veil = document.querySelector('.veil');
    veil.style.opacity = String(CFG.veil);
    titleEl.textContent = CFG.heading;
    prompt.setAttribute('aria-label', CFG.heading || 'Ask');
    titleEl.style.fontSize = CFG.headingSize + 'px';
    card.style.width = Math.min(CFG.boxWidth, W * 0.86) + 'px';
    prompt.placeholder = CFG.placeholder;
    hintEl.textContent = CFG.hint;
    pond.classList.toggle('clear', !!CFG.clear);
    chipsEl.innerHTML = '';
    String(CFG.chips).split('|').filter(Boolean).forEach((text) => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = text;
      b.addEventListener('click', () => { prompt.value = text; lastTyping = time; prompt.focus(); });
      chipsEl.appendChild(b);
    });
    codeSnippet.textContent = '<sumi-pond appearance="' + CFG.appearance + '" wake="' + CFG.wake
      + '" bubbles="' + CFG.bubbles + '" koi="' + Math.round(CFG.koi) + '"></sumi-pond>';
    palCache = null;
    ensureAtlas();
  }

  function resize() {
    const r = pond.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    CW = CFG.cell;
    CH = Math.round(CFG.cell * CFG.cellRatio * 2) / 2;
    fontSize = Math.max(4, CH * CFG.glyphSize);
    S = clamp(W * 0.18, 110, 220) * CFG.size;
    koi.forEach((k) => { k.S = S * (k.scale || 1); });
    cols = Math.ceil(W / CW) + 2; rows = Math.ceil(H / CH) + 2;
    cov = new Float32Array(cols * rows);
    cnt = new Float32Array(cols * rows);
    q = new Float32Array(cols * rows);
    pal = new Uint8Array(cols * rows);
    eyeFlag = new Uint8Array(cols * rows);
    stamp = new Uint32Array(cols * rows);
    blur = new Float32Array(cols * rows);
    const vw = Math.max(0.7 * Math.min(CFG.boxWidth, W * 0.82), 0.4 * W);
    const vh = Math.max(160, 0.34 * H);
    pond.style.setProperty('--vw', vw + 'px');
    pond.style.setProperty('--vh', vh + 'px');
    applyPage();
  }
  new ResizeObserver(resize).observe(pond);
  window.addEventListener('resize', resize);

  function hash32(x) {
    let v = Math.imul(x | 0, 0x165667b1);
    v = Math.imul(v ^ (v >>> 13), 0x27d4eb2f);
    return ((v ^ (v >>> 16)) & 0x7fffffff) / 0x7fffffff;
  }
  function noise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const h = (a, b) => hash32(a * 73856093 ^ b * 19349663 ^ seed * 83492791);
    return 0.65 * lerp(lerp(h(ix, iy), h(ix + 1, iy), sx), lerp(h(ix, iy + 1), h(ix + 1, iy + 1), sx), sy)
      + 0.35 * lerp(h(ix * 2 + 3, iy * 2 - 2), h(ix * 2 + 5, iy * 2), 0.5);
  }

  const PROFILES = {
    koi: [[0, 0.03], [0.03, 0.075], [0.09, 0.115], [0.18, 0.142], [0.3, 0.15], [0.44, 0.135], [0.56, 0.1], [0.66, 0.064], [0.74, 0.036], [0.78, 0.03]],
    shark: [[0, 0.02], [0.05, 0.06], [0.12, 0.1], [0.22, 0.12], [0.35, 0.13], [0.5, 0.115], [0.62, 0.085], [0.72, 0.05], [0.8, 0.025]],
    orca: [[0, 0.04], [0.05, 0.09], [0.12, 0.14], [0.25, 0.18], [0.4, 0.19], [0.55, 0.16], [0.68, 0.11], [0.78, 0.055], [0.84, 0.025]],
    manta: [[0, 0.05], [0.1, 0.09], [0.2, 0.14], [0.35, 0.16], [0.5, 0.14], [0.65, 0.09], [0.75, 0.04], [0.82, 0.015]],
    turtle: [[0, 0.05], [0.08, 0.12], [0.2, 0.2], [0.35, 0.26], [0.5, 0.28], [0.65, 0.24], [0.75, 0.15], [0.82, 0.06]],
    jelly: [[0, 0.05], [0.05, 0.16], [0.12, 0.26], [0.22, 0.3], [0.32, 0.26], [0.42, 0.16], [0.5, 0.05]],
  };
  function halfWidth(t, sp) {
    const P = PROFILES[sp] || PROFILES.koi;
    if (t < 0 || t > P[P.length - 1][0]) return 0;
    for (let i = 0; i < P.length - 1; i++) {
      if (t >= P[i][0] && t <= P[i + 1][0]) {
        const u = (t - P[i][0]) / (P[i + 1][0] - P[i][0]);
        return lerp(P[i][1], P[i + 1][1], u * u * (3 - 2 * u));
      }
    }
    return 0.03;
  }
  function finAt(t, a, ax, ay, dir, rad, base, amp) {
    const px = ax + Math.cos(dir) * 0.04, py = ay + Math.sin(dir) * 0.04;
    const dx = t - px, dy = a - py;
    if (dx > rad || dx < -rad || dy > rad || dy < -rad) return 0;
    const d = Math.sqrt(dx * dx + dy * dy);
    return d < rad ? base + amp * (1 - d / rad) : 0;
  }
  function coverage(t, a, phase, sp) {
    sp = sp || 'koi';
    let o = 0;
    const n = halfWidth(t, sp);
    const maxT = PROFILES[sp][PROFILES[sp].length - 1][0];
    if (t >= -0.02 && t < maxT && n > 0) {
      const qq = Math.abs(a) / n;
      if (qq < 1) o = 0.2 + 0.62 * Math.pow(Math.sqrt(1 - qq * qq), 0.7);
      if (sp === 'koi' && t > 0.28 && t < 0.62 && Math.abs(a) < 0.022) o += 0.08 * Math.sin(Math.PI * (t - 0.28) / 0.34);
    }
    if (sp === 'koi') {
      o = Math.max(o, finAt(t, a, 0.16, 0.10, 0.95 + 0.25 * Math.sin(phase * CFG.flap), 0.055, 0.16, 0.22));
      o = Math.max(o, finAt(t, a, 0.46, 0.08, 0.85 - 0.2 * Math.sin(phase * CFG.flap), 0.032, 0.15, 0.18));
      if (t >= 0.74 && t < 1.07) {
        const u = (t - 0.74) / 0.33;
        const h = 0.032 + 0.23 * Math.pow(u, 0.8) * (1 - 0.18 * u);
        if (Math.abs(a) < h && !(u > 0.5 && Math.abs(a) < 0.12 * (u - 0.5) / 0.5)) {
          o = Math.max(o, 0.17 + 0.16 * (1 - Math.abs(a) / h) * (1 - 0.45 * u));
        }
      }
    } else if (sp === 'shark') {
      o = Math.max(o, finAt(t, a, 0.28, -0.09, -0.5 + 0.2 * Math.sin(phase * CFG.flap), 0.09, 0.14, 0.2));
      if (t > 0.32 && t < 0.58) {
        const u = (t - 0.32) / 0.26;
        const edge = -0.1 - 0.22 * Math.sin(Math.PI * u);
        if (a <= edge && a > -0.34) o = Math.max(o, 0.16 + 0.22 * (1 - Math.abs(a - edge) / 0.24));
      }
      if (t > 0.78) {
        const u = (t - 0.78) / 0.22;
        const h = 0.05 + 0.28 * Math.pow(u, 0.65);
        if (Math.abs(a) < h && Math.abs(a) > 0.02 + 0.12 * u) o = Math.max(o, 0.18 + 0.16 * (1 - Math.abs(a) / h));
      }
    } else if (sp === 'orca') {
      o = Math.max(o, finAt(t, a, 0.24, -0.12, -0.7 + 0.15 * Math.sin(phase * CFG.flap), 0.1, 0.16, 0.2));
      if (t > 0.36 && t < 0.56) {
        const u = (t - 0.36) / 0.2;
        const edge = -0.16 - 0.24 * Math.sin(Math.PI * u);
        if (a <= edge && a > -0.42) o = Math.max(o, 0.16 + 0.24 * (1 - Math.abs(a - edge) / 0.26));
      }
      if (t > 0.78) {
        const u = (t - 0.78) / 0.22;
        const h = 0.05 + 0.32 * Math.pow(u, 0.7);
        if (Math.abs(a) < h) o = Math.max(o, 0.16 + 0.16 * (1 - Math.abs(a) / h));
      }
    } else if (sp === 'manta') {
      if (t > 0.14 && t < 0.72) {
        const u = (t - 0.14) / 0.58;
        const wing = 0.1 + 0.76 * Math.pow(Math.sin(Math.PI * u), 1.2);
        if (Math.abs(a) < wing) o = Math.max(o, 0.16 + 0.34 * (1 - Math.abs(a) / wing) * Math.pow(Math.sin(Math.PI * u), 0.35));
      }
      if (t < 0.2 && Math.abs(a) < 0.15 && a > 0) o = Math.max(o, 0.24 * (1 - t / 0.2));
      if (t > 0.74 && Math.abs(a) < 0.035) o = Math.max(o, 0.2 * (1 - (t - 0.74) / 0.3));
    } else if (sp === 'turtle') {
      if (t < 0.13 && Math.hypot((t - 0.08) / 0.07, a / 0.1) < 1) o = Math.max(o, 0.34);
      const flap = 0.09 * Math.sin(phase * CFG.flap * 0.7);
      if (t > 0.18 && t < 0.5 && Math.abs(a) > 0.18 && Math.abs(a) < 0.56) {
        const u = (t - 0.18) / 0.32;
        if (Math.abs(a) < 0.24 + 0.32 * (1 - u) + flap) o = Math.max(o, 0.18 + 0.22 * (1 - u));
      }
      if (t > 0.58 && t < 0.78 && Math.abs(a) > 0.12 && Math.abs(a) < 0.3) o = Math.max(o, 0.18);
    } else {
      const pulse = 1 + 0.12 * Math.sin(phase * CFG.flap * 1.4);
      if (t < 0.5 && Math.abs(a) < 0.32 * pulse * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.22) / 0.3, 2)))) {
        o = Math.max(o, 0.2 + 0.32 * Math.pow(Math.sin(Math.PI * t / 0.5), 0.6));
      }
      if (t > 0.46) {
        for (let i = 0; i < 5; i++) {
          const sway = 0.05 * Math.sin(phase * 0.8 + i * 0.9 + t * 6);
          if (Math.abs(a - (i - 2) * 0.13 - sway) < 0.022) o = Math.max(o, 0.16 + 0.12 * (1 - (t - 0.46) / 0.74));
        }
      }
    }
    return clamp(o * 1.2, 0, 1);
  }
  function paintIndex(sp, breed, t, a, seed) {
    if (sp === 'shark') {
      const nw = halfWidth(t, 'shark') || 1;
      if (t > 0.78) return 6;
      if (a > nw * 0.15) return 5;
      if (a < -nw * 0.5 && t > 0.3 && t < 0.6) return 6;
      return noise(t * 5, a * 7, seed) > 0.82 ? 6 : 4;
    }
    if (sp === 'orca') {
      const nw = halfWidth(t, 'orca') || 1;
      if (Math.hypot((t - 0.09) / 0.07, (a - 0.08) / 0.06) < 1) return 8;
      if (a > nw * 0.25 && t < 0.72) return 8;
      if (t > 0.5 && t < 0.72 && a < -nw * 0.6) return 10;
      return 9;
    }
    if (sp === 'manta') {
      if (t < 0.3 && Math.abs(a) > 0.2) return 13;
      if (Math.abs(a) > 0.6) return 14;
      return noise(t * 6, a * 5, seed) > 0.75 ? 15 : 12;
    }
    if (sp === 'turtle') {
      if (t < 0.13 || Math.abs(a) > 0.3) return 17;
      const scute = Math.sin(t * 34 + seed) * Math.sin(a * 30 + seed * 0.3);
      return scute > 0.55 ? 19 : (scute < -0.55 ? 18 : 16);
    }
    if (sp === 'jelly') {
      if (t > 0.46) return 22;
      if (Math.sin((t - 0.22) / 0.3 * Math.PI) > 0.7) return 21;
      return 20;
    }
    if (breed === 'ogon') return 3;
    if (breed === 'tancho') return Math.hypot((t - 0.085) / 0.058, a / 0.058) < 1 ? 1 : 0;
    const nw = halfWidth(t, 'koi') || 1;
    const r = noise(t * 4.2, a * 6.5, seed) + 0.16 * (t < 0.2 ? 1 : 0)
      - 0.5 * Math.pow(Math.abs(a) / nw, 3) - (t < 0.03 ? 1 : 0) - 0.35 * (t > 0.66 ? 1 : 0);
    if (breed === 'kohaku') return r > 0.5 ? 1 : 0;
    if (breed === 'sanke') {
      const s = noise(t * 10, a * 12, seed + 17) - (t < 0.22 ? 1 : 0) - 0.3 * (Math.abs(a) / nw);
      return s > 0.6 ? 2 : (r > 0.5 ? 1 : 0);
    }
    const s = noise(t * 3.5 + 7, a * 5, seed + 5) + 0.25 * (Math.abs(a) / nw) - (t < 0.12 ? 0.12 : 0);
    return r > 0.56 ? 1 : (s > 0.55 ? 0 : 2);
  }

  const BREEDS = ['kohaku', 'ogon', 'sanke', 'showa', 'tancho'];
  const SPECIES = {
    koi: { real: 0.6, stage: 1, speed: 1 },
    shark: { real: 2.5, stage: 1.25, speed: 1.2 },
    orca: { real: 5, stage: 1.45, speed: 1.08 },
    manta: { real: 3, stage: 1.3, speed: 0.85 },
    turtle: { real: 0.9, stage: 1.1, speed: 0.6 },
    jelly: { real: 0.4, stage: 0.9, speed: 0.45 },
  };
  const SPECIES_KEYS = Object.keys(SPECIES);
  function speciesScale(sp) {
    return CFG.scaleMode === 'true' ? clamp(SPECIES[sp].real / 5 * 2.2, 0.45, 1.9) : SPECIES[sp].stage;
  }
  let koi = [], particles = [], ripples = [];
  let time = 0, lastTyping = -9, clearing = 0;
  let frozen = false, pendingAsk = '', drawnTiles = 0, fps = 0, selected = null;
  const callbacks = { onAsk: null, onFrame: null, onReady: null };
  const hud = document.getElementById('hud');
  const pointer = { x: 0, y: 0, active: false };

  function spawn() {
    koi = []; particles = [];
    selected = null;
    if (selPanel) selPanel.hidden = true;
    const n = Math.round(CFG.koi);
    for (let i = 0; i < n; i++) {
      const ang = (i / Math.max(1, n)) * TAU + 0.6;
      const radius = Math.min(W, H) * 0.38;
      const x = clamp(W / 2 + Math.cos(ang) * radius, 40, W - 40);
      const y = clamp(H / 2 + Math.sin(ang) * radius, 40, H - 40);
      const choices = CFG.species === 'mixed' ? SPECIES_KEYS : [CFG.species];
      const species = choices[i % choices.length];
      const scale = speciesScale(species);
      const k = {
        species, scale, S: S * scale,
        breed: BREEDS[i % 5], seed: Math.round(CFG.seed) + i * 13,
        x, y, ang: ang + Math.PI * 0.7, vang: 0, boost: 0,
        sp: 30 * (0.85 + 0.3 * hash32(i + 3)) * SPECIES[species].speed,
        phase: hash32(i + 19) * TAU, fleeT: 0, fx: 0, fy: 0,
        wakeAcc: hash32(i + 31) * 0.4, bubAcc: hash32(i + 47) * 0.4,
        commitT: 0, commitV: 0,
        hist: [{ x, y }],
      };
      for (let p = 1; p < 74; p++) k.hist.push({ x: x - Math.cos(k.ang) * p * 3, y: y - Math.sin(k.ang) * p * 3 });
      koi.push(k);
    }
  }
  resize();
  spawn();

  function spineAt(hist, s) {
    let acc = 0;
    if (s <= 0) {
      const a = hist[0], b = hist[Math.min(2, hist.length - 1)];
      const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1;
      return { x: a.x + dx / d * s, y: a.y + dy / d * s, tx: dx / d, ty: dy / d };
    }
    for (let i = 0; i < hist.length - 1; i++) {
      const a = hist[i], b = hist[i + 1];
      const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (acc + d >= s) {
        const u = (s - acc) / d;
        return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), tx: dx / d, ty: dy / d };
      }
      acc += d;
    }
    const p = hist[hist.length - 1];
    return { x: p.x, y: p.y, tx: 0, ty: 0 };
  }

  // Swimming midline. The body follows the head's path (hist) and a travelling
  // wave rides on top of it: lateral offset A(c)*sin(phase - K*c) along body
  // fraction c, with a quadratic envelope that is small behind the head and
  // largest at the tail (Videler & Hess 1984), and a little under one wave per
  // body length (Lighthill 1960). WAVE scales it per species: seen from above,
  // orcas, mantas, turtles and jellies do not swim by bending sideways.
  const WAVE = { koi: 1, shark: 0.8, orca: 0.12, manta: 0, turtle: 0, jelly: 0 };
  const WAVE_K = 5.4;
  let spX = new Float32Array(256), spY = new Float32Array(256);
  let spTx = new Float32Array(256), spTy = new Float32Array(256);
  function buildSpine(k, kS, s0, ds, n) {
    if (n > spX.length) {
      spX = new Float32Array(n); spY = new Float32Array(n);
      spTx = new Float32Array(n); spTy = new Float32Array(n);
    }
    const h = k.hist, last = h.length - 1;
    let seg = 0, acc = 0, segLen = last > 0 ? (Math.hypot(h[0].x - h[1].x, h[0].y - h[1].y) || 1) : 1;
    for (let j = 0; j < n; j++) {
      const s = Math.max(0, s0 + j * ds);
      while (seg < last && acc + segLen < s) {
        acc += segLen; seg++;
        if (seg < last) segLen = Math.hypot(h[seg].x - h[seg + 1].x, h[seg].y - h[seg + 1].y) || 1;
      }
      if (seg >= last) { spX[j] = h[last].x; spY[j] = h[last].y; continue; }
      const u = (s - acc) / segLen, A = h[seg], B = h[seg + 1];
      spX[j] = A.x + (B.x - A.x) * u; spY[j] = A.y + (B.y - A.y) * u;
    }
    const tangents = () => {
      for (let j = 0; j < n; j++) {
        const a = Math.max(0, j - 1), b = Math.min(n - 1, j + 1);
        let tx = spX[a] - spX[b], ty = spY[a] - spY[b];
        const d = Math.hypot(tx, ty);
        if (d < 1e-4) { tx = Math.cos(k.ang); ty = Math.sin(k.ang); } else { tx /= d; ty /= d; }
        spTx[j] = tx; spTy[j] = ty;
      }
    };
    tangents();
    const w = (WAVE[k.species] || 0) * CFG.flap;
    if (w > 0) {
      const amp = w * kS * (0.85 + 0.6 * k.boost);
      for (let j = 0; j < n; j++) {
        const c = clamp((s0 + j * ds) / kS, 0, 1.1);
        const env = 0.02 - 0.08 * c + 0.16 * c * c;
        const off = amp * env * Math.sin(k.phase - WAVE_K * c);
        spX[j] -= spTy[j] * off; spY[j] += spTx[j] * off;
      }
      tangents();
    }
    return n;
  }

  function step(dt) {
    time += dt;
    const watched = CFG.watch ? document.querySelector(CFG.watch) : null;
    const cr = (watched || card).getBoundingClientRect(), pr = pond.getBoundingClientRect();
    const box = { x: cr.left - pr.left, y: cr.top - pr.top, w: cr.width, h: cr.height };
    const typing = CFG.makeRoom && prompt.value.length > 0 && (time - lastTyping) < CFG.returnDelay;
    clearing += ((typing ? 1 : 0) - clearing) * Math.min(1, dt * (typing ? 2.2 : 0.9));

    koi.forEach((k) => {
      const Sx = k.S || S;
      const wander = 2.8 * (noise(0.13 * time + 0.001 * k.seed, k.seed, 11) - 0.5);
      let fx = Math.cos(k.ang + wander), fy = Math.sin(k.ang + wander);
      let boostTarget = 0, wall = false;

      koi.forEach((o) => {
        if (o === k) return;
        const dx = k.x - o.x, dy = k.y - o.y, d = Math.hypot(dx, dy) || 1;
        const range = (Sx * 1.05 + Sx * 1.05) * 0.62;
        if (d < range) { fx += dx / d * (1 - d / range) * 2.6; fy += dy / d * (1 - d / range) * 2.6; }
      });
      if (CFG.behaviour) koi.forEach((o) => {
        if (o === k) return;
        const dx = o.x - k.x, dy = o.y - k.y, d = Math.hypot(dx, dy) || 1;
        const predator = k.species === 'shark' || k.species === 'orca';
        const otherPredator = o.species === 'shark' || o.species === 'orca';
        if (predator && !otherPredator && d < 280) {
          const w = (1 - d / 280) * (k.species === 'orca' ? 1.7 : 2.3);
          fx += dx / d * w; fy += dy / d * w;
          boostTarget = Math.max(boostTarget, 0.55 * (1 - d / 280));
        } else if (!predator && otherPredator && d < 160) {
          const w = (1 - d / 160) * 3;
          fx -= dx / d * w; fy -= dy / d * w;
          boostTarget = Math.max(boostTarget, 0.85 * (1 - d / 160));
        } else if (k.species === o.species && ['koi', 'turtle', 'orca'].includes(k.species) && d > 55 && d < 160) {
          fx += dx / d * 0.28; fy += dy / d * 0.28;
        }
      });
      if (pointer.active && CFG.avoid > 0) {
        const dx = k.x - pointer.x, dy = k.y - pointer.y, d = Math.hypot(dx, dy) || 1;
        const range = CFG.avoid + 0.35 * Sx;
        if (d < range) {
          const w = (1 - d / range) * 3;
          fx += dx / d * w; fy += dy / d * w;
          boostTarget = Math.max(boostTarget, 0.9 * (1 - d / range));
        }
      }
      if (CFG.ripple) ripples.forEach((r) => {
        const dx = k.x - r.x, dy = k.y - r.y, d = Math.hypot(dx, dy) || 1;
        if (Math.abs(d - r.radius) < 60 + 0.3 * Sx && !r.hit.has(k)) {
          r.hit.add(k);
          boostTarget = Math.max(boostTarget, 1.4);
          k.fx = dx / d; k.fy = dy / d; k.fleeT = 0.9;
        }
      });
      if (k.fleeT > 0) { fx += 4 * k.fx * k.fleeT; fy += 4 * k.fy * k.fleeT; k.fleeT -= dt; }

      if (clearing > 0.01 && CFG.makeRoom) {
        const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
        const rx = box.w / 2 + CFG.room + 0.5 * Sx, ry = box.h / 2 + CFG.room + 0.5 * Sx;
        const nx = (k.x - cx) / rx, ny = (k.y - cy) / ry;
        const r = Math.hypot(nx, ny);
        if (r < 1.35) {
          const d = Math.max(0.001, Math.hypot(k.x - cx, k.y - cy));
          const w = (1.35 - r) * clearing * 3.2;
          fx += (k.x - cx) / d * w; fy += (k.y - cy) / d * w;
          boostTarget = Math.max(boostTarget, 0.55 * clearing * (1.35 - r));
        }
        if (r < 2.2 && (fx * Math.cos(k.ang) + fy * Math.sin(k.ang)) > 0.2) {
          const side = ny >= 0 ? 1 : -1;
          fx += -side * ny * 1.6 * clearing; fy += side * nx * 1.6 * clearing;
        }
      }

      k.boost += (boostTarget - k.boost) * Math.min(1, 2.5 * dt);
      const wv = WAVE[k.species] || 0;
      // Each half tail-beat pushes; speed surges slightly with it.
      const z = k.sp * CFG.speed * (1 + k.boost) * (1 + 0.07 * wv * Math.min(1, CFG.flap) * Math.sin(2 * k.phase));
      const margin = (0.27 + 2 * 0.05 * CFG.flap) * Sx + 1;
      if (k.x < margin) { fx += (margin - k.x) / margin * 3; wall = true; }
      if (k.x > W - margin) { fx -= (k.x - (W - margin)) / margin * 3; wall = true; }
      if (k.y < margin) { fy += (margin - k.y) / margin * 3; wall = true; }
      if (k.y > H - margin) { fy -= (k.y - (H - margin)) / margin * 3; wall = true; }
      const desired = Math.atan2(fy, fx);
      const err = Math.atan2(Math.sin(desired - k.ang), Math.cos(desired - k.ang));
      const maxTurn = z / (1.35 * Sx) * CFG.turn * (1 + 0.6 * k.boost);
      let targetV = clamp(2.2 * err, -maxTurn, maxTurn);
      const safe = { x0: margin, y0: margin, x1: W - margin, y1: H - margin };
      const outside = (x, y) => x < safe.x0 || x > safe.x1 || y < safe.y0 || y > safe.y1;
      const clearance = Math.max(1, Math.min(safe.x1 - safe.x0, safe.y1 - safe.y0));
      const I = clamp(1.35 * Sx * 0.18, 2 * CW, 0.3 * clearance);
      const G = Math.max(maxTurn, z / Math.max(1, I));
      const D = (0.6 * Math.PI * I) / 14;
      const project = (w) => {
        let x = k.x, y = k.y;
        for (let n = 0; n < 14; n++) {
          const a = k.ang + w * (n * D);
          x += Math.cos(a) * z * D;
          y += Math.sin(a) * z * D;
        }
        return { x, y };
      };
      const straight = project(0);
      if (outside(straight.x, straight.y) || outside(k.x, k.y)) {
        wall = true;
        if (k.commitT > 0) {
          targetV = k.commitV;
          k.commitT -= dt;
        } else {
          const solve = (dir) => {
            let hi = dir * G;
            const p = project(hi);
            if (outside(p.x, p.y)) return null;
            let lo = 0;
            for (let n = 0; n < 7; n++) {
              const mid = (lo + hi) / 2;
              const q = project(mid);
              if (outside(q.x, q.y)) lo = mid; else hi = mid;
            }
            return hi;
          };
          const left = solve(-1), right = solve(1);
          let pick = null;
          if (left !== null && right !== null) pick = Math.abs(left) < Math.abs(right) ? left : right;
          else if (left !== null || right !== null) pick = left !== null ? left : right;
          if (pick !== null) {
            targetV = pick;
            k.commitV = pick;
            k.commitT = 2 * I / Math.max(1, z);
          }
        }
      }
      k.vang += (targetV - k.vang) * Math.min(1, dt * (wall ? 12 : 3.5));
      k.ang += k.vang * dt;
      k.x += Math.cos(k.ang) * z * dt;
      k.y += Math.sin(k.ang) * z * dt;
      k.x = clamp(k.x, 4, W - 4);
      k.y = clamp(k.y, 4, H - 4);
      if (wv > 0) {
        // Tail-beat frequency follows speed at a Strouhal-like ratio (f*A/U ~ 0.3),
        // over a resting beat so slow fish still swim rather than drift.
        const tailSpan = 0.2 * Sx * (0.85 + 0.6 * k.boost);
        k.phase += TAU * dt * (0.45 + 0.3 * z / Math.max(1, tailSpan));
      } else {
        k.phase += 2.8 * dt * (0.7 + 0.3 * CFG.speed) * (1 + 0.7 * k.boost);
      }

      const stepLen = Math.max(2, 1.07 * Sx / 60);
      const h0 = k.hist[0];
      if (Math.hypot(k.x - h0.x, k.y - h0.y) >= stepLen) {
        k.hist.unshift({ x: k.x, y: k.y });
        if (k.hist.length > 74) k.hist.length = 74;
      }

      k.wakeAcc += dt * CFG.wake * 1.3 * (0.6 + k.boost);
      while (k.wakeAcc >= 1) {
        k.wakeAcc -= 1;
        const sp = spineAt(k.hist, Sx);
        particles.push({ kind: 1, x: sp.x, y: sp.y,
          vx: -5 * Math.cos(k.ang) + (Math.random() - 0.5) * 5,
          vy: -5 * Math.sin(k.ang) + (Math.random() - 0.5) * 5,
          age: 0, life: CFG.wakeLife * (0.6 + 0.6 * Math.random()) });
      }
      k.bubAcc += dt * CFG.bubbles * 0.45;
      while (k.bubAcc >= 1) {
        k.bubAcc -= 1;
        for (let b = 0; b < 2; b++) {
          const sp = spineAt(k.hist, 0.04 * Math.random() * Sx);
          particles.push({ kind: 2, x: sp.x + (b ? 0.5 : -0.5) * CW, y: sp.y,
            vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.5) * 7,
            age: 0, life: 1.3 + 1.3 * Math.random() });
        }
      }
    });

    particles.forEach((p) => {
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 1 - 0.6 * dt; p.vy *= 1 - 0.6 * dt;
      p.vy -= (p.kind === 2 ? 3 : 0) * dt;
      p.age += dt;
    });
    let live = 0;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.age < p.life && p.x > -20 && p.x < W + 20 && p.y > -20 && p.y < H + 20) particles[live++] = p;
    }
    particles.length = live;
    ripples.forEach((r) => { r.radius += CFG.rippleSpeed * dt; r.age += dt; });
    ripples = ripples.filter((r) => r.age < 2.2);
  }

  function tile(col, row, tone, palIdx, glyphIdx, special, variant) {
    const nG = glyphTiles.length;
    const idx = special > 0
      ? 16 * 24 * nG + clamp(tone, 0, 15) * 12 + (special - 1) * 2 + (variant || 0)
      : (clamp(tone, 0, 15) * 24 + clamp(palIdx, 0, 23)) * nG + clamp(glyphIdx, 0, nG - 1);
    const src = atlasBitmap || atlasCanvas;
    if (!src) return;
    drawnTiles++;
    ctx.drawImage(src, (idx % atlasCols) * tileW, Math.floor(idx / atlasCols) * tileH,
      tileW, tileH, col * CW, row * CH, CW, CH);
  }

  function draw() {
    if (!atlasCanvas) ensureAtlas();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = false;
    // q and blur are read in a margin around this frame's bounds; clear them so
    // last frame's values cannot leave ghost tiles.
    cov.fill(0); cnt.fill(0); pal.fill(0); eyeFlag.fill(0); q.fill(0); blur.fill(0);
    let mnx = cols, mxx = 0, mny = rows, mxy = 0;
    const touch = (c, r) => { if (c < mnx) mnx = c; if (c > mxx) mxx = c; if (r < mny) mny = r; if (r > mxy) mxy = r; };

    koi.forEach((k) => {
      const kS = k.S || S;
      if (++stampGen > 0xfffffff0) { stampGen = 1; stamp.fill(0); }
      const eyeT = ({ koi: 0.065, shark: 0.05, orca: 0.09, manta: 0.08, turtle: 0.08, jelly: -1 })[k.species] ?? 0.065;
      const eyeA = k.species === 'shark' ? 0.05 : k.species === 'manta' ? 0.12 : k.species === 'turtle' ? 0.06 : 0.07;
      const lat = k.species === 'manta' ? 0.92 : k.species === 'turtle' ? 0.65 : 0.45;
      // Sample every half cell, the density the coverage normaliser below assumes;
      // sparser sampling leaves cells under the edge threshold and breaks bodies apart.
      const stepPx = 0.5 * Math.min(CW, CH);
      const latStep = stepPx / kS;
      const s0 = -0.03 * kS;
      const n = buildSpine(k, kS, s0, stepPx, Math.floor((1.1 * kS) / stepPx) + 1);
      for (let j = 0; j < n; j++) {
        const s = s0 + j * stepPx;
        const t = s / kS;
        const px = spX[j], py = spY[j], tx = spTx[j], ty = spTy[j];
        for (let a = -lat; a <= lat + 0.001; a += latStep) {
          const c = coverage(t, a, k.phase, k.species);
          if (c <= 0) continue;
          const x = px - ty * a * kS, y = py + tx * a * kS;
          const col = Math.floor(x / CW) + 1, row = Math.floor(y / CH) + 1;
          if (col < 0 || row < 0 || col >= cols || row >= rows) continue;
          const idx = row * cols + col;
          cov[idx] += c; cnt[idx] += 1;
          if (stamp[idx] !== stampGen) { stamp[idx] = stampGen; pal[idx] = paintIndex(k.species, k.breed, t, a, k.seed); }
          if (eyeT >= 0 && Math.abs(t - eyeT) < 0.035 && Math.abs(a - eyeA) < 0.045) eyeFlag[idx] = 1;
          touch(col, row);
        }
      }
    });

    const divisor = (CW / (0.5 * Math.min(CW, CH))) * (CH / (0.5 * Math.min(CW, CH)));
    for (let r = mny; r <= mxy; r++) {
      if (r < 0 || r >= rows) continue;
      for (let c = mnx; c <= mxx; c++) {
        if (c < 0 || c >= cols) continue;
        const i = r * cols + c;
        q[i] = cnt[i] > 0 ? Math.min(1, cov[i] / Math.max(cnt[i], divisor)) : 0;
      }
    }
    for (let r = mny; r <= mxy; r++) {
      if (r < 1 || r >= rows - 1) continue;
      for (let c = mnx; c <= mxx; c++) {
        if (c < 1 || c >= cols - 1) continue;
        const i = r * cols + c;
        let sum = 0, wt = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
          const w = (dc === 0 ? 2 : 1) * (dr === 0 ? 2 : 1);
          sum += q[i + dr * cols + dc] * w; wt += w;
        }
        blur[i] = sum / wt;
      }
    }

    const P = palette();
    const z = CFG.lightAngle * Math.PI / 180;
    const C = 0.8138784566625339 * Math.cos(z), Wv = 0.8138784566625339 * Math.sin(z);
    const base = 0.5810351605373051, sign = P.dark ? 1 : -1;
    const ramp = Array.from(String(CFG.ramp).replace(/\s/g, '')).slice(0, 40);
    if (!ramp.length) ramp.push('.');
    const glyphCount = glyphTiles.length;
    const bucket = Math.floor((calm() ? 0.5 : 5) * time);

    for (let r = Math.max(1, mny - 3); r <= Math.min(rows - 2, mxy + 3); r++) {
      for (let c = Math.max(1, mnx - 3); c <= Math.min(cols - 2, mxx + 3); c++) {
        const i = r * cols + c;
        const o = q[i];
        if (o <= 0) {
          if (CFG.fringe > 0 && r > 2 && c > 2 && r < rows - 3 && c < cols - 3) {
            const near = q[i - 1] + q[i + 1] + q[i - cols] + q[i + cols];
            const h = hash32(c * 73856093 ^ r * 19349663 ^ (bucket >> 1));
            if (near > 1.5 * CFG.edge && h < 0.5 * CFG.fringe) {
              const tone = 4 + (Math.floor(13 * h) % 7);
              tile(c, r, tone, 0, 0, 2, 0);
            }
          }
          continue;
        }
        if (o < CFG.edge) {
          if (hash32(c * 73856093 ^ r * 19349663 ^ bucket) < 0.75) {
            const tone = 5 + Math.round((o / CFG.edge) * 7);
            tile(c, r, tone, 0, 0, 4, 0);
          }
          continue;
        }
        const nx = (blur[i + 1] - blur[i - 1]) / (2 * CW);
        const ny = (blur[i + cols] - blur[i - cols]) / (2 * CH);
        const u = -34 * nx, f = -34 * ny;
        const g = 1 / Math.sqrt(u * u + f * f + 1);
        const m = clamp(0.5 + ((u * C + f * Wv + base) * g - base) * 1.35, 0, 1);
        const b = (o - CFG.edge) / (1 - CFG.edge);
        const tone = Math.round(15 * clamp(0.28 + CFG.body * b + sign * CFG.relief * (m - 0.5)
          + (hash32(c * 19349663 ^ r * 73856093 ^ bucket) - 0.5) * 2 * CFG.grain, 0, 1));
        let gi;
        if (eyeFlag[i]) gi = glyphCount - 1;
        else {
          // The last atlas glyph is the eye; the body ramp stops one short of it.
          const rampTop = Math.max(0, glyphCount - 2);
          const raw = Math.pow(b, 1.5) * rampTop
            + (hash32(c * 73856093 ^ r * 83492791 ^ (bucket + (i % 7))) - 0.5) * CFG.shimmer * 2.4;
          gi = clamp(Math.round(raw), 0, rampTop);
        }
        const pi = pal[i] || 0;
        tile(c, r, tone, pi, gi, 0, 0);
      }
    }

    particles.forEach((p) => {
      const col = Math.floor(p.x / CW) + 1, row = Math.floor(p.y / CH) + 1;
      if (col < 0 || row < 0 || col >= cols || row >= rows) return;
      const i = row * cols + col;
      if (cnt[i] > 0 && q[i] > 0) return;
      const n = 1 - p.age / p.life;
      const tone = Math.max(1, Math.round(13 * n));
      const special = p.kind === 2 ? (n > 0.45 ? 2 : 4) : (n > 0.35 ? 6 : 3);
      const variant = n > 0.7 ? 1 : 0;
      tile(col, row, tone, 0, 0, special, variant);
    });

    ripples.forEach((rp) => {
      const n = 1 - rp.age / 2.2;
      if (n <= 0) return;
      const c0 = Math.max(0, Math.floor((rp.x - rp.radius - 26) / CW));
      const c1 = Math.min(cols - 1, Math.ceil((rp.x + rp.radius + 26) / CW));
      const r0 = Math.max(0, Math.floor((rp.y - rp.radius - 26) / CH));
      const r1 = Math.min(rows - 1, Math.ceil((rp.y + rp.radius + 26) / CH));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const dx = (c + 0.5) * CW - rp.x, dy = (r + 0.5) * CH - rp.y;
        const band = Math.abs(Math.hypot(dx, dy) - rp.radius);
        if (band > 26) continue;
        const i = r * cols + c;
        if (cnt[i] > 0 && q[i] > 0) continue;
        const v = (1 - band / 26) * n;
        if (hash32(c * 73856093 ^ r * 19349663 ^ rp.seed) > 1.4 * v) continue;
        const tone = Math.round(12 * v) + 2;
        const special = v > 0.55 ? 2 : (v > 0.3 ? 4 : 5);
        tile(c, r, tone, 0, 0, special, 0);
      }
    });
    if (selected) {
      ctx.save();
      ctx.strokeStyle = P.dark ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.45)';
      ctx.setLineDash([3, 5]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(selected.x, selected.y, (selected.S || S) * 0.48, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  let last = performance.now(), acc = 0, hudLast = 0;
  const params = new URLSearchParams(location.search);
  let hudOn = params.has('debug') || params.has('hud') || location.hash.includes('debug');
  hud.hidden = !hudOn;
  // Nothing runs while nobody can see the pond: hidden tab, Code view, or
  // scrolled out of view. Pause (button or k) holds the last frame.
  let offscreen = false, paused = false, lastPausedDraw = 0;
  if (window.IntersectionObserver) {
    new IntersectionObserver((entries) => { offscreen = !entries[entries.length - 1].isIntersecting; }).observe(pond);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || offscreen || pond.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    fps = Math.round(1 / Math.max(dt, 0.001));
    if (paused) {
      // Still redraw a few times a second so panel edits show while paused.
      if (now - lastPausedDraw > 200) { lastPausedDraw = now; drawnTiles = 0; draw(); }
      return;
    }
    drawnTiles = 0;
    if (!frozen) {
      acc += dt * (calm() ? CALM_TIME : 1);
      let steps = 0;
      while (acc >= 1 / 60 && steps < 4) { step(1 / 60); acc -= 1 / 60; steps++; }
      if (steps === 4) acc = 0;
    }
    draw();
    if (callbacks.onFrame) callbacks.onFrame(time, clearing);
    if (hudOn && now - hudLast > 400) {
      hudLast = now;
      hud.textContent = [
        'SUMI   ' + (frozen ? 'FROZEN' : paused ? 'PAUSED' : 'LIVE') + (calm() ? ' CALM' : ''),
        'fps    ' + fps,
        'time   ' + time.toFixed(1) + 's',
        'koi    ' + koi.length,
        'tiles  ' + drawnTiles,
        'parts  ' + particles.length,
        'ripple ' + ripples.length,
        'clear  ' + clearing.toFixed(2),
      ].join('\n');
    }
  }
  requestAnimationFrame(frame);

  function writeHash() {
    const h = new URLSearchParams();
    KNOBS.forEach((k) => {
      const v = CFG[k.key];
      if (k.type === 'color' && k.dark && CFG[k.key + 'Dark'] !== k.dark) h.set(k.key + 'Dark', CFG[k.key + 'Dark']);
      if (v === k.def) return;
      h.set(k.key, String(v));
    });
    history.replaceState(null, '', '#' + h.toString());
  }

  const PRESETS = [
    { name: 'Ink', values: { appearance: 'auto', colorful: false, ramp: '.:-=+*oxO%#@', eye: '•', wake: 0.7, bubbles: 0.4, lightAngle: 300, koi: 6 } },
    { name: 'Colour', values: { appearance: 'light', colorful: true, ramp: '.:-=+*oxO%#@', eye: '•', wake: 0.7, bubbles: 0.4, lightAngle: 300, koi: 6 } },
    { name: 'Late sun', values: { appearance: 'light', colorful: true, koiGold: '#e39b2b', lightAngle: 220, wake: 1.1, bubbles: 0.9, relief: 0.85, koi: 6 } },
    { name: 'Night pond', values: { appearance: 'dark', colorful: true, lightAngle: 45, wake: 0.7, bubbles: 1.1, koi: 6 } },
    { name: 'Soft', values: { appearance: 'light', colorful: false, relief: 0.45, fringe: 0.15, koi: 6 } },
    { name: 'Sharks', values: { appearance: 'light', species: 'shark', koi: 4, size: 1, speed: 1.15, wake: 1.2, bubbles: 0.4, lightAngle: 300 } },
    { name: 'Orcas', values: { appearance: 'dark', species: 'orca', koi: 3, size: 1, speed: 0.9, wake: 0.9, bubbles: 0.8, lightAngle: 60 } },
  ];
  function resetAll() {
    KNOBS.forEach((k) => { CFG[k.key] = k.def; if (k.type === 'color' && k.dark) CFG[k.key + 'Dark'] = k.dark; });
    spawn(); resize(); buildPanel(); applyPage(); writeHash();
  }
  function applyPreset(p) {
    Object.keys(p.values).forEach((key) => { CFG[key] = p.values[key]; });
    spawn(); resize(); buildPanel(); applyPage(); writeHash();
  }
  function copyLink(btn) {
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).catch(() => {});
    const old = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = old; }, 1400);
  }
  function sendAsk() {
    const text = prompt.value.trim();
    pendingAsk = text;
    card.classList.remove('sending');
    void card.offsetWidth;
    card.classList.add('sending');
    const pr = pond.getBoundingClientRect(), cr = card.getBoundingClientRect();
    if (!calm()) ripples.push({ x: cr.left - pr.left + cr.width / 2, y: cr.top - pr.top + cr.height / 2,
      radius: 0, age: 0, seed: Math.round(Math.random() * 999), hit: new Set() });
    lastTyping = time;
    if (callbacks.onAsk) callbacks.onAsk(text);
  }

  function buildPanel() {
    const panel = document.getElementById('params');
    const groups = {};
    KNOBS.forEach((k) => { (groups[k.group] || (groups[k.group] = [])).push(k); });
    panel.innerHTML = '<div class="params-head">Parameters <span class="changed" id="paramState"></span></div>'
      + '<div class="params-tools"><button data-reset>Reset all</button><button data-share>Copy share link</button></div>'
      + '<div class="presets">' + PRESETS.map((p, i) => '<button data-preset="' + i + '">' + p.name + '</button>').join('') + '</div>';
    panel.querySelector('[data-reset]').addEventListener('click', resetAll);
    panel.querySelector('[data-share]').addEventListener('click', (e) => copyLink(e.currentTarget));
    panel.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => applyPreset(PRESETS[Number(b.dataset.preset)])));
    Object.keys(groups).forEach((name) => {
      const title = document.createElement('div');
      title.className = 'group-title';
      title.textContent = name;
      panel.appendChild(title);
      groups[name].forEach((k) => {
        // Form controls get a real <label for>; button groups are named by
        // aria-labelledby so clicking the caption never presses a button.
        const row = document.createElement('div');
        row.className = 'row' + (k.type === 'float' ? ' slider' : '');
        row.dataset.key = k.key;
        const ctlId = 'knob-' + k.key;
        const isControl = k.type === 'float' || k.type === 'text' || k.type === 'color';
        const label = document.createElement(isControl ? 'label' : 'span');
        label.className = 'row-label';
        label.id = ctlId + '-label';
        if (isControl) label.htmlFor = ctlId;
        label.textContent = k.label;
        let b = null;
        if (k.type === 'float') {
          b = document.createElement('b');
          b.textContent = typeof CFG[k.key] === 'number' ? CFG[k.key].toFixed(k.step < 1 ? 2 : 0) : String(CFG[k.key]);
          label.appendChild(b);
        }
        row.appendChild(label);
        let input;
        if (k.type === 'float') {
          input = document.createElement('input');
          input.type = 'range'; input.min = k.min; input.max = k.max; input.step = k.step;
          input.value = CFG[k.key];
          input.addEventListener('input', () => {
            CFG[k.key] = Number(input.value);
            b.textContent = CFG[k.key].toFixed(k.step < 1 ? 2 : 0);
            if (['koi', 'size', 'cell', 'cellRatio', 'glyphSize', 'gap', 'radius'].includes(k.key)) {
              if (['koi'].includes(k.key)) spawn();
              resize();
            }
            applyPage(); writeHash();
          });
        } else if (k.type === 'text') {
          input = document.createElement('input');
          input.type = 'text'; input.value = CFG[k.key]; input.maxLength = k.max || 40;
          input.className = 'text-input';
          input.addEventListener('input', () => { CFG[k.key] = input.value; applyPage(); writeHash(); });
          if (k.key === 'ramp') label.classList.add('wide');
        } else if (k.type === 'color') {
          input = document.createElement('input');
          input.type = 'color'; input.value = cv(k.key); input.className = 'color-input';
          input.addEventListener('input', () => {
            CFG[k.key + (darkMode() ? 'Dark' : '')] = input.value;
            applyPage(); writeHash();
          });
        } else if (k.type === 'toggle') {
          input = document.createElement('button');
          input.type = 'button';
          input.className = 'toggle' + (CFG[k.key] ? ' on' : '');
          input.textContent = CFG[k.key] ? 'on' : 'off';
          input.setAttribute('aria-pressed', String(!!CFG[k.key]));
          input.setAttribute('aria-labelledby', ctlId + '-label');
          input.addEventListener('click', () => {
            CFG[k.key] = !CFG[k.key];
            input.classList.toggle('on', CFG[k.key]);
            input.setAttribute('aria-pressed', String(!!CFG[k.key]));
            input.textContent = CFG[k.key] ? 'on' : 'off';
            applyPage(); writeHash();
          });
        } else if (k.type === 'select') {
          input = document.createElement('div');
          input.className = 'seg';
          input.setAttribute('role', 'group');
          input.setAttribute('aria-labelledby', ctlId + '-label');
          k.options.forEach((opt) => {
            const s = document.createElement('button');
            s.type = 'button';
            s.textContent = opt;
            if (CFG[k.key] === opt) s.classList.add('on');
            s.setAttribute('aria-pressed', String(CFG[k.key] === opt));
            s.addEventListener('click', () => {
              CFG[k.key] = opt;
              Array.from(input.children).forEach((c) => { c.classList.toggle('on', c === s); c.setAttribute('aria-pressed', String(c === s)); });
              if (k.key === 'species' || k.key === 'scaleMode') { spawn(); resize(); }
              applyPage(); writeHash();
              buildPanel();
              // The panel was rebuilt; keep keyboard focus on the chosen option.
              const again = document.querySelector('.row[data-key="' + k.key + '"] .seg button.on');
              if (again) again.focus();
            });
            input.appendChild(s);
          });
        }
        if (input && input.dataset) input.dataset.key = k.key;
        if (isControl) input.id = ctlId;
        row.appendChild(input);
        panel.appendChild(row);
      });
    });
    const note = document.createElement('p');
    note.className = 'note';
    note.textContent = 'Type in the box and they make room — click the water for a ripple.';
    panel.appendChild(note);
    const changed = KNOBS.filter((k) => CFG[k.key] !== k.def || (k.type === 'color' && k.dark && CFG[k.key + 'Dark'] !== k.dark)).length;
    document.getElementById('paramState').textContent = changed + ' changed';
  }
  buildPanel();
  applyPage();
  if (document.fonts) {
    document.fonts.ready.then(() => ensureAtlas(true));
    document.fonts.load('12px "Geist Mono"').then(() => ensureAtlas(true)).catch(() => {});
  }

  pond.addEventListener('pointermove', (e) => {
    const r = pond.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.active = true;
  });
  pond.addEventListener('pointerleave', () => { pointer.active = false; });
  pond.addEventListener('pointerdown', (e) => {
    const r = pond.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    let hit = null, best = 1e9;
    koi.forEach((k) => {
      const d = Math.hypot(k.x - px, k.y - py);
      if (d < (k.S || S) * 0.55 && d < best) { best = d; hit = k; }
    });
    if (hit) { selectCreature(hit); return; }
    if (!CFG.ripple || calm()) return;
    ripples.push({ x: px, y: py, radius: 0, age: 0, seed: Math.round(Math.random() * 999), hit: new Set() });
  });
  function selectCreature(k) {
    selected = k;
    selPanel.hidden = false;
    selName.textContent = k.species + ' · ' + SPECIES[k.species].real.toFixed(1) + ' m';
    selSpeed.value = clamp(k.sp / (30 * SPECIES[k.species].speed), 0.3, 2.5);
    selSpecies.value = k.species;
  }
  document.getElementById('selClose').addEventListener('click', () => { selected = null; selPanel.hidden = true; });
  selSpeed.addEventListener('input', () => {
    if (!selected) return;
    selected.sp = 30 * Number(selSpeed.value) * SPECIES[selected.species].speed;
  });
  selSpecies.addEventListener('change', () => {
    if (!selected) return;
    selected.species = selSpecies.value;
    selected.scale = speciesScale(selected.species);
    selected.S = S * selected.scale;
    selectCreature(selected);
  });
  prompt.addEventListener('input', () => { lastTyping = time; });
  prompt.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { prompt.value = ''; lastTyping = time; return; }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendAsk();
    }
  });
  document.getElementById('send').addEventListener('click', sendAsk);
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
      hudOn = !hudOn;
      hud.hidden = !hudOn;
    }
  });
  const codeView = document.getElementById('codeView');
  function showCode(on) {
    codeView.hidden = !on;
    pond.hidden = on;
    document.getElementById('tabPreview').classList.toggle('on', !on);
    document.getElementById('tabCode').classList.toggle('on', on);
    document.getElementById('tabPreview').setAttribute('aria-pressed', String(!on));
    document.getElementById('tabCode').setAttribute('aria-pressed', String(on));
  }
  document.getElementById('tabPreview').addEventListener('click', () => showCode(false));
  document.getElementById('tabCode').addEventListener('click', () => showCode(true));
  document.getElementById('shareLink').addEventListener('click', (e) => copyLink(e.currentTarget));
  document.getElementById('copyCode').addEventListener('click', (e) => {
    if (navigator.clipboard) navigator.clipboard.writeText(codeSnippet.textContent).catch(() => {});
    const b = e.currentTarget, old = b.textContent;
    b.textContent = 'Copied';
    setTimeout(() => { b.textContent = old; }, 1400);
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (CFG.appearance === 'auto') applyPage(); });
  reduceMQ.addEventListener('change', () => { if (CFG.motion === 'auto') applyPage(); });

  const pauseBtn = document.getElementById('pauseBtn');
  function setPaused(v) {
    paused = !!v;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.textContent = paused ? 'Play' : 'Pause';
    pond.classList.toggle('paused', paused);
    if (!paused) last = performance.now();
  }
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (e.key === 'k' && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && !(e.target && e.target.isContentEditable)) {
      e.preventDefault();
      setPaused(!paused);
    }
  });

  window.__shoal = {
    CFG, KNOBS, PRESETS,
    get koi() { return koi; }, get particles() { return particles; },
    get ripples() { return ripples; }, get clearing() { return clearing; },
    palette, step, draw, spawn, resize, buildPanel, applyPage, sendAsk,
    setCallbacks(o) {
      Object.assign(callbacks, o || {});
      if (callbacks.onReady) callbacks.onReady();
    },
    debug: {
      freeze(v) { frozen = !!v; },
      pause(v) { setPaused(v); },
      get paused() { return paused; },
      get calm() { return calm(); },
      step(seconds) {
        const n = Math.round(seconds * 60);
        for (let i = 0; i < n; i++) step(1 / 60);
        draw();
      },
      reset(seed) { CFG.seed = seed; spawn(); buildPanel(); applyPage(); writeHash(); },
      render() { draw(); },
      pointer(nx, ny) { pointer.x = nx * W; pointer.y = ny * H; pointer.active = true; },
      click(nx, ny) {
        ripples.push({ x: nx * W, y: ny * H, radius: 0, age: 0, seed: 1, hit: new Set() });
      },
      typing() { lastTyping = time; },
      type(text) { prompt.value = text; lastTyping = time; },
      send() { sendAsk(); },
      hud(on) { hudOn = !!on; hud.hidden = !hudOn; },
      get time() { return time; },
      get clearing() { return clearing; },
      get pending() { return pendingAsk; },
      creatures() { return koi.map((k) => ({ x: k.x, y: k.y, ang: k.ang, breed: k.breed })); },
      prof() { return { drawn: drawnTiles, fps, particles: particles.length, ripples: ripples.length }; },
    },
  };
  if (callbacks.onReady) callbacks.onReady();
})();
