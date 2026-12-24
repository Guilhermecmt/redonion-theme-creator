// Folha com 27 resultados do "Surpreenda-me" (um de cada cena): node teste/surpresa.mjs <semente>
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'; import { abrir } from './navegador.mjs';
const R = new URL('..', import.meta.url).pathname.slice(1), S = R + 'teste/saida/surpresa/', semente = +process.argv[2] || 1; mkdirSync(S, { recursive: true });
const casos = new Function('semente', readFileSync(R + 'src/starts.js', 'utf8') + readFileSync(R + 'src/surprise.js', 'utf8') + `;let a=semente*2654435761>>>0;const rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};return Object.keys(SUITS).map(()=>{const s=surprise(rnd);return{...s.look,...s.opts,scene:s.bg,author:'',light:s.bg==='waves'?.8:1}})`)(semente);
const n = await abrir(), ruim = []; if (new Set(casos.map(c => c.scene)).size !== casos.length) ruim.push('cena repetida');
// as cores precisam girar: em 60 rodadas, cada cena mostra muitas cores principais diferentes
const cores = new Function(readFileSync(R + 'src/starts.js', 'utf8') + readFileSync(R + 'src/surprise.js', 'utf8') + `;const m={};for(let i=0;i<60*Object.keys(SUITS).length;i++){const s=surprise();(m[s.bg]??=new Set()).add(s.look.ribbons[0][5]);}return Object.entries(m).map(([k,v])=>[k,v.size])`)();
for (const [k, v] of cores) if (v < 20) ruim.push(k + ' quase nao muda de cor: ' + v);
try {
    await n.cmd('Page.navigate', { url: 'file:///' + R + 'index.html' }); await n.ate(`document.getElementById('files')`);
    await n.js(`(async()=>{const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),u=v=>typeof v==='string'?b(v):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,u(x)])),f=u(JSON.parse(document.getElementById('files').textContent));(0,eval)(document.getElementById('engine').textContent);window.E=await createEngine(f,async(n,w,d)=>{const q=new FontFace(n,d,{weight:w==='Regular'?'100 900':w});await q.load();document.fonts.add(q)});window.C=new OffscreenCanvas(6*320,5*240);window.X=C.getContext('2d');X.imageSmoothingQuality='high'})()`);
    for (const [i, p] of casos.entries()) { const c = await n.js(`(()=>{const p=${JSON.stringify(p)};Object.assign(p,E.readable(p));E.set(p);const s=new OffscreenCanvas(640,480);s.getContext('2d').putImageData(new ImageData(E.screen('home',1),640,480),0,0);X.drawImage(s,${i % 6}*320,${Math.floor(i / 6)}*240,318,238);return E.contrast()})()`); if (c < 4.45) ruim.push(p.scene + ' ilegivel ' + c); }
    writeFileSync(S + semente + '.jpg', Buffer.from(await n.js(`(async()=>{const u=new Uint8Array(await(await C.convertToBlob({type:'image/jpeg',quality:.88})).arrayBuffer());let s='';for(let i=0;i<u.length;i+=30000)s+=String.fromCharCode(...u.subarray(i,i+30000));return btoa(s)})()`), 'base64'));
} catch (x) { ruim.push(x.stack); } finally { await n.fechar(); }
console.log('semente', semente, ruim.length ? 'FALHAS: ' + ruim.join(' | ') : 'TUDO CERTO'); process.exitCode = ruim.length ? 1 : 0;
