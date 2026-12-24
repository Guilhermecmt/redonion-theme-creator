// Gera Aurora e Rubi no Chrome e compara com o tema oficial: node teste/motor.mjs <pasta com os temas Liquid Glass Aurora e Liquid Glass Rubi>
import { spawn, spawnSync } from 'node:child_process'; import { rmSync, existsSync, readFileSync } from 'node:fs'; import { abrir } from './navegador.mjs';
const TEMAS = process.argv[2]; if (!TEMAS) throw Error('falta a pasta dos temas');
process.chdir(new URL('..', import.meta.url).pathname.slice(1)); rmSync('teste/saida', { recursive: true, force: true });
const srv = spawn('python', ['-I', 'teste/servidor.py', '8791'], { stdio: 'inherit' }); await new Promise(r => setTimeout(r, 900)); const n = await abrir();
try { await n.cmd('Page.navigate', { url: 'http://127.0.0.1:8791/teste/motor.html' }); for (let i = 0; i < 500 && !existsSync('teste/saida/log.txt'); i++) await new Promise(r => setTimeout(r, 100)); console.log(readFileSync('teste/saida/log.txt', 'utf8'), n.erros.join('\n')); }
finally { await n.fechar(); srv.kill(); }
for (const [k, t] of [['aurora', 'Aurora'], ['rubi', 'Rubi']]) console.log(k + '\n' + spawnSync('python', ['-I', 'teste/comparar.py', `teste/saida/${k}.zip`, TEMAS + '/Liquid Glass ' + t], { encoding: 'utf8' }).stdout);
