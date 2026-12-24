// Chrome escondido, com perfil proprio e descartavel, controlado pelo protocolo de depuracao.
import { spawn } from 'node:child_process'; import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
export async function abrir({ w = 1280, h = 900, extra = [] } = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'criador-teste-')), pr = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + dir, `--window-size=${w},${h}`, ...extra, 'about:blank'], { stdio: 'ignore' });
    const arq = join(dir, 'DevToolsActivePort'); for (let i = 0; i < 100 && !existsSync(arq); i++) await new Promise(r => setTimeout(r, 100));
    const [porta] = readFileSync(arq, 'utf8').split('\n'), alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page');
    const ws = new WebSocket(alvo.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let n = 0; const esp = new Map(), erros = [], pedidos = [];
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && esp.has(d.id)) { const [ok, no] = esp.get(d.id); esp.delete(d.id); d.error ? no(Error(d.error.message)) : ok(d.result); }
        if (d.method === 'Runtime.exceptionThrown') erros.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
        if (d.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(d.params.type)) erros.push(d.params.args.map(a => a.value || a.description).join(' '));
        if (d.method === 'Network.requestWillBeSent') pedidos.push(d.params.request.url.slice(0, 120)); };
    const cmd = (method, params = {}) => new Promise((ok, no) => { esp.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params })); });
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    const js = async e => { const r = await cmd('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    const ate = async (e, s = 40) => { for (let i = 0; i < s * 10; i++) { if (await js(e)) return true; await new Promise(r => setTimeout(r, 100)); } throw Error('tempo esgotado: ' + e); };
    const foto = async (f, cheia = false) => { const { data } = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: cheia }); (await import('node:fs')).writeFileSync(f, Buffer.from(data, 'base64')); };
    const fechar = async () => { const fim = new Promise(r => pr.on('exit', r)); try { ws.send(JSON.stringify({ id: ++n, method: 'Browser.close' })); } catch {} await Promise.race([fim, new Promise(r => setTimeout(r, 4000))]); if (pr.exitCode === null) pr.kill(); await new Promise(r => setTimeout(r, 400)); try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch {} };
    return { cmd, js, ate, foto, fechar, erros, pedidos };
}
