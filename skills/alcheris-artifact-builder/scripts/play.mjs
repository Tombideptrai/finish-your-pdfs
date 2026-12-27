// Plays an activity in its own Chrome with real mouse events. Needs Node 22+. Copy the lines at the bottom into your own file and write your steps:
//   import { play } from './play.mjs';
//   const g = await play('out/one.html', { width: 360, saved: null });
//   await g.shot('shots/start.png');  await g.click('#go');  await g.drag('#line', 0, -60);  await g.until('done === true');
//   console.log(await g.report());  await g.close();
// Plain use, two screenshots and a report:  node play.mjs out/one.html shots
import { spawn, execFileSync } from 'node:child_process'; import { writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, resolve, dirname } from 'node:path'; import { pathToFileURL } from 'node:url';
const E = process.env, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const chrome = [E.CHROME, ...[E.PROGRAMFILES, E['PROGRAMFILES(X86)'], E.LOCALAPPDATA].filter(Boolean).flatMap((p) => [join(p, 'Google/Chrome/Application/chrome.exe'), join(p, 'Microsoft/Edge/Application/msedge.exe')]), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && existsSync(p));
export async function play(file, { width = 360, height = 900, saved = null, reduced = false, dark = false, room = null } = {}) {
  if (!chrome) throw Error('No Chrome found. Set CHROME to its path.');
  const home = mkdtempSync(join(tmpdir(), 'play-')), ch = spawn(chrome, ['--headless=new', '--no-first-run', '--hide-scrollbars', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), '--remote-debugging-port=0', `--user-data-dir=${home}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await new Promise((r, no) => { let s = ''; ch.stderr.on('data', (b) => { s += b; const m = s.match(/127\.0\.0\.1:(\d+)\//); if (m) r(m[1]); }); setTimeout(() => no(Error('Chrome did not start')), 15000).unref(); });
  let page; for (let i = 0; i < 40 && !page; i += 1) { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); if (!page) await sleep(100); }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; }); let id = 0; const wait = new Map(), errors = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const cmd = (method, params = {}) => new Promise((r) => { id += 1; wait.set(id, (m) => r(m.result || {})); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (code) => { const r = await cmd('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw Error('in your step: ' + r.exceptionDetails.exception?.description); return r.result?.value; };
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false });
  await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }, { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] });
  // a stand-in for the Alcheris player
  await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `window.__play={done:[],state:${JSON.stringify(saved)},height:0,tallest:0};window.AlcherisArtifact={getState:()=>__play.state,saveState(s){__play.state=JSON.parse(JSON.stringify(s));return true},complete(d){__play.done.push(d)},resize(h){__play.height=h;__play.tallest=Math.max(__play.tallest,h)}}` });
  await cmd('Page.navigate', { url: pathToFileURL(resolve(file)).href }); await sleep(1000);
  const setRoom = (px) => run(`document.documentElement.style.setProperty('--alcheris-room','${px}px');AlcherisArtifact.getRoom=()=>${px};dispatchEvent(new CustomEvent('alcheris-room-change',{detail:{height:${px}}}))`);
  if (room) { await setRoom(room); await sleep(300); }
  const middle = async (sel) => { const p = await run(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return{x,y,w:r.width,h:r.height,hit:!!t&&(e===t||e.contains(t)||t.contains(e)||e.parentElement.contains(t))}})()`); if (!p) throw Error('nothing matches ' + sel); if (!p.hit) errors.push(sel + ' is covered by something else'); if (Math.min(p.w, p.h) < 40) errors.push(`${sel} is only ${Math.round(p.w)} by ${Math.round(p.h)} px to touch`); return p; };
  const mouse = (type, x, y) => cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  return {
    run, wait: sleep, errors,
    async click(sel) { const { x, y } = await middle(sel); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); await sleep(80); },
    async drag(sel, dx, dy) { const { x, y } = await middle(sel); await mouse('mousePressed', x, y); for (let i = 1; i <= 10; i += 1) { await mouse('mouseMoved', x + (dx * i) / 10, y + (dy * i) / 10); await sleep(16); } await mouse('mouseReleased', x + dx, y + dy); await sleep(80); },
    async until(code, seconds = 20) { for (let i = 0; i < seconds * 10; i += 1) { if (await run(code)) return true; await sleep(100); } errors.push(`waited ${seconds} s in vain for: ${code}`); return false; },
    async shot(to, wide = width) { mkdirSync(dirname(resolve(to)), { recursive: true }); const h = await run('Math.max(...[...document.body.children].map((e)=>e.getBoundingClientRect().bottom),100)'); writeFileSync(to, Buffer.from((await cmd('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width: wide, height: Math.ceil(h), scale: 1 } })).data, 'base64')); },
    // for a game that fills the panel: changes the size while it runs, and looks for covered things
    async sizes({ controls = [], keep = [], labels = '', list = [[720, 640], [720, 520], [440, 640], [560, 600], [640, 560], [960, 620], [1400, 560], [390, 600], [360, 600], [330, 640]], shots = '' } = {}) {
      for (const [w, r] of list) {
        await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: r, deviceScaleFactor: 1, mobile: false }); await setRoom(r); await sleep(400);
        const bad = await run(`(()=>{const c=${JSON.stringify(controls)}.map((s)=>[s,document.querySelector(s)]).filter((x)=>x[1]?.offsetWidth),out=[];for(const e of document.querySelectorAll(${JSON.stringify(keep.join(',') || ':not(*)')})){const a=e.getBoundingClientRect();if(!a.width)continue;const n=(e.id||e.textContent.trim().slice(0,24)||e.className);for(const[s,b]of c){const q=b.getBoundingClientRect();if(a.left<q.right-1&&q.left<a.right-1&&a.top<q.bottom-1&&q.top<a.bottom-1)out.push(s+' covers '+n)}if(a.left<-1||a.right>innerWidth+1)out.push(n+' is cut off')}const k=[...document.querySelectorAll(${JSON.stringify(labels || ':not(*)')})].map((e)=>[e.textContent.trim().slice(0,24),e.getBoundingClientRect()]).filter((x)=>x[1].width);k.forEach(([n,a],i)=>k.slice(i+1).forEach(([m,b])=>{if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)out.push(n+' runs into '+m)}));const h=Math.max(...[...document.body.children].map((e)=>e.getBoundingClientRect().bottom+scrollY));if(h>${r}+1)out.push('is '+Math.round(h)+' px tall');return out})()`);
        for (const b of bad) errors.push(`at ${w} x ${r}: ${b}`);
        if (shots) await this.shot(join(shots, `size-${w}x${r}.png`), w);
      }
      await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false }); if (room) await setRoom(room);
    },
    async report() { if (!await run("!!getComputedStyle(document.documentElement).getPropertyValue('--alcheris-room')") && await run("[document.documentElement, document.body].some((e) => getComputedStyle(e).overflowY === 'hidden')")) errors.push('overflow: hidden on the page: opened by itself in a short window, the bottom cannot be reached'); return { ...(await run('({completed:__play.done.length,saved:__play.state,height:__play.height,tallest:__play.tallest,sideways:document.documentElement.scrollWidth-innerWidth})')), errors }; },
    async close() { ws.close(); try { if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(ch.pid), '/T', '/F'], { stdio: 'ignore' }); else ch.kill('SIGKILL'); } catch { /* already gone */ } await sleep(300); try { rmSync(home, { recursive: true, force: true }); } catch { /* still in use */ } },
  };
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename) && process.argv[2]) {
  for (const width of [320, 640]) { const g = await play(process.argv[2], { width }); await g.shot(join(process.argv[3] || 'shots', `${width}.png`)); console.log(width, JSON.stringify(await g.report())); await g.close(); }
}
