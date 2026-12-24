// Quanto brilho cada paleta pronta aguenta com texto branco legivel: node teste/luz.mjs
import { abrir } from './navegador.mjs'; const R = new URL('..', import.meta.url).pathname.slice(1), n = await abrir();
try { await n.cmd('Page.navigate', { url: 'file:///' + R + 'redonion-theme-creator.html' }); await n.ate(`document.getElementById('wait')?.hidden`);
    for (const p of ['Aurora', 'Rubi', 'Lagoon', 'Forest', 'Dusk', 'Graphite']) { await n.js(`document.querySelector('[value=${p}]').click()`); await new Promise(r => setTimeout(r, 900)); const warn = await n.js(`!document.getElementById('warn').hidden`); if (warn) { await n.js(`document.getElementById('darken').click()`); await new Promise(r => setTimeout(r, 1200)); } console.log(p, warn ? 'claro demais, serve ate ' + await n.js(`document.getElementById('light').value`) : 'legivel'); }
} finally { await n.fechar(); }
