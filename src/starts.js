// The ready-made looks. Each one is a whole theme: scene, colours, glass, letters.
// id: [english, portuguese, scene, darkest colour, highlight, four colours, brightness, what else changes]
const STARTS = {
  // nature
  Woods: ['Forest', 'Floresta', 'forest', '#04120d', '#ffb43a', ['#1f5a5a', '#6fae7a', '#1d5a3a', '#ffe9a0'], .92, { font: 'Nunito', round: 1.4 }],
  Autumn: ['Autumn', 'Outono', 'forest', '#160a06', '#ff9a3d', ['#6a3a2a', '#d08a3a', '#8a3a1a', '#ffe0a0'], 1.1, { font: 'Nunito', seed: 4, tint: '#a04a1a', tintAmount: .15 }],
  Northern: ['Northern lights', 'Aurora boreal', 'northern', '#040a1a', '#4dffb0', ['#0d2a52', '#2bff9a', '#8a4dff', '#23d5e8'], .72, { frost: -.5 }],
  Peaks: ['Snowy peaks', 'Picos nevados', 'peaks', '#0a1226', '#ff8a5c', ['#1a2a5a', '#e08a9a', '#5a6a94', '#ffd9c8'], .82, { font: 'Exo2' }],
  Glacier: ['Glacier', 'Geleira', 'peaks', '#04101e', '#5ad0ff', ['#0a2a4a', '#7ac0e0', '#3a6a94', '#b4e6ff'], .8, { seed: 6, frost: .6, font: 'Exo2', round: .5 }],
  Sakura: ['Cherry blossom', 'Cerejeiras', 'sakura', '#1a0f26', '#ff6f9f', ['#4a3a7a', '#e08ab0', '#ff4d5e', '#ffa8cc'], .84, { font: 'Nunito', round: 1.6 }],
  Beach: ['Sunset beach', 'Praia', 'beach', '#120a24', '#ffb02e', ['#3a2a7a', '#ff5a7a', '#ff9a5a', '#ffc27a'], .9, { font: 'Nunito', round: 1.6 }],
  Tropical: ['Tropical night', 'Noite tropical', 'beach', '#040a1c', '#5ae0d0', ['#0a1a4a', '#2a5aa0', '#5ac0d0', '#b8ecff'], .8, { seed: 3 }],
  Deep: ['Deep sea', 'Fundo do mar', 'underwater', '#03142e', '#ff7a5c', ['#0f7fb0', '#0a4a86', '#ff6fa0', '#9ff0ff'], .9, { round: 1.6, frost: -.6, bend: 2, font: 'Nunito' }],
  Volcano: ['Volcano', 'Vulcão', 'volcano', '#0c0408', '#ff6a1f', ['#3a1030', '#8a2030', '#ff4a1a', '#ffd24a'], .78, { font: 'Oswald', round: .4, halo: 1.6 }],
  Space: ['Outer space', 'Espaço', 'stars', '#080a1e', '#8ad8ff', ['#2a1f6a', '#5a2a9a', '#ff6a8a', '#8ad8ff'], .94, { font: 'Exo2', icons: 'line' }],
  Hills: ['Purple hills', 'Serra roxa', 'mountains', '#120a20', '#ffa66b', ['#3a2a6a', '#e0607a', '#5a3a7a', '#ffb890'], 1.02, {}],
  // adventure
  Western: ['Wild West', 'Faroeste', 'western', '#1c0a0c', '#ffb02e', ['#3a1f4a', '#d0502e', '#ff9a4a', '#ffcf8a'], .8, { font: 'Oswald', round: .3, row: 'bar', ink: '#fff0d0' }],
  Ghosttown: ['Ghost town', 'Cidade fantasma', 'western', '#05060f', '#9ab0ff', ['#0a1030', '#3a4a7a', '#7a7aa0', '#c0d0ff'], .94, { font: 'Oswald', round: .3, seed: 5, vignette: .4 }],
  Pyramids: ['Pyramids', 'Pirâmides', 'pyramids', '#120c1c', '#3fc8c0', ['#141a4a', '#8a5a8a', '#e0a050', '#fff0c8'], .98, { round: .3, symbol: '#ffe6a8' }],
  Castle: ['Magic castle', 'Castelo mágico', 'castle', '#0a0820', '#ffb84a', ['#241a5a', '#7a4aa0', '#ffc04a', '#ffe9c8'], .78, { halo: 1.6 }],
  Pirate: ['Pirate ship', 'Navio pirata', 'ship', '#030c18', '#e8c05a', ['#0f2a4a', '#3f7f8a', '#2a8a8a', '#ffe9b8'], .94, { row: 'outline', ink: '#fff4dc' }],
  // future and games
  Cyberpunk: ['Cyberpunk', 'Cyberpunk', 'cyberpunk', '#07041a', '#19e6ff', ['#2a0f5a', '#d0207a', '#ff2d95', '#19f0ff'], .8, { font: 'Exo2', round: .2, icons: 'line', row: 'outline', halo: 2 }],
  Toxic: ['Toxic city', 'Cidade tóxica', 'cyberpunk', '#03100a', '#c8ff2a', ['#0a3a2a', '#5ab01e', '#c8ff2a', '#2affa0'], .7, { font: 'Exo2', round: .2, seed: 7, texture: 'lines' }],
  Synthwave: ['Synthwave', 'Synthwave', 'retro', '#0c0420', '#ff3d9a', ['#ff3d9a', '#7a2dff', '#ff8a4a', '#19e0ff'], .7, { font: 'Exo2', halo: 2, icons: 'line' }],
  Code: ['Code rain', 'Chuva de código', 'code', '#010a05', '#2ee66b', ['#0a5a2a', '#16a34a', '#4ade80', '#d8ffe4'], .88, { font: 'Jersey10', icons: 'pixel', round: .1, symbol: '#b8ffd0', ink: '#d8ffe4' }],
  Circuit: ['Circuit board', 'Circuito', 'circuit', '#03140f', '#ffc247', ['#0a5a4a', '#1f9a6a', '#d9a441', '#5affc0'], .66, { font: 'Exo2', round: .3, icons: 'line' }],
  Pocket: ['Green screen', 'Tela verde', 'blocks', '#0c2212', '#c4dc5a', ['#6a8a2a', '#3a6a2a', '#2f5f2a', '#a8c04a'], .8, { font: 'Jersey10', icons: 'pixel', round: 0, seed: 3, texture: 'lines', ink: '#eef8c0', symbol: '#dcf08a' }],
  Blocks: ['Falling blocks', 'Blocos', 'blocks', '#0a0c1c', '#ffcc2e', ['#19c8ff', '#ffcc2e', '#ff4d6a', '#8a5cff'], .76, { font: 'Jersey10', icons: 'pixel', round: .1 }],
  Maze: ['Maze', 'Labirinto', 'maze', '#03030f', '#ffd84a', ['#2440ff', '#8a2aff', '#ffd84a', '#ff5a7a'], .9, { font: 'Jersey10', icons: 'pixel', round: .7 }],
  Pad: ['Buttons', 'Botões', 'buttons', '#14101f', '#ff3b5c', ['#ff3b5c', '#19c8ff', '#ffc83a', '#3ddc84'], 1.04, { round: 1.4 }],
  // abstract
  Sunrise: ['Gradient', 'Degradê', 'gradient', '#1a0a2a', '#ffc24a', ['#ff6a3d', '#d0207a', '#4a2ad0', '#ffb05a'], .96, { round: 1.6, frost: -.5 }],
  Facets: ['Facets', 'Facetas', 'shapes', '#101420', '#ffb03a', ['#ff5a5a', '#ffb03a', '#2ab0a0', '#3a5aff'], .94, { round: .2 }],
  Lights: ['Night lights', 'Luzes da noite', 'bokeh', '#0a0a1c', '#ff9a3d', ['#ff9a3d', '#ff3d7f', '#7a4dff', '#19c8ff'], 1.04, { round: 1.6, font: 'Nunito' }],
  Marble: ['Marble and gold', 'Mármore e ouro', 'marble', '#0d0f14', '#e0b45a', ['#1f2a3a', '#46586e', '#e8c98a', '#d0a050'], .92, { row: 'outline', symbol: '#ffe8bc', icons: 'line' }],
  Map: ['Contour map', 'Mapa de relevo', 'topo', '#061418', '#ffa64a', ['#123a3a', '#2f7a5a', '#ffd08a', '#9ae0c0'], .8, { icons: 'line' }],
  Hive: ['Hexagons', 'Hexágonos', 'hexagons', '#060a1c', '#2ee6d6', ['#1f2f8a', '#0fa3c8', '#9a5cff', '#5affea'], .88, { font: 'Exo2', round: .4 }]
};
// "Forest" with waves is called Moss on the page, because the forest with trees has that name
const WAVE_NAMES = { en: { Aurora: 'Aurora', Rubi: 'Rubi', Lagoon: 'Lagoon', Forest: 'Moss', Dusk: 'Dusk', Graphite: 'Graphite' }, pt: { Aurora: 'Aurora', Rubi: 'Rubi', Lagoon: 'Lagoa', Forest: 'Musgo', Dusk: 'Crepúsculo', Graphite: 'Grafite' } };
const WAVES = ['Aurora', 'Rubi', 'Lagoon', 'Forest', 'Dusk', 'Graphite'];
const START_GROUPS = {
  top: ['Aurora', 'Northern', 'Woods', 'Cyberpunk', 'Western', 'Peaks', 'Sakura', 'Castle', 'Blocks'],
  nature: ['Woods', 'Autumn', 'Northern', 'Peaks', 'Glacier', 'Hills', 'Sakura', 'Beach', 'Tropical', 'Deep', 'Volcano', 'Space'],
  adventure: ['Western', 'Ghosttown', 'Pyramids', 'Castle', 'Pirate'],
  future: ['Cyberpunk', 'Toxic', 'Synthwave', 'Code', 'Circuit', 'Pocket', 'Blocks', 'Maze', 'Pad'],
  abstract: ['Sunrise', 'Facets', 'Lights', 'Marble', 'Map', 'Hive'],
  waves: WAVES
};
const SCENE_GROUPS = {
  nature: ['forest', 'northern', 'peaks', 'mountains', 'sakura', 'beach', 'underwater', 'volcano', 'stars'],
  adventure: ['western', 'pyramids', 'castle', 'ship'],
  future: ['cyberpunk', 'retro', 'code', 'circuit', 'blocks', 'maze', 'buttons'],
  abstract: ['waves', 'gradient', 'shapes', 'bokeh', 'marble', 'topo', 'hexagons']
};

