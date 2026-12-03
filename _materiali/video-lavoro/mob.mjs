import { apri } from './cdp.mjs'; import fs from 'node:fs';
const PIANI = {
  home: ['https://ficacci.net/anteprima-homepage', [['click', '[data-intro-skip]'], ['w', 2200], ['h2', 'Tre generazioni', 2000], ['w', 2000], ['h2', 'Dove finiscono', 2400], ['w', 2200], ['h2', 'Un viaggio', 1800], ['w', 2200]]],
  azienda: ['https://ficacci.net/chi-siamo', [['w', 2200], ['h2', 'Una crescita', 2600], ['w', 3800], ['h2', 'Dove finiscono', 2000], ['w', 2000], ['h2', 'viaggiano lontano', 1800], ['w', 800], ['yrel', 420, 1600], ['w', 3000]]],
  retail: ['https://ficacci.net/retail', [['w', 2000], ['y', 760, 1800], ['w', 1500], ['y', 1500, 1700], ['w', 1500], ['y', 2250, 1700], ['w', 1500]]],
  cerignola: ['https://ficacci.net/retail/olive-fresche-125g-e-250/olive-verdi-cerignola-225g', [['w', 2200], ['h2', 'Bella di Cerignola', 2000], ['w', 2000], ['h2', 'Tre buoni', 1800], ['w', 2000]]],
  ricette: ['https://ficacci.net/ricette', [['w', 2200], ['y', 900, 2200], ['w', 1600], ['y', 1900, 2200], ['w', 1600]]],
  zuppetta: ['https://ficacci.net/ricette/zuppetta-di-mare-con-zucca-cozze-e-olive', [['w', 2200], ['y', 700, 2000], ['w', 1800], ['y', 1500, 2000], ['w', 1800]]],
  concorso: ['https://ficacci.net/concorso', [['w', 2200], ['h2', 'Cosa ha vinto', 2000], ['w', 2200], ['h2', 'Partecipare', 2000], ['w', 2200]]],
};
const solo = process.argv.slice(2); const c = await apri(9349, process.cwd() + '/prof-m');
await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await c.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
const scrollY = (y, d) => c.ev(`new Promise(r=>{document.documentElement.style.scrollSnapType='none';const s=scrollY,e=${y},d=${d},t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/d),q=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,s+(e-s)*q);k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})`);
for (const [nome, [url, azioni]] of Object.entries(PIANI)) {
  if (solo.length && !solo.includes(nome)) continue;
  const dir = `mclip/${nome}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await c.send('Page.navigate', { url }); await c.sleep(6500);
  await c.ev(`document.documentElement.style.scrollBehavior='auto'; 1`);
  const fr = []; let t0 = null;
  const on = (m) => { if (m.method !== 'Page.screencastFrame') return; const ts = m.params.metadata.timestamp; if (t0 === null) t0 = ts; const f = `${dir}/f${String(fr.length).padStart(5, '0')}.jpg`; fs.writeFileSync(f, Buffer.from(m.params.data, 'base64')); fr.push({ f, t: ts - t0 }); c.send('Page.screencastFrameAck', { sessionId: m.params.sessionId }); };
  c.ascolta.push(on);
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 780, maxHeight: 1688, everyNthFrame: 1 });
  for (const [k, a, b] of azioni) {
    if (k === 'w') await c.sleep(a);
    if (k === 'y') await scrollY(a, b);
    if (k === 'yrel') await scrollY(await c.ev('scrollY') + a, b);
    if (k === 'click') await c.ev(`(()=>{const e=document.querySelector('${a}'); if(e) e.click(); return 1})()`);
    if (k === 'h2') { const y = await c.ev(`(()=>{const e=[...document.querySelectorAll('h1,h2')].find(e=>e.textContent.replace(/\\s+/g,' ').includes(${JSON.stringify(a)}));return e?Math.round(e.getBoundingClientRect().top+scrollY-90):null})()`); if (y != null) await scrollY(y, b); else console.log('non trovato', a); }
  }
  await c.send('Page.stopScreencast'); await c.sleep(400); c.ascolta.splice(c.ascolta.indexOf(on), 1);
  fs.writeFileSync(`${dir}/frames.json`, JSON.stringify(fr)); console.log(nome, fr.length, fr.at(-1).t.toFixed(1) + 's');
}
c.chiudi();
