// "Surprise me" follows rules, so that every result holds together:
// 1. The colours come from a palette drawn for that scene and turn together around the colour wheel, so they keep
//    their harmony and their order of light. Each scene says how far it may turn: a sea stays a sea.
// 2. The highlight stays at the golden angle (137.5 degrees) from the main colour: far enough to be seen, not a clash.
// 3. Font, symbols, corners and selected line come as one style, and each scene says which styles suit it.
//    Sizes go in steps of the golden ratio: .38, .62, 1, 1.62.
// 4. One ornament at most: tint, dark borders or, on the technical styles, lines. Never grain: it made scenes look dirty.
const GOLDEN = 137.508;
const STYLES = {
  soft: { font: 'Nunito', icons: 'full', round: 1.62, row: ['glass', 'glass', 'solid'], halo: 1 },
  clean: { font: 'Rubik', icons: 'full', round: 1, row: ['glass', 'glass', 'outline'], halo: 1 },
  tech: { font: 'Exo2', icons: 'line', round: .38, row: ['outline', 'glass', 'bar'], halo: 1.62 },
  poster: { font: 'Oswald', icons: 'full', round: .38, row: ['bar', 'solid', 'glass'], halo: 1 },
  pixel: { font: 'Jersey10', icons: 'pixel', round: 0, row: ['glass', 'solid'], halo: 1 }
};
// scene: [palettes it was drawn with, how many degrees they may turn, styles that suit it]
const SUITS = {
  forest: [['Woods', 'Autumn'], 22, ['soft', 'clean']], northern: [['Northern'], 50, ['clean', 'tech', 'soft']], peaks: [['Peaks', 'Glacier'], 35, ['clean', 'tech', 'poster']],
  mountains: [['Hills'], 70, ['clean', 'soft', 'poster']], sakura: [['Sakura'], 18, ['soft', 'clean']], beach: [['Beach', 'Tropical'], 18, ['soft', 'clean', 'poster']],
  underwater: [['Deep'], 30, ['soft', 'clean']], volcano: [['Volcano'], 12, ['poster', 'tech']], stars: [['Space'], 80, ['tech', 'clean']],
  western: [['Western', 'Ghosttown'], 12, ['poster']], pyramids: [['Pyramids'], 15, ['clean', 'poster']], castle: [['Castle'], 45, ['clean', 'soft']], ship: [['Pirate'], 35, ['clean', 'poster']],
  cyberpunk: [['Cyberpunk'], 60, ['tech']], retro: [['Synthwave'], 35, ['tech', 'clean']], code: [['Code'], 180, ['pixel', 'tech']], circuit: [['Circuit'], 180, ['tech']],
  blocks: [['Blocks'], 40, ['pixel']], maze: [['Maze'], 60, ['pixel']], buttons: [['Pad'], 25, ['clean', 'soft', 'pixel']],
  gradient: [['Sunrise'], 180, ['soft', 'clean', 'poster']], shapes: [['Lights', 'Aurora', 'Lagoon', 'Dusk'], 180, ['clean', 'poster', 'tech']], bokeh: [['Lights', 'Aurora', 'Lagoon'], 60, ['soft', 'clean']], marble: [['Marble'], 180, ['clean', 'poster']],
  topo: [['Map'], 180, ['tech', 'clean']], hexagons: [['Hive'], 180, ['tech', 'clean']], waves: [WAVES, 180, ['clean', 'soft', 'tech', 'poster']]
};
// OKLCH: turning the hue there keeps the lightness that the eye sees
function toLch(c) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
function fromLch([L, C, h]) { // with less chroma when the screen cannot show it
  for (let c = C; ; c -= .004) {
    const A = c * Math.cos(h * Math.PI / 180), B = c * Math.sin(h * Math.PI / 180), l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    if (c <= 0 || rgb.every(v => v > -.0005 && v < 1.0005)) return '#' + rgb.map(v => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)).toString(16).padStart(2, '0'); }).join('');
  }
}
const turned = (c, by) => { const [L, C, h] = toLch(c); return fromLch([L, C, (h + by + 360) % 360]); };
// large dark yellow areas look dirty; where the colours may turn all the way, brown is out too
const muddy = (c, wide) => { const [L, C, h] = toLch(c); return C > (wide ? .012 : .05) && L < .8 && h > (wide ? 38 : 78) && h < 128; };
let bag = [];
function surprise(rnd = Math.random) {
  const one = all => all[Math.floor(rnd() * all.length)], r = (a, b) => a + rnd() * (b - a);
  if (!bag.length) { bag = Object.keys(SUITS); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } // every scene comes once before one repeats
  const bg = bag.pop(), [from, most, styles] = SUITS[bg], donor = one(from), s = startLook(donor), look = s.look, main = () => look.ribbons.slice(0, 2).map(q => q[5]);
  const drawnFor = JSON.stringify(look); let by = 0;
  for (let i = 0; i < 12; i++) {
    // grey has no harmony to turn
    by = donor === 'Graphite' ? 0 : r(-most, most); Object.assign(look, JSON.parse(drawnFor)); look.base = turned(look.base, by); look.ribbons.forEach(q => { q[5] = turned(q[5], by); }); look.glows.forEach(q => { q[4] = turned(q[4], by); });
    if (!main().some(c => muddy(c, most > 90))) break; Object.assign(look, JSON.parse(drawnFor)); by = 0;
  }
  // the main colour is the strongest of the two that fill most of the picture
  const [, , hue] = main().map(toLch).sort((a, b) => b[1] - a[1])[0];
  look.accent = Math.abs(by) < 20 ? turned(look.accent, by) : fromLch([.78, .16, (hue + (rnd() < .5 ? GOLDEN : 360 - GOLDEN)) % 360]);
  if (bg === 'waves') look.ribbons.forEach((q, i) => { q[0] = .28 + .145 * i + r(-.04, .04); q[1] = r(.06, .13); q[2] = r(.7, 1.3); q[3] = r(0, 6.28); });
  const { row, ...style } = STYLES[one(styles)], opts = { ...structuredClone(FIRST), ...style, row: one(row), seed: 1 + Math.floor(r(0, 1e6)), frost: one([-.62, -.38, 0, 0, .38]), bend: one([.62, 1, 1.62]) };
  opts.symbol = rnd() < .38 ? fromLch([.92, .06, toLch(look.accent)[2]]) : '#ffffff';
  const extra = one(['none', 'none', 'tint', 'vignette', 'lines']);
  if (extra === 'tint') Object.assign(opts, { tint: main()[0], tintAmount: .15 }); else if (extra === 'vignette') opts.vignette = .38; else if (extra === 'lines' && style.icons !== 'full') opts.texture = 'lines';
  return { look, bg, opts };
}
