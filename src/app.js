(() => {
'use strict';
const $ = id => document.getElementById(id);

const FONT_NAMES = { Rubik: 'Rubik', Nunito: 'Nunito', Exo2: 'Exo 2', Oswald: 'Oswald', Jersey10: 'Jersey 10' };
const TEXT = {
  en: {
    title: 'Make a theme for your Miyoo', lead: 'Pick a background, shape the glass, choose the letters, and look at it on the screen. Then save a theme for RedOnion.',
    preview: 'Preview', loading: 'Getting ready…', see: 'Screen to look at', screens: { home: 'Home', list: 'Games', settings: 'Settings', tweaks: 'Tweaks', dialog: 'Question', on: 'Turning on', off: 'Turning off', charging: 'Charging' },
    up: 'Up', down: 'Down', left: 'Left', right: 'Right', keyA: 'A, open', keyB: 'B, back',
    hard: 'The text is hard to read with this look.', darken: 'Fix it',
    start: 'Start from', background: 'Background', scenes: { waves: 'Waves', gradient: 'Gradient', stars: 'Stars', mountains: 'Mountains', retro: 'Retro sunset', shapes: 'Shapes', bokeh: 'Blurred lights', buttons: 'Buttons', photo: 'My photo' },
    sky: 'Sky', base: 'Darkest', wave: 'Wave', color: 'Color', shuffle: 'Change the drawing', surprise: 'Surprise me', reset: 'Back to the first look', mix: 'Mix',
    photoStyle: 'Colors of the photo', vignette: 'Dark borders', texture: 'Texture', duoDark: 'Dark parts', duoLight: 'Light parts',
    glass: 'Glass', glassAbout: 'Corners, frost, tint and the selected line', round: 'Round corners', frost: 'Clear to frosted', bend: 'Bend', halo: 'Glow', tintAmount: 'Tint', tint: 'Color of the tint', row: 'Selected line',
    letters: 'Letters and symbols', lettersAbout: 'Font, colors, icons and the word at the top', font: 'Font', ink: 'Letters', symbol: 'Symbols', inkhint: 'Dark colors are made lighter, because the system also writes over dark boxes. The symbols inside Tweaks belong to the system and do not change.', icons: 'Symbols of the home screen', word: 'Word at the top',
    picks: { photoStyle: { color: 'Original', grey: 'Black and white', duo: 'Two colors' }, texture: { none: 'None', lines: 'TV lines', grain: 'Grain' }, row: { glass: 'Glass', solid: 'Full color', outline: 'Outline', bar: 'Side bar' }, icons: { full: 'Full', line: 'Outline', pixel: 'Pixel' }, font: FONT_NAMES },
    choose: 'Choose a photo', drop: 'or drop it on this page', badphoto: 'This file cannot be opened as a picture. Try a JPG or PNG.', zoom: 'Zoom', across: 'Left or right', updown: 'Up or down', blur: 'Blur', light: 'Brightness',
    accent: 'Highlight color', accentwhere: 'The selected card, the A button and the word “Red”', names: 'Name', themename: 'Name of the theme', author: 'Made by',
    cleaned: n => `It will be saved as “${n}”. The memory card accepts only plain letters, numbers and spaces.`, noname: 'Write a name for the theme.',
    get: 'Save the theme', making: 'Making the pictures…', done: (n, mb) => `Saved: ${n}.zip, ${mb} MB. Look in your downloads folder.`, failed: 'The theme could not be made. Reload the page and try again.',
    old: 'This browser is too old for this page. Use a recent Chrome, Edge, Firefox or Safari.',
    how: 'Put it on the Miyoo', how1: 'Copy the .zip to the Themes folder of the memory card. Do not unzip it.', how2: 'On the Miyoo, open Apps, then Themes.', how3: 'Choose your theme and press A.',
    sizes: 'The theme is made for the 640×480 screen of the Miyoo Mini and Mini Plus. It has not been tested on the Mini v4 and the Mini Flip, which have a 752×560 screen.',
    private: 'Your photo is not sent anywhere: the theme is made in your browser. If you share the theme, the photo goes with it.',
    credits: 'Glass look by Guilhermecmt. White symbols from Silky RedOnion, by DiMo + fireball33x. RedOnion logo by dredvm. Rubik, Nunito, Exo 2, Oswald and Jersey 10 fonts, SIL Open Font License 1.1.', code: 'Free software (GPL-3.0). Code and new versions:'
  },
  pt: {
    title: 'Crie um tema para o seu Miyoo', lead: 'Escolha um fundo, molde o vidro, troque as letras e veja na tela como fica. Depois salve um tema para o RedOnion.',
    preview: 'Prévia', loading: 'Preparando…', see: 'Tela para ver', screens: { home: 'Início', list: 'Jogos', settings: 'Ajustes', tweaks: 'Tweaks', dialog: 'Pergunta', on: 'Ligando', off: 'Desligando', charging: 'Carregando' },
    up: 'Para cima', down: 'Para baixo', left: 'Esquerda', right: 'Direita', keyA: 'A, abrir', keyB: 'B, voltar',
    hard: 'O texto está difícil de ler com este visual.', darken: 'Consertar',
    start: 'Comece por', background: 'Fundo', scenes: { waves: 'Ondas', gradient: 'Degradê', stars: 'Estrelas', mountains: 'Montanhas', retro: 'Pôr do sol retrô', shapes: 'Formas', bokeh: 'Luzes desfocadas', buttons: 'Botões', photo: 'Minha foto' },
    sky: 'Céu', base: 'Mais escura', wave: 'Onda', color: 'Cor', shuffle: 'Mudar o desenho', surprise: 'Surpreenda-me', reset: 'Voltar ao visual inicial', mix: 'Mistura',
    photoStyle: 'Cores da foto', vignette: 'Bordas escuras', texture: 'Textura', duoDark: 'Partes escuras', duoLight: 'Partes claras',
    glass: 'Vidro', glassAbout: 'Cantos, fosco, cor e a linha selecionada', round: 'Cantos redondos', frost: 'Claro a fosco', bend: 'Distorção', halo: 'Brilho em volta', tintAmount: 'Cor no vidro', tint: 'Cor do vidro', row: 'Linha selecionada',
    letters: 'Letras e símbolos', lettersAbout: 'Fonte, cores, ícones e a palavra do topo', font: 'Fonte', ink: 'Letras', symbol: 'Símbolos', inkhint: 'Cores escuras são clareadas, porque o sistema também escreve sobre caixas escuras. Os símbolos dentro do Tweaks são do sistema e não mudam.', icons: 'Símbolos do início', word: 'Palavra do topo',
    picks: { photoStyle: { color: 'Original', grey: 'Preto e branco', duo: 'Duas cores' }, texture: { none: 'Nenhuma', lines: 'Linhas de TV', grain: 'Granulado' }, row: { glass: 'Vidro', solid: 'Cor cheia', outline: 'Contorno', bar: 'Barra lateral' }, icons: { full: 'Cheios', line: 'Contorno', pixel: 'Pixel' }, font: FONT_NAMES },
    choose: 'Escolher foto', drop: 'ou solte-a nesta página', badphoto: 'Não dá para abrir este arquivo como imagem. Tente um JPG ou PNG.', zoom: 'Zoom', across: 'Para os lados', updown: 'Altura', blur: 'Desfoque', light: 'Brilho',
    accent: 'Cor de destaque', accentwhere: 'O cartão selecionado, o botão A e a palavra “Red”', names: 'Nome', themename: 'Nome do tema', author: 'Feito por',
    cleaned: n => `Vai ser salvo como “${n}”. O cartão aceita só letras sem acento, números e espaços.`, noname: 'Escreva um nome para o tema.',
    get: 'Salvar o tema', making: 'Fazendo as imagens…', done: (n, mb) => `Salvo: ${n}.zip, ${mb} MB. Procure na pasta de downloads.`, failed: 'Não deu para fazer o tema. Recarregue a página e tente de novo.',
    old: 'Este navegador é antigo demais para esta página. Use um Chrome, Edge, Firefox ou Safari recente.',
    how: 'Coloque no Miyoo', how1: 'Copie o .zip para a pasta Themes do cartão de memória. Não descompacte.', how2: 'No Miyoo, abra Apps e depois Themes.', how3: 'Escolha o seu tema e aperte A.',
    sizes: 'O tema é feito para a tela de 640×480 do Miyoo Mini e do Mini Plus. Ainda não foi testado no Mini v4 e no Mini Flip, que têm tela de 752×560.',
    private: 'A sua foto não é enviada a lugar nenhum: o tema é feito no seu navegador. Se você compartilhar o tema, a foto vai junto.',
    credits: 'Visual de vidro por Guilhermecmt. Símbolos brancos do Silky RedOnion, por DiMo + fireball33x. Logo do RedOnion por dredvm. Fontes Rubik, Nunito, Exo 2, Oswald e Jersey 10, SIL Open Font License 1.1.', code: 'Programa livre (GPL-3.0). Código e novas versões:'
  }
};

// ---------- ready-made palettes ----------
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

// ---------- state ----------
const state = { lang: (navigator.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en', look: structuredClone(PRESETS[0]), opts: structuredClone(FIRST), bg: 'waves', image: null, photo: null, screen: 'home', sel: { home: 1, list: 2, settings: 1, tweaks: 0, charging: 14 }, named: false, light: { waves: .8 }, file: '' };
const T = () => TEXT[state.lang];

// ---------- engine: in a worker, or here when the browser refuses it ----------
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function unpack(v) { return typeof v === 'string' ? bytes(v) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, unpack(x)])); }
const files = unpack(JSON.parse($('files').textContent)), source = $('engine').textContent;
const addFont = set => async (family, w, b) => { const f = new FontFace(family, b, { weight: w === 'Regular' ? '100 900' : w }); await f.load(); set.add(f); };

function inWorker() {
  const code = source + ';const addFont=' + addFont + `;let e;onmessage=async m=>{const{id,call,args}=m.data;try{let r;
    if(call==='start'){e=await createEngine(args[0],addFont(self.fonts));}else if(call==='build')r=await e.build(p=>postMessage({id,progress:p}));else r=e[call](...args);
    postMessage({id,result:r});}catch(x){postMessage({id,error:String(x&&x.stack||x)});}};`;
  const w = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))), open = new Map(); let n = 0;
  w.onmessage = ({ data: d }) => { const o = open.get(d.id); if ('progress' in d) return o.progress(d.progress); open.delete(d.id); 'error' in d ? o.no(Error(d.error)) : o.ok(d.result); };
  w.onerror = x => { x.preventDefault(); for (const o of open.values()) o.no(Error(x.message || 'worker')); open.clear(); };
  return (call, args = [], progress) => new Promise((ok, no) => { open.set(++n, { ok, no, progress }); w.postMessage({ id: n, call, args }); });
}
async function here() {
  (0, eval)(source); const e = await createEngine(files, addFont(document.fonts));
  return async (call, args = [], progress) => { await new Promise(r => setTimeout(r)); return e[call](...(call === 'build' ? [progress] : args)); };
}
let ask;
async function start() {
  await Promise.all(Object.entries(files.fonts).flatMap(([f, all]) => Object.entries(all).map(([w, b]) => addFont(document.fonts)(f, w, b))));
  try { const a = inWorker(); await a('start', [files]); ask = a; } catch { ask = await here(); }
}

