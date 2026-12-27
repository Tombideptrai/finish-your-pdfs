// node render.mjs <scene.js> <outdir> [--preview] [--passes 64] [--scale 1.4] [--software] [--wait 90] [--set look=clay]
// --show pump.off,tank  with --preview: which parts to show, to check other states
// Needs Node 18+, Chrome (or Edge/Chromium; set CHROME to its path) and, once in this folder: npm install three@0.187
// Works on this computer only: it opens no outside address. Stops only the Chrome it starts.
import { createServer } from 'node:http'; import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve, dirname, basename, sep } from 'node:path'; import { fileURLToPath } from 'node:url'; import { tmpdir } from 'node:os';
const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; }, has = (n) => args.includes('--' + n);
if (args.length < 2) { console.log('node render.mjs <scene.js> <outdir> [--preview] [--passes 64] [--scale 1.4] [--software]'); process.exit(1); }
const scene = resolve(args[0]), out = resolve(args[1]); mkdirSync(out, { recursive: true });
const above = (d) => (dirname(d) === d ? [d] : [d, ...above(dirname(d))]);
const three = [here, dirname(scene), process.cwd()].flatMap(above).map((d) => join(d, 'node_modules/three')).find(existsSync); if (!three) { console.log('three is missing. In', here, 'run: npm install three@0.187'); process.exit(1); }
const L = process.env, chrome = [L.CHROME, ...[L.PROGRAMFILES, L['PROGRAMFILES(X86)'], L.LOCALAPPDATA].filter(Boolean).flatMap((p) => [join(p, 'Google/Chrome/Application/chrome.exe'), join(p, 'Microsoft/Edge/Application/msedge.exe')]), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && existsSync(p));
if (!chrome) { console.log('No Chrome found. Set CHROME to its path.'); process.exit(1); }
const page = `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><body><script>const say=(m)=>fetch('/log',{method:'POST',body:'ERR '+m});onerror=(m,s,l)=>say(m+' '+(s||'')+':'+l);onunhandledrejection=(e)=>say(e.reason?.stack||e.reason)</script><script type="module" src="/scene/${basename(scene)}"></script>`;
const ROOTS = { three, kit: here, scene: dirname(scene) };
let finish; const done = new Promise((r) => { finish = r; }); let pictures = 0;
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST') { const parts = []; req.on('data', (c) => parts.push(c)).on('end', () => { const body = Buffer.concat(parts); if (url.pathname === '/save') { writeFileSync(join(out, basename(decodeURIComponent(url.search.slice(1)))), body); pictures += 1; } else { const text = String(body); if (/^(DONE|ERR)/.test(text)) finish(text); else console.log(text); } res.end(); }); return; }
  if (url.pathname === '/') { res.setHeader('content-type', 'text/html'); return res.end(page); }
  const [, top, ...rest] = decodeURIComponent(url.pathname).split('/'); let file = ROOTS[top] && resolve(ROOTS[top], rest.join('/'));
  if (file && top === 'scene' && !existsSync(file)) file = resolve(here, rest.join('/')); // picture.js and kit.js, when the scene is in another folder
  if (!file || ![three, here, dirname(scene)].some((d) => file.startsWith(resolve(d) + sep)) || !existsSync(file)) { res.statusCode = 404; return res.end(); }
  res.setHeader('content-type', file.endsWith('.json') ? 'application/json' : /\.m?js$/.test(file) ? 'text/javascript' : 'application/octet-stream'); res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const home = mkdtempSync(join(tmpdir(), 'render-')), t0 = Date.now(), gl = has('software') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])];
const query = new URLSearchParams({ n: opt('passes', has('preview') ? 24 : 64), scale: opt('scale', has('preview') ? 0.8 : 1.4), ...(has('preview') ? { f: 'preview', show: opt('show', '') } : {}), ...Object.fromEntries(new URLSearchParams(opt('set', ''))) });
const ch = spawn(chrome, ['--headless=new', ...gl, '--no-first-run', '--disable-extensions', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), `--user-data-dir=${home}`, `http://127.0.0.1:${server.address().port}/?${query}`], { stdio: 'ignore' });
const result = await Promise.race([done, new Promise((r) => { setTimeout(() => r('ERR nothing came back in time. Try fewer --passes, a smaller --scale, a longer --wait, or --software if there is no graphics card'), 1000 * opt('wait', 90)); })]);
try { if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(ch.pid), '/T', '/F'], { stdio: 'ignore' }); else ch.kill('SIGKILL'); } catch { /* already gone */ }
server.close(); await new Promise((r) => setTimeout(r, 400)); try { rmSync(home, { recursive: true, force: true }); } catch { /* still in use */ }
console.log(result.startsWith('DONE') ? `${pictures - 1} pictures in ${((Date.now() - t0) / 1000).toFixed(0)} s, in ${out}` : result); process.exit(result.startsWith('DONE') ? 0 : 1);
