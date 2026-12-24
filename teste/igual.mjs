// Quem nao mexe nos controles novos recebe o mesmo tema de antes: node teste/igual.mjs <pagina antiga.html> [paletas...]
import { readFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs'; import { resolve } from 'node:path'; import { abrir } from './navegador.mjs';
const R = new URL('..', import.meta.url).pathname.slice(1), paletas = process.argv.length > 3 ? process.argv.slice(3) : ['Aurora', 'Rubi', 'Lagoon', 'Forest', 'Dusk', 'Graphite'], S = R + 'teste/saida/igual/' + paletas[0] + '/', velha = resolve(process.argv[2]).replaceAll('\\', '/'); rmSync(S, { recursive: true, force: true });
const n = await abrir(), dorme = ms => new Promise(r => setTimeout(r, ms));
function abre(f) { const b = readFileSync(f), o = new Map(); let i = 0; while (b.readUInt32LE(i) === 0x04034b50) { const t = b.readUInt32LE(i + 18), k = b.readUInt16LE(i + 26), nome = b.toString('utf8', i + 30, i + 30 + k); o.set(nome, b.subarray(i + 30 + k, i + 30 + k + t)); i += 30 + k + t; } return o; }
let ruim = 0;
try {
    for (const p of paletas) {
        const z = {};
        for (const [qual, pag] of [['velha', velha], ['nova', R + 'index.html']]) {
            const d = S + qual; mkdirSync(d, { recursive: true }); await n.cmd('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: d.replaceAll('/', '\\') });
            await n.cmd('Page.navigate', { url: 'file:///' + pag }); await dorme(400); await n.ate(`document.getElementById('wait')?.hidden && !document.getElementById('get').disabled`);
            await n.js(`document.querySelector('[data-group=waves]')?.click();document.querySelector('[value=${p}]').click()`); await dorme(1200); await n.js(`(()=>{const e=document.getElementById('name');e.value='My ${p}';e.dispatchEvent(new Event('input',{bubbles:true}))})()`); await n.js(`document.getElementById('get').click()`); await n.ate(`document.getElementById('done').textContent.includes('MB')`, 60);
            const f = `${d}/My ${p}.zip`; for (let i = 0; i < 50 && !existsSync(f); i++) await dorme(100); await dorme(300); z[qual] = abre(f);
        }
        const dif = [...z.velha.keys()].filter(k => !z.nova.has(k) || !z.velha.get(k).equals(z.nova.get(k))), novo = [...z.nova.keys()].filter(k => !z.velha.has(k));
        console.log(p, z.velha.size, 'arquivos; diferentes:', dif, 'a mais:', novo); ruim += dif.length + novo.length;
    }
} finally { await n.fechar(); }
console.log(n.erros.join('\n'), ruim ? 'DIFERENTE' : 'TUDO IGUAL'); process.exitCode = ruim ? 1 : 0;