// ---------- drawing ----------
const look = () => {
  const p = { ...structuredClone(state.look), ...structuredClone(state.opts) }; p.scene = state.bg === 'photo' ? 'waves' : state.bg; p.photo = state.bg === 'photo' && state.photo ? state.photo : null; p.blur = +$('blur').value; p.word = p.word.trim();
  p.name = cleanName($('name').value); p.author = $('author').value.trim(); return p;
};
const ctx = $('screen').getContext('2d');
let dirty = false, busy = false, changed = true;
let fixing = 0;
const working = () => $('screen').setAttribute('aria-busy', String(busy || dirty || fixing > 0));
function draw(themeChanged = true) { changed ||= themeChanged; dirty = true; working(); if (!busy && ask) run(); }
async function run() {
  busy = true;
  try {
    while (dirty) {
      dirty = false; const fresh = changed; changed = false;
      if (fresh) await ask('set', [look()]);
      const name = state.screen, px = await ask('screen', [name, state.sel[name] ?? state.sel.list]);
      ctx.putImageData(new ImageData(new Uint8ClampedArray(px), 640, 480), 0, 0);
      if (fresh && !dirty) $('warn').hidden = await ask('contrast') >= 4.45;
    }
  } finally { busy = false; working(); }
}
async function idle() { while (busy) await new Promise(r => setTimeout(r, 30)); }
let turn = 0;
async function darken() { // the look that can be read, as near as possible to this one
  const mine = ++turn; fixing++; draw(); let good;
  try {
    while (busy || !ask) await new Promise(r => setTimeout(r, 30)); if (mine !== turn) return; busy = true;
    try { good = await ask('readable', [look()]); } finally { busy = false; }
  } finally { fixing--; working(); }
  if (mine === turn) { const { light, ...rest } = good; state.look.light = light; Object.assign(state.opts, rest); fill(); }
  draw();
}
async function thumbs() { // the backgrounds in the colours of now
  const mine = ++thumbs.turn; await new Promise(r => setTimeout(r, 450));
  for (const c of document.querySelectorAll('#scenes canvas')) {
    while (busy || !ask) await new Promise(r => setTimeout(r, 40)); if (mine !== thumbs.turn) return;
    const px = await ask('thumb', [{ ...look(), light: .85 }, c.dataset.scene]); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), 160, 66), 0, 0);
  }
}
thumbs.turn = 0;

