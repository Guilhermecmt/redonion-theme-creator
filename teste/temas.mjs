// Desenha os temas prontos em folhas e mede a luz que cada um aguenta: node teste/temas.mjs <grupo> [medir]
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'; import { abrir } from './navegador.mjs';
const R = new URL('..', import.meta.url).pathname.slice(1), S = R + 'teste/saida/temas/', [grupo, medir] = process.argv.slice(2); mkdirSync(S, { recursive: true });
const { STARTS, START_GROUPS } = new Function(readFileSync(R + 'src/starts.js', 'utf8') + ';return{STARTS,START_GROUPS}')();
const casos = START_GROUPS[grupo].filter(i => STARTS[i]).map(i => { const [en, , scene, base, accent, c, light, o] = STARTS[i]; return { id: i, p: { name: en, author: '', scene, base, accent, light, glows: [], ribbons: c.map(x => [.5, .1, 1, 0, .2, x, .5]), ...o } }; });
const n = await abrir(); let ruim = 0;
try {
    await n.cmd('Page.navigate', { url: 'file:///' + R + 'index.html' }); await n.ate(`document.getElementById('wait')?.hidden`);
    await n.js(`(async()=>{const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),u=v=>typeof v==='string'?b(v):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,u(x)]));(0,eval)(document.getElementById('engine').textContent);window.E=await createEngine(u(JSON.parse(document.getElementById('files').textContent)),async()=>{});window.C=new OffscreenCanvas(3*480,${casos.length}*365);window.X=C.getContext('2d');X.font='15px sans-serif'})()`);
    for (const [i, { id, p }] of casos.entries()) {
        const r = JSON.parse(await n.js(`(()=>{const p=${JSON.stringify(p)},s=new OffscreenCanvas(640,480),k=s.getContext('2d');let t=performance.now();E.set(p);const h=E.screen('home',1),ms=Math.round(performance.now()-t);let luz=null;
            if(${!!medir}){let a=.4,b=1.1;const bom=l=>{E.set({...p,light:l});return E.contrast()>=4.7};if(bom(b))a=b;else for(let i=0;i<5;i++){const m=(a+b)/2;bom(m)?a=m:b=m}luz=Math.floor(a*50)/50;p.light=luz;E.set(p)}
            const c=E.contrast();[['home',1],['list',2],['settings',1]].forEach(([q,v],j)=>{k.putImageData(new ImageData(E.screen(q,v),640,480),0,0);X.drawImage(s,j*480+2,${i}*365+2,476,357)});return JSON.stringify({ms,luz,c:+c.toFixed(2)})})()`));
        if (r.c < 4.45) ruim++; console.log(id, JSON.stringify(r));
    }
    writeFileSync(S + grupo + '.jpg', Buffer.from(await n.js(`(async()=>{const u=new Uint8Array(await(await C.convertToBlob({type:'image/jpeg',quality:.86})).arrayBuffer());let s='';for(let i=0;i<u.length;i+=30000)s+=String.fromCharCode(...u.subarray(i,i+30000));return btoa(s)})()`), 'base64'));
} catch (x) { ruim++; console.log(x.stack); } finally { await n.fechar(); }
console.log(grupo, ruim ? 'FALHAS: ' + ruim : 'TUDO CERTO'); process.exitCode = ruim ? 1 : 0;
