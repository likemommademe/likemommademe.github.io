import { apri } from './cdp.mjs'; import fs from 'node:fs';
const S = 'https://likemommademe.github.io';
const P = [
  ['header', '/', ['y', 0]],
  ['home-lavori', '/', ['h2', 'Lavori selezionati', 120]],
  ['work', '/work/', ['y', 0]],
  ['menu', '/work/', ['menu']],
  ['progetto', '/progetti/ikea-voglia-di-casa/', ['y', 0]],
  ['progetto-galleria', '/progetti/situation/', ['h2', 'Il video', -80]],
  ['progetto-dq', '/progetti/etica/', ['h2', 'Quello che non si', -120]],
  ['about', '/about/', ['txt', '2020', -260]],
];
fs.mkdirSync('lmm-mob', { recursive: true });
const c = await apri(9361, process.cwd() + '/prof-lmm');
const only = process.argv.slice(2);
for (const [nome, url, az] of P) {
  if (only.length && !only.includes(nome)) continue;
  await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await c.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  await c.send('Page.navigate', { url: S + url }); await c.sleep(6000);
  const [k, a, b] = az; let y = 0;
  if (k === 'y') y = a;
  if (k === 'sel') y = await c.ev(`(()=>{const e=document.querySelector(${JSON.stringify(a)});return e?Math.round(e.getBoundingClientRect().top+scrollY+${b}):0})()`);
  if (k === 'h2') y = await c.ev(`(()=>{const e=[...document.querySelectorAll('h1,h2')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(a)}));return e?Math.round(e.getBoundingClientRect().top+scrollY+${b}):0})()`);
  if (k === 'txt') y = await c.ev(`(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){if(n.textContent.trim()===${JSON.stringify(a)}){const e=n.parentElement;if(e.offsetParent)return Math.round(e.getBoundingClientRect().top+scrollY+${b})}}return 0})()`);
  const trova = { sel: `(()=>{const e=document.querySelector(${JSON.stringify(a)});return e?Math.round(e.getBoundingClientRect().top+scrollY+${b}):0})()`,
    h2: `(()=>{const e=[...document.querySelectorAll('h1,h2')].find(e=>e.textContent.replace(/\\s+/g,' ').trim().startsWith(${JSON.stringify(a)}));return e?Math.round(e.getBoundingClientRect().top+scrollY+${b}):-1})()`,
    txt: `(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){if(n.textContent.trim()===${JSON.stringify(a)}){const e=n.parentElement,r=e.getBoundingClientRect();if(r.width&&r.height&&getComputedStyle(e).visibility!=='hidden')return Math.round(r.top+scrollY+${b})}}return -1})()` }[k];
  if (trova) { // scende a passi finché la posizione non è stabile (le immagini si caricano strada facendo)
    for (let s = 0; s < 40; s++) { const yy = await c.ev(trova); if (yy >= 0) y = yy; const cur = await c.ev('scrollY'); if (Math.abs(cur - y) < 30 && s > 3) break; await c.ev(`scrollTo(0, ${Math.min(y, 0) < 0 ? 0 : 0} + Math.min(${y}, scrollY + 700)); 1`); await c.sleep(500); }
  }
  await c.ev(`scrollTo(0,${y}); 1`);
  if (nome === 'home-lavori') { await c.ev(`(()=>{const r=document.querySelector('.piste__rail');scrollTo(0,r.getBoundingClientRect().top+scrollY-150);r.scrollLeft=r.children[1]?r.children[1].offsetLeft-31:340;return 1})()`); await c.sleep(1500); }
  if (k === 'menu') { await c.ev(`document.querySelector('[data-mob]').click(); 1`); }
  await c.sleep(4000);
  const r = await c.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`lmm-mob/${nome}.png`, Buffer.from(r.data, 'base64')); console.log('fatto', nome, y);
}
c.chiudi();
