import { apri } from './cdp.mjs'; import fs from 'node:fs';
const PIANI = {
  home: ['https://ficacci.net/anteprima-homepage', [['w', 1800], ['intro', 3200], ['w', 2600], ['s', 1005 - 40, 1800], ['w', 1800], ['s', 2621 - 40, 2200], ['w', 1500], ['s', 3851 - 40, 2200], ['w', 1500], ['s', 6682 - 40, 2600], ['w', 2200], ['s', 7378 - 40, 1600], ['w', 2200], ['s', 8202 - 40, 1800], ['w', 1500]]],
  azienda: ['https://ficacci.net/chi-siamo', [['w', 2500], ['s', 4346 - 60, 3200], ['w', 4500], ['s', 5287 - 60, 1800], ['w', 2500], ['s', 5871 + 160, 2000], ['w', 4500]]],
  retail: ['https://ficacci.net/retail', [['w', 2000], ['s', 1109 - 120, 2000], ['w', 1200], ['s', 3389 - 120, 5500], ['w', 1200]]],
  fresche: ['https://ficacci.net/retail/olive-fresche-125g-e-250', [['w', 2000], ['s', 786 - 80, 2000], ['w', 2500], ['s', 1982 - 80, 2200], ['w', 2500]]],
  cerignola: ['https://ficacci.net/retail/olive-fresche-125g-e-250/olive-verdi-cerignola-225g', [['w', 2200], ['s', 1504 - 80, 2000], ['w', 1800], ['s', 2077 - 80, 1600], ['w', 1800], ['s', 3896 - 80, 2200], ['w', 1800]]],
  ricette: ['https://ficacci.net/ricette', [['w', 2000], ['s', 1569 - 220, 2200], ['w', 1500], ['s', 3200, 4000], ['w', 1200]]],
  zuppetta: ['https://ficacci.net/ricette/zuppetta-di-mare-con-zucca-cozze-e-olive', [['w', 2200], ['s', 900, 2000], ['w', 1800], ['s', 1800, 2000], ['w', 1800], ['s', 2765 - 80, 2000], ['w', 1800]]],
  concorso: ['https://ficacci.net/concorso', [['w', 2200], ['s', 1010 - 80, 2000], ['w', 2200], ['s', 1846 - 80, 2000], ['w', 2200], ['s', 2780 - 80, 2000], ['w', 1800]]],
};
const solo = process.argv.slice(2); const c = await apri(9341, process.cwd() + '/prof');
for (const [nome, [url, azioni]] of Object.entries(PIANI)) {
  if (solo.length && !solo.includes(nome)) continue;
  const dir = `clip/${nome}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await c.send('Page.navigate', { url }); await c.sleep(6000);
  await c.ev(`document.documentElement.style.scrollBehavior='auto'; document.body.style.scrollBehavior='auto'; 1`);
  const fr = []; let t0 = null;
  const on = (m) => { if (m.method !== 'Page.screencastFrame') return; const ts = m.params.metadata.timestamp; if (t0 === null) t0 = ts; const f = `${dir}/f${String(fr.length).padStart(5, '0')}.jpg`; fs.writeFileSync(f, Buffer.from(m.params.data, 'base64')); fr.push({ f, t: ts - t0 }); c.send('Page.screencastFrameAck', { sessionId: m.params.sessionId }); };
  c.ascolta.push(on);
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 });
  for (const [k, a, b] of azioni) {
    if (k === 'w') await c.sleep(a);
    if (k === 's') await c.ev(`new Promise(r=>{const s=scrollY,e=${a},d=${b},t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/d),q=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,s+(e-s)*q);k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})`);
    if (k === 'intro') { const n = Math.round(a / 16); for (let i = 0; i < n; i++) { const k2 = i / n, v = Math.sin(Math.PI * k2) * 1500 * Math.PI / 2 / n; await c.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 720, y: 450, deltaX: 0, deltaY: v }); await c.sleep(16); } }
  }
  await c.send('Page.stopScreencast'); await c.sleep(400); c.ascolta.splice(c.ascolta.indexOf(on), 1);
  fs.writeFileSync(`${dir}/frames.json`, JSON.stringify(fr));
  const dts = fr.slice(1).map((f, i) => f.t - fr[i].t); console.log(nome, fr.length, 'fotogrammi', fr.at(-1).t.toFixed(1) + 's', 'buco massimo', Math.max(...dts).toFixed(2));
}
c.chiudi();
