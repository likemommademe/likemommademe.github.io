import { apri } from './cdp.mjs'; import fs from 'node:fs';
const c = await apri(9345, process.cwd() + '/prof-r');
const dir = 'clip/retail2'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
await c.send('Page.navigate', { url: 'https://ficacci.net/retail' }); await c.sleep(6000);
const fr = []; let t0 = null; const cur = []; let cx = 1100, cy = 620;
c.ascolta.push((m) => { if (m.method !== 'Page.screencastFrame') return; const ts = m.params.metadata.timestamp; if (t0 === null) t0 = ts; const f = `${dir}/f${String(fr.length).padStart(5, '0')}.jpg`; fs.writeFileSync(f, Buffer.from(m.params.data, 'base64')); fr.push({ f, t: ts - t0 }); c.send('Page.screencastFrameAck', { sessionId: m.params.sessionId }); });
const now = () => Date.now() / 1000;
const log = (click = false) => cur.push({ w: now(), x: cx, y: cy, click });
const mouse = (type, extra = {}) => c.send('Input.dispatchMouseEvent', { type, x: cx, y: cy, ...extra });
async function muovi(x, y, ms) { const sx = cx, sy = cy, n = Math.round(ms / 16); for (let i = 1; i <= n; i++) { const k = i / n, q = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; cx = sx + (x - sx) * q; cy = sy + (y - sy) * q; await mouse('mouseMoved'); log(); await c.sleep(16); } }
async function rotella(tot, ms) { const n = Math.round(ms / 16); for (let i = 0; i < n; i++) { const k = i / n; await mouse('mouseWheel', { deltaX: 0, deltaY: Math.sin(Math.PI * k) * tot * Math.PI / 2 / n }); log(); await c.sleep(16); } }
const key = async (k, code) => { await c.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code: k, windowsVirtualKeyCode: code }); await c.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: code }); };
async function clic() { log(true); await mouse('mousePressed', { button: 'left', clickCount: 1 }); await c.sleep(90); await mouse('mouseReleased', { button: 'left', clickCount: 1 }); log(true); }
await c.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 });
await c.sleep(300); log(); await c.sleep(1200);
await muovi(900, 560, 700); await c.sleep(300);
for (let i = 0; i < 3; i++) { await key('PageDown', 34); await c.sleep(1700); }
for (let i = 0; i < 2; i++) { await key('PageUp', 33); await c.sleep(1500); }
const b = await c.ev(`(()=>{const e=document.querySelector('[data-gv="grid"]');const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,scrollY]})()`);
console.log('tasto griglia', b);
if (b[1] > 40 && b[1] < 880) { await muovi(b[0], b[1], 1100); await c.sleep(350); await clic(); await c.sleep(1800); } else console.log('tasto fuori schermo');
await muovi(760, 560, 700);
await c.ev(`new Promise(r=>{const s=scrollY,e=s+900,d=2600,t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/d),q=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,s+(e-s)*q);k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})`); await c.sleep(1000);
await c.sleep(600);
await c.send('Page.stopScreencast'); await c.sleep(400);
const W0 = cur.length ? null : null;
fs.writeFileSync(`${dir}/frames.json`, JSON.stringify(fr)); fs.writeFileSync(`${dir}/cursore.json`, JSON.stringify({ t0, cur }));
console.log(fr.length, 'fotogrammi', fr.at(-1).t.toFixed(1)); c.chiudi();
