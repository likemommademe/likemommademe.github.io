import { apri } from './cdp.mjs'; import fs from 'node:fs';
const P = [
  ['azienda-fatturato', 'https://ficacci.net/chi-siamo', ['y', 4346 - 60], ['h2', 'Una crescita']],
  ['azienda-mappa', 'https://ficacci.net/chi-siamo', ['y', 5871 + 160], ['h2', 'viaggiano lontano', -40]],
  ['retail', 'https://ficacci.net/retail', ['grid', 794], ['y', 760]],
  ['fresche', 'https://ficacci.net/retail/olive-fresche-125g-e-250', ['y', 786 - 80], ['h2', 'Trenta modi']],
  ['cerignola', 'https://ficacci.net/retail/olive-fresche-125g-e-250/olive-verdi-cerignola-225g', ['y', 0], ['y', 0]],
  ['ricette', 'https://ficacci.net/ricette', ['y', 0], ['y', 0]],
  ['zuppetta', 'https://ficacci.net/ricette/zuppetta-di-mare-con-zucca-cozze-e-olive', ['y', 0], ['y', 0]],
  ['concorso', 'https://ficacci.net/concorso', ['y', 0], ['y', 0]],
];
fs.mkdirSync('statiche', { recursive: true });
const c = await apri(9352, process.cwd() + '/prof-st3');
async function vai(url, mob) {
  await c.send('Emulation.setDeviceMetricsOverride', mob ? { width: 390, height: 844, deviceScaleFactor: 3, mobile: true } : { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  if (mob) await c.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  await c.send('Page.navigate', { url }); await c.sleep(6000);
  await c.ev(`document.documentElement.style.scrollBehavior='auto'; 1`);
}
async function porta(az) {
  const [k, a, b] = az;
  // scende piano piano fino al punto, così le animazioni partono come per un visitatore
  let y = 0;
  if (k === 'y' || k === 'grid') y = a;
  if (k === 'h2') y = await c.ev(`(()=>{const e=[...document.querySelectorAll('h1,h2')].find(e=>e.textContent.replace(/\\s+/g,' ').includes(${JSON.stringify(a)}));return e?Math.round(e.getBoundingClientRect().top+scrollY-90+${b || 0}):0})()`);
  await c.ev(`new Promise(r=>{document.documentElement.style.scrollSnapType='none';const s=scrollY,e=${y},d=1800,t0=performance.now();const f=n=>{const k=Math.min(1,(n-t0)/d);scrollTo(0,s+(e-s)*k);k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})`);
  if (k === 'grid') { await c.ev(`document.querySelector('[data-gv="grid"]').click(); 1`); await c.sleep(800); await c.ev(`scrollTo(0,${a}); 1`); }
  await c.sleep(4500);
}
for (const [nome, url, d, m] of P) {
  for (const [mob, az] of (process.argv[2] === 'mob' ? [[true, m]] : [[false, d]])) {
    if (process.argv[3] && !process.argv.slice(3).includes(nome)) continue;
    await vai(url, mob); await porta(az);
    const r = await c.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`statiche/${nome}-${mob ? 'mob' : 'desk'}.png`, Buffer.from(r.data, 'base64'));
  }
  console.log('fatto', nome);
}
if (process.argv[2] === 'mob') { c.chiudi(); process.exit(0); }
// la home intera, dopo l'intro
await vai('https://ficacci.net/anteprima-homepage', false);
await c.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
for (let i = 0; i < 60; i++) { await c.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 720, y: 450, deltaX: 0, deltaY: 40 }); await c.sleep(16); } await c.sleep(3000);
const H = await c.ev('document.documentElement.scrollHeight');
for (let y = 0; y < H; y += 400) { await c.ev(`scrollTo(0,${y}); 1`); await c.sleep(250); }
await c.sleep(1500); await c.ev('scrollTo(0,0); 1'); await c.sleep(1500);
const H2 = await c.ev('document.documentElement.scrollHeight');
const r = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1440, height: H2, scale: 1 } });
fs.writeFileSync('statiche/home-intera.png', Buffer.from(r.data, 'base64')); console.log('home', H2);
c.chiudi();
