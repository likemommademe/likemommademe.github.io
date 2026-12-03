import { apri } from './cdp.mjs'; import fs from 'node:fs';
const [, , W = '1440', H = '900', OUT = 'clip/intro', MOB = ''] = process.argv;
const c = await apri(9348, process.cwd() + '/prof-i' + W);
const w = +W, h = +H, mob = !!MOB;
await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
if (mob) await c.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
await c.send('Page.navigate', { url: 'https://ficacci.net/anteprima-homepage' }); await c.sleep(7000);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
await c.ev(`(()=>{const v=document.querySelector('[data-intro-video]'); v.pause(); v.play=()=>Promise.resolve(); v.currentTime=0.5; return 1})()`);
await c.sleep(800);
const FPS = 30, HOLD = 1.3, ZOOM = 3.8, AFTER = 1.6, N = Math.round((HOLD + ZOOM + AFTER) * FPS);
const S = 56; let pPrev = 0; const fr = [];
const ease = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
for (let i = 0; i < N; i++) {
  const t = i / FPS;
  await c.ev(`new Promise(r=>{const v=document.querySelector('[data-intro-video]');v.addEventListener('seeked',()=>r(1),{once:true});v.currentTime=${(0.5 + t).toFixed(4)};setTimeout(()=>r(0),1500)})`);
  const k = Math.min(1, Math.max(0, (t - HOLD) / ZOOM));
  const scale = Math.exp(ease(k) * Math.log(S));          // la scritta cresce a ritmo costante (in scala logaritmica)
  const p = k >= 1 ? 1.02 : Math.sqrt((scale - 1) / 55);
  const d = (p - pPrev) * 1500; pPrev = p;
  if (d > 0) await c.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: w / 2, y: h / 2, deltaX: 0, deltaY: d });
  await c.ev(`new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))`);
  const r = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
  const f = `${OUT}/f${String(i).padStart(5, '0')}.jpg`; fs.writeFileSync(f, Buffer.from(r.data, 'base64')); fr.push({ f, t });
}
fs.writeFileSync(`${OUT}/frames.json`, JSON.stringify(fr)); console.log(OUT, fr.length); c.chiudi();