// ---------- the console ----------
function show(name) { state.screen = name; const r = document.querySelector(`#screens [value=${name}]`); if (r) r.checked = true; label(); draw(false); }
function press(k) {
  const s = state.screen, sel = state.sel, step = (key, by, n) => { const v = sel[key] + by; if (v >= 0 && v < n) { sel[key] = v; draw(false); } }, by = { left: -1, up: -1, right: 1, down: 1 }[k];
  if (s === 'home') { if (k === 'left' || k === 'right') step('home', by, 4); if (k === 'a') show(['list', 'list', 'tweaks', 'settings'][sel.home]); }
  else if (s === 'list') { if (k === 'up' || k === 'down') step('list', by, 6); if (k === 'a') show('dialog'); if (k === 'b') show('home'); }
  else if (s === 'settings') { if (k === 'up' || k === 'down') step('settings', by, 6); if (k === 'a' && sel.settings === 0) show('off'); if (k === 'b') show('home'); }
  else if (s === 'tweaks') { const c = sel.tweaks % 3; if (k === 'left' && c || k === 'right' && c < 2) step('tweaks', by, 6); if (k === 'up' || k === 'down') step('tweaks', by * 3, 6); if (k === 'b') show('home'); }
  else if (s === 'dialog') { if (k === 'a' || k === 'b') show('list'); }
  else { if (s === 'charging' && by) step('charging', by, 24); if (k === 'a' || k === 'b') show('home'); }
}
$('miyoo').addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b) press(b.dataset.key); });
$('miyoo').addEventListener('keydown', e => { const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', a: 'a', b: 'b', Escape: 'b' }[e.key]; if (k && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); press(k); } });
const label = () => $('screen').setAttribute('aria-label', T().preview + ': ' + T().screens[state.screen]);

// ---------- settings ----------
function wavePicture(p) { // small drawing of a palette for its button
  const id = 'g' + p.name, line = r => { let d = ''; for (let x = 0; x <= 160; x += 8) d += (x ? 'L' : 'M') + x + ' ' + ((r[0] + r[1] * Math.sin(2 * Math.PI * r[2] * x / 160 + r[3])) * 66).toFixed(1); return d + 'V66H0Z'; };
  return `<svg viewBox="0 0 160 66" preserveAspectRatio="none" aria-hidden="true"><rect width="160" height="66" fill="${p.base}"/>` +
    p.ribbons.map((r, i) => `<linearGradient id="${id + i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${r[5]}" stop-opacity=".8"/><stop offset="1" stop-color="${r[5]}" stop-opacity="0"/></linearGradient><path d="${line(r)}" fill="url(#${id + i})"/>`).join('') + `<circle cx="140" cy="16" r="7" fill="${p.accent}"/></svg>`;
}
function radios(box, name, items, checked, inner) { const d = box.querySelector('div') || box.appendChild(document.createElement('div')); d.innerHTML = items.map(v => `<label><input type="radio" name="${name}" value="${v}"${v === checked ? ' checked' : ''}>${inner(v)}</label>`).join(''); }
function fill() {
  const p = state.look; $('accent').value = p.accent; $('light').value = p.light;
  $('colors').innerHTML = [p.base, ...p.ribbons.map(r => r[5])].map((c, i) => `<label class="color"><input type="color" data-i="${i}" value="${c}">${i ? (state.bg === 'waves' ? T().wave : T().color) + ' ' + i : state.bg === 'waves' ? T().sky : T().base}</label>`).join('');
  const o = state.opts;
  document.querySelectorAll('[data-o]').forEach(e => { if (e.value !== String(o[e.dataset.o])) e.value = o[e.dataset.o]; });
  document.querySelectorAll('[data-pick] input').forEach(e => { e.checked = e.value === o[e.name]; });
  document.querySelectorAll('[data-duo]').forEach(e => { e.value = o.duo[e.dataset.duo]; }); $('duo').hidden = o.photoStyle !== 'duo';
}
function speak() {
  document.documentElement.lang = state.lang === 'pt' ? 'pt-BR' : 'en'; document.title = T().title;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T()[e.dataset.t]; });
  document.querySelectorAll('[data-l]').forEach(e => e.setAttribute('aria-label', T()[e.dataset.l]));
  document.querySelectorAll('[data-lang]').forEach(e => e.setAttribute('aria-pressed', e.dataset.lang === state.lang));
  radios($('screens'), 'screen', Object.keys(T().screens), state.screen, v => T().screens[v]);
  document.querySelectorAll('[data-pick]').forEach(f => { const k = f.dataset.pick, all = T().picks[k]; radios(f, k, Object.keys(all), state.opts[k], v => (k === 'font' ? `<span style="font-family:${v}">${all[v]}</span>` : all[v])); });
  document.querySelectorAll('#scenes span').forEach(e => { e.textContent = T().scenes[e.dataset.scene]; });
  fill(); label(); nameHint(); if (state.file) $('filename').textContent = state.file; $('fileerror').textContent = T().badphoto;
}
// The console runs commands with this name, and the card is FAT32: only plain characters.
const cleanName = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ._()+-]/g, '').replace(/\s+/g, ' ').replace(/^[ .-]+|[ .]+$/g, '').replace(/^(con|prn|aux|nul|com\d|lpt\d)$/i, '$1 theme');
function nameHint(asked) {
  const typed = $('name').value.trim(), n = cleanName(typed), h = $('namehint');
  h.textContent = !n ? T().noname : T().cleaned(n); h.hidden = n ? n === typed : !asked && !typed; return n;
}
function suggest(name) { if (!state.named) { $('name').value = 'My ' + name; nameHint(); } }

