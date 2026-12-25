(() => {
'use strict';
const $ = id => document.getElementById(id);

const FONT_NAMES = { Rubik: 'Rubik', Nunito: 'Nunito', Exo2: 'Exo 2', Oswald: 'Oswald', Jersey10: 'Jersey 10' };
const TEXT = {
  en: {
    title: 'Make a theme for your Miyoo', lead: 'Start from a ready-made theme, change what you like, and look at it on the screen. Then save it for RedOnion.',
    preview: 'Preview', loading: 'Getting ready…', see: 'Screen to look at', screens: { home: 'Home', list: 'Games', settings: 'Settings', tweaks: 'Tweaks', dialog: 'Question', on: 'Turning on', off: 'Turning off', charging: 'Charging' },
    up: 'Up', down: 'Down', left: 'Left', right: 'Right', keyA: 'A, open', keyB: 'B, back',
    hard: 'The text is hard to read with this look.', darken: 'Fix it',
    start: 'Start from', background: 'Background', scenes: { waves: 'Waves', gradient: 'Gradient', shapes: 'Facets', bokeh: 'Blurred lights', marble: 'Marble', topo: 'Contour map', hexagons: 'Hexagons', forest: 'Forest', northern: 'Northern lights', peaks: 'Snowy peaks', mountains: 'Hills', sakura: 'Cherry blossom', beach: 'Beach', underwater: 'Under the sea', volcano: 'Volcano', stars: 'Outer space', western: 'Wild West', pyramids: 'Pyramids', castle: 'Castle', ship: 'Pirate ship', cyberpunk: 'Cyberpunk', retro: 'Retro sunset', code: 'Code rain', circuit: 'Circuit', blocks: 'Falling blocks', maze: 'Maze', buttons: 'Buttons', photo: 'My photo' },
    groups: { top: 'Highlights', nature: 'Nature', adventure: 'Adventure', future: 'Future and games', abstract: 'Abstract', waves: 'Waves' }, startHint: 'Each one changes the whole theme. Then adjust what you like below.', kinds: 'Kind of theme', sceneKinds: 'Kind of background', undo: 'Undo', seeBig: 'Go to the preview', back: n => `Back to “${n}”`,
    sky: 'Sky', base: 'Darkest', wave: 'Wave', color: 'Color', shuffle: 'Change the drawing', surprise: 'Surprise me', mix: 'Mix',
    photoStyle: 'Colors of the photo', vignette: 'Dark borders', texture: 'Texture', duoDark: 'Dark parts', duoLight: 'Light parts',
    glass: 'Glass', glassAbout: 'Corners, frost, tint and the selected line', round: 'Round corners', frost: 'Clear to frosted', bend: 'Bend', halo: 'Glow', tintAmount: 'Tint', tint: 'Color of the tint', row: 'Selected line',
    letters: 'Letters and symbols', lettersAbout: 'Font, colors, icons and the word at the top', font: 'Font', ink: 'Letters', symbol: 'Symbols', inkhint: 'Dark colors are made lighter, because the system also writes over dark boxes. The symbols inside Tweaks belong to the system and do not change.', icons: 'Symbols of the home screen', word: 'Word at the top',
    picks: { photoStyle: { color: 'Original', grey: 'Black and white', duo: 'Two colors' }, texture: { none: 'None', lines: 'TV lines', grain: 'Grain' }, row: { glass: 'Glass', solid: 'Full color', outline: 'Outline', bar: 'Side bar' }, icons: { full: 'Full', line: 'Outline', pixel: 'Pixel' }, font: FONT_NAMES },
    choose: 'Choose a photo', drop: 'or drop it on this page', badphoto: 'This file cannot be opened as a picture. Try a JPG or PNG.', zoom: 'Zoom', across: 'Left or right', updown: 'Up or down', blur: 'Blur', light: 'Brightness',
    accent: 'Highlight color', accentwhere: 'The selected card, the A button and the word “Red”', names: 'Name', themename: 'Name of the theme', author: 'Made by', about: 'About the theme (optional)',
    cleaned: n => `It will be saved as “${n}”. The memory card accepts only plain letters, numbers and spaces.`, noname: 'Write a name for the theme.',
    get: 'Save the theme', making: 'Making the pictures…', done: (n, mb) => `Saved: ${n}.zip, ${mb} MB. Look in your downloads folder.`, failed: 'The theme could not be made. Reload the page and try again.',
    old: 'This browser is too old for this page. Use a recent Chrome, Edge, Firefox or Safari.',
    how: 'Put it on the Miyoo', how1: 'Copy the .zip to the Themes folder of the memory card. Do not unzip it.', how2: 'On the Miyoo, open Apps, then Themes.', how3: 'Choose your theme and press A.',
    share: 'Share it with everyone', share1: 'Fill in “Made by” before you save: the file is then named the way the RedOnion themes repository asks.', share2: 'Send the .zip to the “themes” folder there, with a pull request. You need a GitHub account.', share3: 'Only send pictures you made or may share.', sharelink: 'RedOnion themes repository',
    sizes: 'The theme is made for the 640×480 screen of the Miyoo Mini and Mini Plus. It has not been tested on the Mini v4 and the Mini Flip, which have a 752×560 screen.',
    private: 'Your photo is not sent anywhere: the theme is made in your browser. If you share the theme, the photo goes with it.',
    credits: 'Glass look by Guilhermecmt. White symbols from Silky RedOnion, by DiMo + fireball33x. RedOnion logo by dredvm. Rubik, Nunito, Exo 2, Oswald and Jersey 10 fonts, SIL Open Font License 1.1.', code: 'Free software (GPL-3.0). Code and new versions:'
  },
  pt: {
    title: 'Crie um tema para o seu Miyoo', lead: 'Comece por um tema pronto, mude o que quiser e veja na tela como fica. Depois salve para o RedOnion.',
    preview: 'Prévia', loading: 'Preparando…', see: 'Tela para ver', screens: { home: 'Início', list: 'Jogos', settings: 'Ajustes', tweaks: 'Tweaks', dialog: 'Pergunta', on: 'Ligando', off: 'Desligando', charging: 'Carregando' },
    up: 'Para cima', down: 'Para baixo', left: 'Esquerda', right: 'Direita', keyA: 'A, abrir', keyB: 'B, voltar',
    hard: 'O texto está difícil de ler com este visual.', darken: 'Consertar',
    start: 'Comece por', background: 'Fundo', scenes: { waves: 'Ondas', gradient: 'Degradê', shapes: 'Facetas', bokeh: 'Luzes desfocadas', marble: 'Mármore', topo: 'Mapa de relevo', hexagons: 'Hexágonos', forest: 'Floresta', northern: 'Aurora boreal', peaks: 'Picos nevados', mountains: 'Serra', sakura: 'Cerejeiras', beach: 'Praia', underwater: 'Fundo do mar', volcano: 'Vulcão', stars: 'Espaço', western: 'Faroeste', pyramids: 'Pirâmides', castle: 'Castelo', ship: 'Navio pirata', cyberpunk: 'Cyberpunk', retro: 'Pôr do sol retrô', code: 'Chuva de código', circuit: 'Circuito', blocks: 'Blocos', maze: 'Labirinto', buttons: 'Botões', photo: 'Minha foto' },
    groups: { top: 'Destaques', nature: 'Natureza', adventure: 'Aventura', future: 'Futuro e jogos', abstract: 'Abstrato', waves: 'Ondas' }, startHint: 'Cada um muda o tema inteiro. Depois ajuste o que quiser abaixo.', kinds: 'Tipo de tema', sceneKinds: 'Tipo de fundo', undo: 'Desfazer', seeBig: 'Ir para a prévia', back: n => `Voltar a “${n}”`,
    sky: 'Céu', base: 'Mais escura', wave: 'Onda', color: 'Cor', shuffle: 'Mudar o desenho', surprise: 'Surpreenda-me', mix: 'Mistura',
    photoStyle: 'Cores da foto', vignette: 'Bordas escuras', texture: 'Textura', duoDark: 'Partes escuras', duoLight: 'Partes claras',
    glass: 'Vidro', glassAbout: 'Cantos, fosco, cor e a linha selecionada', round: 'Cantos redondos', frost: 'Claro a fosco', bend: 'Distorção', halo: 'Brilho em volta', tintAmount: 'Cor no vidro', tint: 'Cor do vidro', row: 'Linha selecionada',
    letters: 'Letras e símbolos', lettersAbout: 'Fonte, cores, ícones e a palavra do topo', font: 'Fonte', ink: 'Letras', symbol: 'Símbolos', inkhint: 'Cores escuras são clareadas, porque o sistema também escreve sobre caixas escuras. Os símbolos dentro do Tweaks são do sistema e não mudam.', icons: 'Símbolos do início', word: 'Palavra do topo',
    picks: { photoStyle: { color: 'Original', grey: 'Preto e branco', duo: 'Duas cores' }, texture: { none: 'Nenhuma', lines: 'Linhas de TV', grain: 'Granulado' }, row: { glass: 'Vidro', solid: 'Cor cheia', outline: 'Contorno', bar: 'Barra lateral' }, icons: { full: 'Cheios', line: 'Contorno', pixel: 'Pixel' }, font: FONT_NAMES },
    choose: 'Escolher foto', drop: 'ou solte-a nesta página', badphoto: 'Não dá para abrir este arquivo como imagem. Tente um JPG ou PNG.', zoom: 'Zoom', across: 'Para os lados', updown: 'Altura', blur: 'Desfoque', light: 'Brilho',
    accent: 'Cor de destaque', accentwhere: 'O cartão selecionado, o botão A e a palavra “Red”', names: 'Nome', themename: 'Nome do tema', author: 'Feito por', about: 'Sobre o tema (opcional)',
    cleaned: n => `Vai ser salvo como “${n}”. O cartão aceita só letras sem acento, números e espaços.`, noname: 'Escreva um nome para o tema.',
    get: 'Salvar o tema', making: 'Fazendo as imagens…', done: (n, mb) => `Salvo: ${n}.zip, ${mb} MB. Procure na pasta de downloads.`, failed: 'Não deu para fazer o tema. Recarregue a página e tente de novo.',
    old: 'Este navegador é antigo demais para esta página. Use um Chrome, Edge, Firefox ou Safari recente.',
    how: 'Coloque no Miyoo', how1: 'Copie o .zip para a pasta Themes do cartão de memória. Não descompacte.', how2: 'No Miyoo, abra Apps e depois Themes.', how3: 'Escolha o seu tema e aperte A.',
    share: 'Compartilhe com todo mundo', share1: 'Preencha “Feito por” antes de salvar: o arquivo já sai com o nome que o repositório de temas do RedOnion pede.', share2: 'Envie o .zip para a pasta “themes” de lá, com um pull request. É preciso ter conta no GitHub.', share3: 'Só envie imagens suas ou que você possa compartilhar.', sharelink: 'Repositório de temas do RedOnion',
    sizes: 'O tema é feito para a tela de 640×480 do Miyoo Mini e do Mini Plus. Ainda não foi testado no Mini v4 e no Mini Flip, que têm tela de 752×560.',
    private: 'A sua foto não é enviada a lugar nenhum: o tema é feito no seu navegador. Se você compartilhar o tema, a foto vai junto.',
    credits: 'Visual de vidro por Guilhermecmt. Símbolos brancos do Silky RedOnion, por DiMo + fireball33x. Logo do RedOnion por dredvm. Fontes Rubik, Nunito, Exo 2, Oswald e Jersey 10, SIL Open Font License 1.1.', code: 'Programa livre (GPL-3.0). Código e novas versões:'
  }
};

/*STARTS*/
/*SURPRISE*/

// ---------- state ----------
const state = { lang: (navigator.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en', look: structuredClone(PRESETS[0]), opts: structuredClone(FIRST), bg: 'waves', start: 'Aurora', marked: true, group: 'top', sceneGroup: 'abstract', image: null, photo: null, screen: 'home', sel: { home: 1, list: 2, settings: 1, tweaks: 0, charging: 14 }, named: false, light: { waves: .8 }, file: '' };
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
  p.name = cleanName($('name').value); p.author = $('author').value.trim(); p.about = $('about').value.trim().replace(/\s+/g, ' '); return p;
};
const ctx = $('screen').getContext('2d'), small = $('mini').firstElementChild.getContext('2d'); small.imageSmoothingQuality = 'high';
// on a narrow page the screen scrolls away: a small copy stays in the corner
new IntersectionObserver(([e]) => { $('mini').hidden = e.isIntersecting || e.boundingClientRect.top > 0; }, { threshold: .25 }).observe($('screen'));
$('mini').addEventListener('click', () => { $('screen').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
let dirty = false, busy = false, changed = true;
let fixing = 0;
const working = () => $('screen').setAttribute('aria-busy', String(busy || dirty || fixing > 0));
function draw(themeChanged = true) { if (themeChanged) keep(); changed ||= themeChanged; dirty = true; working(); if (!busy && ask) run(); }
async function run() {
  busy = true;
  try {
    while (dirty) {
      dirty = false; const fresh = changed; changed = false;
      if (fresh) await ask('set', [look()]);
      const name = state.screen, px = await ask('screen', [name, state.sel[name] ?? state.sel.list]);
      ctx.putImageData(new ImageData(new Uint8ClampedArray(px), 640, 480), 0, 0); small.drawImage($('screen'), 0, 0, 320, 240);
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
const drawn = new Map(); // the ones already made in these colours
async function thumbs() { // the backgrounds on view, in the colours of now
  const mine = ++thumbs.turn, colors = JSON.stringify([state.look.base, state.look.ribbons, state.look.glows, state.opts.seed]); if (drawn.colors !== colors) { drawn.clear(); drawn.colors = colors; }
  const paint = c => { const im = drawn.get(c.dataset.scene); if (im) c.getContext('2d').putImageData(im, 0, 0); return im; };
  const missing = [...document.querySelectorAll('#scenes canvas')].filter(c => !paint(c)); if (!missing.length) return;
  await new Promise(r => setTimeout(r, 350));
  for (const c of missing) {
    while (busy || !ask || fixing) await new Promise(r => setTimeout(r, 40)); if (mine !== thumbs.turn) return;
    const plain = { ...state.look, seed: state.opts.seed, light: 1 }, px = await ask('thumb', [plain, c.dataset.scene]); if (mine !== thumbs.turn) return;
    drawn.set(c.dataset.scene, new ImageData(new Uint8ClampedArray(px), 160, 66)); paint(c);
  }
}
thumbs.turn = 0;

// ---------- undo ----------
// Everything that changes the theme passes here. Moves of the same moment (a slider, the automatic brightness) are one step.
const past = []; let now = '', timer = 0;
const photo = () => JSON.stringify({ look: state.look, opts: state.opts, bg: state.bg, light: state.light, start: state.start, marked: state.marked });
function keep() { clearTimeout(timer); timer = setTimeout(settle, 500); }
function settle() {
  clearTimeout(timer); if (fixing) { timer = setTimeout(settle, 200); return; }
  const n = photo(); if (now && n !== now) { past.push(now); if (past.length > 60) past.shift(); } now = n; $('undo').disabled = !past.length;
}
$('undo').addEventListener('click', () => {
  turn++; const n = photo(); if (n !== now) past.push(now); const before = past.pop(); if (!before) return;
  Object.assign(state, JSON.parse(before)); now = before; showBackground(); showStarts(); fill(); draw(); clearTimeout(timer); thumbs(); $('undo').disabled = !past.length;
});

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
function tabs(box, groups, chosen) { box.innerHTML = Object.keys(groups).map(g => `<button type="button" data-group="${g}" aria-pressed="${g === chosen}">${T().groups[g]}</button>`).join(''); }
function showStarts() {
  tabs($('kinds'), START_GROUPS, state.group);
  radios($('presets'), 'preset', START_GROUPS[state.group], state.marked ? state.start : '', v => { const i = ALL_STARTS.indexOf(v); return `<i style="background-position:${i % 8 / 7 * 100}% ${Math.floor(i / 8) / 4 * 100}%"></i>${startName(v, state.lang)}`; });
  $('reset').textContent = T().back(startName(state.start, state.lang));
}
const PHOTO = '<svg viewBox="0 0 160 66" aria-hidden="true"><path d="M52 50l19-22 12 13 9-9 17 18zM98 20a5 5 0 1 0 .1 0" fill="#674f63"/></svg>';
function showScenes() {
  tabs($('sceneKinds'), SCENE_GROUPS, state.sceneGroup);
  radios($('scenes'), 'bg', [...SCENE_GROUPS[state.sceneGroup], 'photo'], state.bg, v => (v === 'photo' ? PHOTO : `<canvas width="160" height="66" data-scene="${v}" aria-hidden="true"></canvas>`) + `<span>${T().scenes[v]}</span>`);
}
function showBackground() { // the group that holds the background of now
  if (state.bg !== 'photo') state.sceneGroup = Object.keys(SCENE_GROUPS).find(g => SCENE_GROUPS[g].includes(state.bg));
  showScenes(); $('drawn').hidden = state.bg === 'photo'; $('photo').hidden = state.bg !== 'photo';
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
  document.querySelectorAll('[data-lg]').forEach(e => e.setAttribute('aria-label', T()[e.dataset.lg]));
  showStarts(); showScenes(); thumbs();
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
function begin(id) { // a whole ready-made theme; the word at the top is of the person and stays
  const s = startLook(id); turn++; Object.assign(state, { start: id, marked: true, look: s.look, bg: s.bg, light: {}, opts: { ...s.opts, word: state.opts.word } });
  suggest(startName(id, 'en')); showBackground(); fill(); draw(); thumbs(); $('reset').textContent = T().back(startName(id, state.lang));
}
$('presets').addEventListener('change', e => begin(e.target.value));
$('kinds').addEventListener('click', e => { const g = e.target.dataset.group; if (g) { state.group = g; showStarts(); $('kinds').querySelector(`[data-group=${g}]`).focus(); } });
$('sceneKinds').addEventListener('click', e => { const g = e.target.dataset.group; if (g) { state.sceneGroup = g; showScenes(); thumbs(); $('sceneKinds').querySelector(`[data-group=${g}]`).focus(); } });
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
$('reset').addEventListener('click', () => { begin(state.start); showStarts(); });
$('surprise').addEventListener('click', () => {
  const s = surprise(); turn++; Object.assign(state, { look: { ...s.look, light: lightOf(s.bg) }, bg: s.bg, opts: { ...s.opts, word: state.opts.word }, light: {}, marked: false });
  suggest(T().mix); showStarts(); showBackground(); fill(); darken(); thumbs();
});
$('name').addEventListener('input', () => { state.named = true; nameHint(); });

// each kind of background keeps its own brightness; a new one begins high and is darkened until the letters can be read
const lightOf = bg => ({ waves: .8, photo: .9 }[bg] || 1);
function mode(bg) {
  const known = state.light[bg]; if (bg !== state.bg) { state.light[state.bg] = state.look.light; state.look.light = known ?? lightOf(bg); state.bg = bg; }
  const r = document.querySelector(`[name=bg][value=${bg}]`); if (r) r.checked = true; $('drawn').hidden = bg === 'photo'; $('photo').hidden = bg !== 'photo'; fill(); if (known) draw(); else darken(); }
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
  // "Name by Author.zip", as the RedOnion themes repository asks; the folder inside is the name alone
  const by = cleanName($('author').value), file = by ? name + ' by ' + by : name;
  $('get').disabled = true; $('bar').hidden = false; $('bar').value = 0; $('done').textContent = T().making; await idle(); busy = true;
  try {
    await ask('set', [look()]); const zip = await ask('build', [], p => { $('bar').value = p; });
    const a = document.createElement('a'); a.href = URL.createObjectURL(zip); a.download = file + '.zip'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    $('done').textContent = T().done(file, (zip.size / 1e6).toLocaleString(document.documentElement.lang, { maximumFractionDigits: 1 }));
  } catch (x) { console.error(x); $('done').textContent = T().failed; }
  busy = false; $('bar').hidden = true; $('get').disabled = false; if (dirty) run();
});

suggest('Aurora'); speak(); settle();
if (typeof CompressionStream === 'undefined' || !CanvasRenderingContext2D.prototype.roundRect) $('wait').textContent = T().old;
else start().then(() => { $('wait').hidden = true; $('get').disabled = false; draw(); thumbs(); }).catch(x => { console.error(x); $('wait').textContent = T().failed; });
})();
