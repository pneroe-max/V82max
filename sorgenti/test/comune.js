// Apparato delle prove: serve dist/ e sito/, apre l'app come su un telefono, raccoglie gli errori
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const seed = require('./seed');
// senza scheda grafica le figure in 3D le disegna il processore: serve dirlo al browser, se no resta con le foto
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
// sito/ = immagini e icone; nel repo sono nella cartella principale
const SITO = [path.join(__dirname, '..', 'sito'), path.join(__dirname, '..', '..')].find(d => fs.existsSync(path.join(d, 'icon-192.png')));
const RADICI = [process.env.DIST || path.join(__dirname, '..', 'dist'), SITO]; fs.mkdirSync(path.join(__dirname, 'foto'), { recursive: true });
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
function servi(radici) {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
      for (const d of (s.radici || radici || RADICI)) { const f = path.join(d, p); if (fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { 'content-type': TIPI[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); return fs.createReadStream(f).pipe(r); } }
      r.writeHead(404); r.end('no');
    }).listen(0, '127.0.0.1', () => { s.url = 'http://localhost:' + s.address().port + '/'; ok(s); });
  });
}
async function apri(o = {}) {
  const srv = o.srv || await servi();
  const b = o.browser || await chromium.launch(o.lancio || { args: GL });
  const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'it-IT', timezoneId: 'Europe/Rome', serviceWorkers: o.sw ? 'allow' : 'block' }, o.contesto || {}));
  const dati = o.dati === null ? null : seed(Object.assign({ adesso: o.adesso }, { extra: o.extra }));
  await ctx.addInitScript(d => {
    if (sessionStorage.getItem('_seminato')) return; sessionStorage.setItem('_seminato', '1'); localStorage.clear();
    if (d) Object.entries(d.data).forEach(([k, v]) => localStorage.setItem(d.P + k, JSON.stringify(v)));
  }, dati);
  const page = await ctx.newPage(), errori = [];
  page.on('pageerror', e => errori.push('pagina: ' + e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errori.push('console: ' + m.text().slice(0, 300)); });
  // col tempo finto il battito deve stare nella pagina: un Worker andrebbe col tempo vero
  if (o.adesso) { await page.addInitScript(() => { window.Worker = undefined; }); await page.clock.install({ time: o.adesso }); }
  if (o.prima) await o.prima(page, ctx);
  await page.goto(srv.url + (o.coda || '')); await page.waitForSelector('.dock-nav, .tabellone', { timeout: 10000 });
  const leggi = k => page.evaluate(x => JSON.parse(localStorage.getItem('v8tracker_' + x)), k);
  return {
    srv, b, ctx, page, errori, leggi,
    foto: async (nome, intera) => { await page.waitForTimeout(60); const f = path.join(__dirname, 'foto', nome + '.png'); await page.screenshot({ path: f, fullPage: !!intera }); return f; },
    // se la barra è raccolta la riapre dall'ingranaggio, come farebbe un dito (e aspetta: due colpi di fila allo stesso posto contano per uno)
    pagina: async nome => { if (await page.locator('.dock.raccolta').count()) { await page.locator('.dock-apri').click(); await page.waitForTimeout(430); } await page.locator('.dock-nav button', { hasText: nome }).click(); await page.waitForTimeout(80); },
    chiudi: async () => { if (!o.browser) await b.close(); else await ctx.close(); if (!o.srv) srv.close(); }
  };
}
let bene = 0, male = 0;
const vero = (nome, cond, extra) => { if (cond) { bene++; if (process.env.TUTTO) console.log('  ok  ' + nome); } else { male++; console.log('  NO  ' + nome + (extra !== undefined ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const fine = nome => { console.log((male ? 'ROTTO ' : 'BENE  ') + nome + ': ' + bene + ' ok, ' + male + ' no'); process.exitCode = male ? 1 : 0; };
module.exports = { servi, apri, vero, fine, seed, SITO, GL };