document.querySelector('.lang').addEventListener('click', e => { if (e.target.dataset.lang) { state.lang = e.target.dataset.lang; $('done').textContent = ''; speak(); } });
$('screens').addEventListener('change', e => show(e.target.value));
$('presets').addEventListener('change', e => { state.look = structuredClone(PRESETS.find(p => p.name === e.target.value)); suggest(e.target.value); state.light = {};
  if (state.bg === 'photo') mode('waves'); fill(); if (state.bg === 'waves') draw(); else { state.look.light = LIGHT[state.bg]; darken(); } thumbs(); });
$('colors').addEventListener('input', e => {
  const i = +e.target.dataset.i, c = e.target.value, p = state.look;
  if (!i) p.base = darker(c, 1); else { p.ribbons[i - 1][5] = c; if (p.glows[i - 1]) p.glows[i - 1][4] = darker(c, .7); }
  draw(); thumbs();
});
$('shuffle').addEventListener('click', () => {
  const r = (a, b) => a + Math.random() * (b - a);
  state.look.ribbons.forEach((q, i) => { q[0] = .28 + .145 * i + r(-.05, .05); q[1] = r(.05, .15); q[2] = r(.6, 1.4); q[3] = r(0, 6.28); });
  state.look.glows.forEach(g => { g[0] = r(.05, .95); g[1] = r(.15, .95); }); state.opts.seed = 1 + Math.floor(Math.random() * 1e6); if (state.bg === 'waves') draw(); else darken(); thumbs();
});
$('accent').addEventListener('input', e => { state.look.accent = e.target.value; draw(); });
$('light').addEventListener('input', e => { state.look.light = +e.target.value; draw(); });
$('blur').addEventListener('input', () => draw());
$('darken').addEventListener('click', darken);
$('form').addEventListener('input', e => {
  const o = state.opts, k = e.target.dataset.o, pick = e.target.closest('[data-pick]');
  if (k) o[k] = e.target.type === 'range' ? +e.target.value : e.target.value;
  else if (pick) { o[pick.dataset.pick] = e.target.value; $('duo').hidden = o.photoStyle !== 'duo'; }
  else if (e.target.dataset.duo) o.duo[e.target.dataset.duo] = e.target.value;
  else return;
  if (k === 'tint' && !o.tintAmount) { o.tintAmount = .3; fill(); }
  draw();
});
$('reset').addEventListener('click', () => { const seed = state.opts.seed; state.opts = { ...structuredClone(FIRST), seed }; fill(); darken(); });
$('surprise').addEventListener('click', () => {
  const r = (a, b) => a + Math.random() * (b - a), one = all => all[Math.floor(Math.random() * all.length)], h = r(0, 360), step = one([28, 45, 70, 120, 180]);
  const hsl = (a, s, l) => { const f = n => { const k = (n + a / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const waves = [0, 1, 2, -1].map(i => hsl((h + step * i + 720) % 360, r(.6, .95), r(.45, .66)));
  state.look = structuredClone(palette('Mix', hsl(h, .5, r(.05, .1)), hsl((h + step * 2 + r(-20, 20) + 360) % 360, .95, .6), 1, waves));
  Object.assign(state.opts, { seed: 1 + Math.floor(r(0, 1e6)), vignette: one([0, 0, .4, .7]), texture: one(['none', 'none', 'none', 'lines', 'grain']), round: one([0, .4, 1, 1, 1.6]), frost: one([-.8, 0, 0, .5]), bend: one([.4, 1, 1, 2]), tint: one(waves), tintAmount: one([0, 0, .15, .3]), halo: one([.5, 1, 2]), row: one(['glass', 'solid', 'outline', 'bar']), font: one(Object.keys(FONT_NAMES)), icons: one(['full', 'line', 'pixel']), ink: '#ffffff', symbol: one(['#ffffff', '#ffffff', hsl((h + step) % 360, .9, .82)]) });
  document.querySelectorAll('#presets :checked').forEach(e => { e.checked = false; });
  suggest(T().mix); state.light = {}; mode(one(SCENES)); state.look.light = LIGHT[state.bg]; fill(); darken(); thumbs();
});
$('name').addEventListener('input', () => { state.named = true; nameHint(); });

// each kind of background keeps its own brightness
function mode(bg) {
  const known = state.light[bg]; if (bg !== state.bg) { state.light[state.bg] = state.look.light; state.look.light = known ?? LIGHT[bg]; state.bg = bg; }
  document.querySelector(`[name=bg][value=${bg}]`).checked = true; $('drawn').hidden = bg === 'photo'; $('photo').hidden = bg !== 'photo'; fill(); if (known) draw(); else darken(); }
// about the most light each one takes with white letters
const LIGHT = { gradient: .64, stars: .55, mountains: .51, retro: .54, shapes: .64, bokeh: .64, buttons: .8, photo: .9, waves: .8 };
const SCENES = Object.keys(TEXT.en.scenes).filter(s => s !== 'photo');
radios($('scenes'), 'bg', [...SCENES, 'photo'], 'waves', v => (v === 'photo' ? '<svg viewBox="0 0 160 66" aria-hidden="true"><path d="M52 50l19-22 12 13 9-9 17 18zM98 20a5 5 0 1 0 .1 0" fill="#674f63"/></svg>' : `<canvas width="160" height="66" data-scene="${v}" aria-hidden="true"></canvas>`) + `<span data-scene="${v}"></span>`);
$('scenes').addEventListener('change', e => mode(e.target.value));
function crop() {
  const im = state.image; if (!im) return;
  const k = Math.max(640 / im.width, 480 / im.height) * $('zoom').value, w = im.width * k, h = im.height * k, c = document.createElement('canvas'); c.width = 640; c.height = 480;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.fillRect(0, 0, 640, 480); x.drawImage(im, (640 - w) * $('px').value, (480 - h) * $('py').value, w, h);
  state.photo = x.getImageData(0, 0, 640, 480).data; draw();
}
async function open(file) {
  mode('photo'); $('fileerror').hidden = true; $('filename').textContent = state.file = file.name;
  try { state.image = await createImageBitmap(file); } catch { $('fileerror').hidden = false; return; }
  $('photoset').hidden = false; $('zoom').value = 1; $('px').value = $('py').value = .5; suggest('Photo'); state.look.light = .9; $('light').value = .9; crop(); darken();
}
['zoom', 'px', 'py'].forEach(i => $(i).addEventListener('input', crop));
$('file').addEventListener('change', e => { if (e.target.files[0]) open(e.target.files[0]); });
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files[0]) open(e.dataTransfer.files[0]); });

