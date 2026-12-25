// Preme davvero i tasti che Chrome mette sopra la finestrella video (mouse finto su Xvfb)
const { apri, vero, fine } = require('./comune'); const { execFileSync } = require('child_process'); const t = ms => new Promise(r => setTimeout(r, ms));
const X = (...x) => execFileSync('python3', [__dirname + '/x11.py', ...x.map(String)], { encoding: 'utf8' }).trim();
(async () => {
  const a = await apri({ lancio: { executablePath: '/usr/bin/google-chrome', headless: false, args: ['--no-sandbox', '--window-size=500,860', '--window-position=0,0'] }, contesto: { isMobile: false, hasTouch: false, viewport: { width: 420, height: 720 }, deviceScaleFactor: 1 }, prima: async p => p.addInitScript(() => { Object.defineProperty(window, 'documentPictureInPicture', { value: undefined, configurable: true }); }) }), { page } = a;
  await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await t(200); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await t(300); await page.locator('.tasto', { hasText: 'Stacca' }).click(); await t(1500);
  const g = X('finestra').split(' ').map(Number); console.log('finestrella a', g.join(' ')); X('muovi', g[0] + g[2] / 2, g[1] + g[3] / 2); await t(700); X('foto', __dirname + '/foto/tasti_veri.png');
  const st = () => page.evaluate(() => ({ s: tempo.leggi().stato, tot: tempo.leggi().totale, f: viva.vista().serieFatte, v: finestrella._video() && finestrella._video().paused })); console.log(JSON.stringify(await st()));
  const premi = async (px, py) => { X('muovi', g[0] + g[2] / 2 + 5, g[1] + g[3] * .3); await t(350); X('clic', g[0] + g[2] * px, g[1] + g[3] * py); await t(1300); return st(); };
  let r = await premi(.09, .743); vero('⏮ premuto davvero: +30 s', r.tot === 180, r); r = await premi(.5, .417); vero('⏸ premuto davvero: recupero in pausa, video fermo', r.s === 'pausa' && r.v === true, r); X('foto', __dirname + '/foto/tasti_veri2.png');
  r = await premi(.5, .417); vero('▶ premuto davvero: riprende', r.s === 'corre' && r.v === false, r); r = await premi(.909, .743); vero('⏭ premuto davvero: serie fatta', r.f === 2 && r.s === 'corre' && r.tot === 150, r); X('foto', __dirname + '/foto/tasti_veri3.png');
  vero('nessun errore', a.errori.length === 0, a.errori); fine('tasti veri della finestrella');
  await a.chiudi();
})().catch(e => { console.error(e); process.exit(1); });
