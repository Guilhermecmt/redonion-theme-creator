// Desenha a miniatura de cada tema pronto e junta em assets/starts.webp. Rode quando mudar src/starts.js ou uma cena: node teste/miniaturas.mjs
import { writeFileSync, readFileSync } from 'node:fs'; import { abrir } from './navegador.mjs';
const R = new URL('..', import.meta.url).pathname.slice(1), n = await abrir();
const temas = new Function(readFileSync(R + 'src/starts.js', 'utf8') + ';return ALL_STARTS.map(i=>{const s=startLook(i);return{...s.look,...s.opts,scene:s.bg,author:""}})')();
try {
    await n.cmd('Page.navigate', { url: 'file:///' + R + 'index.html' }); await n.ate(`document.getElementById('files')`);
    await n.js(`(async()=>{const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),u=v=>typeof v==='string'?b(v):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,u(x)])),f=u(JSON.parse(document.getElementById('files').textContent));(0,eval)(document.getElementById('engine').textContent);window.E=await createEngine(f,async(n,w,d)=>{const q=new FontFace(n,d,{weight:w==='Regular'?'100 900':w});await q.load();document.fonts.add(q)});window.C=new OffscreenCanvas(8*240,5*180);window.X=C.getContext('2d');X.imageSmoothingQuality='high'})()`);
    for (const [i, p] of temas.entries()) await n.js(`(()=>{E.set(${JSON.stringify(p)});const s=new OffscreenCanvas(640,480);s.getContext('2d').putImageData(new ImageData(E.screen('home',1),640,480),0,0);X.drawImage(s,${i % 8}*240,${Math.floor(i / 8)}*180,240,180)})()`);
    const d = Buffer.from(await n.js(`(async()=>{const u=new Uint8Array(await(await C.convertToBlob({type:'image/webp',quality:.8})).arrayBuffer());let s='';for(let i=0;i<u.length;i+=30000)s+=String.fromCharCode(...u.subarray(i,i+30000));return btoa(s)})()`), 'base64'); writeFileSync(R + 'assets/starts.webp', d); console.log(temas.length, 'temas', Math.round(d.length / 1024), 'KB');
} finally { await n.fechar(); }