// ---------- saving ----------
$('form').addEventListener('submit', async e => {
  e.preventDefault(); const name = nameHint(true); if (!name) { $('name').focus(); return; }
  $('get').disabled = true; $('bar').hidden = false; $('bar').value = 0; $('done').textContent = T().making; await idle(); busy = true;
  try {
    await ask('set', [look()]); const zip = await ask('build', [], p => { $('bar').value = p; });
    const a = document.createElement('a'); a.href = URL.createObjectURL(zip); a.download = name + '.zip'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    $('done').textContent = T().done(name, (zip.size / 1e6).toLocaleString(document.documentElement.lang, { maximumFractionDigits: 1 }));
  } catch (x) { console.error(x); $('done').textContent = T().failed; }
  busy = false; $('bar').hidden = true; $('get').disabled = false; if (dirty) run();
});

radios($('presets'), 'preset', PRESETS.map(p => p.name), 'Aurora', v => wavePicture(PRESETS.find(p => p.name === v)) + v);
suggest('Aurora'); speak();
if (typeof CompressionStream === 'undefined' || !CanvasRenderingContext2D.prototype.roundRect) $('wait').textContent = T().old;
else start().then(() => { $('wait').hidden = true; $('get').disabled = false; draw(); thumbs(); }).catch(x => { console.error(x); $('wait').textContent = T().failed; });
})();