// ---------- the six looks with waves ----------
const GLOWS = [[.12, .25, .35, .45, '', .55], [.8, .3, .4, .4, '', .45], [.5, .85, .55, .35, '', .4], [.95, .85, .3, .35, '', .35]];
const RIBBONS = [[.3, .1, .9, .4, .22, '', .55], [.46, .13, .8, 2.2, .24, '', .6], [.6, .1, 1.1, 4, .22, '', .42], [.72, .09, .9, 5.4, .22, '', .45]];
const darker = (c, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const tint = (rows, colors) => rows.map((r, i) => r.map((v, k) => (k === rows[0].length - 2 ? colors[i] : v)));
const palette = (name, base, accent, light, waves, glows) => ({ name, base, accent, light, glows: glows || tint(GLOWS, waves.map(c => darker(c, .7))), ribbons: tint(RIBBONS, waves) });
const PRESETS = [
  palette('Aurora', '#0a0c1e', '#ff3b5c', .80, ['#7a4dff', '#ff3d7f', '#ff9a3d', '#19c8ff'], tint(GLOWS, ['#5a1fd0', '#0a6cff', '#ff2d6f', '#00c2a8'])),
  { name: 'Rubi', base: '#12060a', accent: '#ff3b52', light: .86, glows: [[.15, .3, .35, .45, '#8a0f2c', .6], [.85, .25, .35, .4, '#4a0a3a', .6], [.55, .9, .55, .35, '#c2183f', .45]],
    ribbons: tint(RIBBONS.map((r, i) => (i === 2 ? [.6, .1, 1.1, 4, .22, '', .4] : r)), ['#b3123c', '#ff3b52', '#ff7a4d', '#d0246b']) },
  palette('Lagoon', '#03141c', '#ffb02e', .72, ['#1c7ed6', '#0fb5a6', '#6be3c0', '#2b59ff']),
  palette('Forest', '#07130c', '#f5c02c', .66, ['#1f8a4c', '#7cb518', '#2a9d8f', '#c7d36f']),
  palette('Dusk', '#160a1c', '#ff8a3d', .80, ['#5b2a86', '#e0457b', '#ff9e5e', '#3c3fae']),
  palette('Graphite', '#0b0d11', '#4da3ff', .72, ['#566276', '#8794aa', '#444f60', '#a3b0c4'])
];

// ---------- what else can be changed: these values give the first look ----------
const FIRST = { seed: 1, photoStyle: 'color', duo: ['#1b0b3a', '#ff9a6b'], vignette: 0, texture: 'none', round: 1, frost: 0, bend: 1, tint: '#7a4dff', tintAmount: 0, halo: 1, row: 'glass', font: 'Rubik', ink: '#ffffff', symbol: '#ffffff', icons: 'full', word: '' };

// ---------- one ready-made look, complete ----------
const ALL_STARTS = [...WAVES, ...Object.keys(STARTS)];
function startLook(id) {
  if (!STARTS[id]) return { look: structuredClone(PRESETS.find(p => p.name === id)), bg: 'waves', opts: structuredClone(FIRST) };
  const [name, , bg, base, accent, colors, light, more] = STARTS[id];
  return { look: structuredClone(palette(name, base, accent, light, colors)), bg, opts: { ...structuredClone(FIRST), ...more } };
}
const startName = (id, lang) => (STARTS[id] ? STARTS[id][lang === 'pt' ? 1 : 0] : WAVE_NAMES[lang][id]);
