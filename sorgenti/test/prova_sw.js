// Service worker: passaggio dalle due versioni prima coi dati, avvio senza rete, avviso di fine recupero e i suoi tasti
// test/vecchia/ = index.html, sw.js e manifest.json della versione prima; test/vecchia26/ = quelli della v26 (da git o da backup/)
const path = require('path'), { apri, servi, vero, fine, SITO } = require('./comune');
const DIST = path.join(__dirname, '..', 'dist'), ORA = (require('fs').readFileSync(path.join(DIST, 'index.html'), 'utf8').match(/const APP_VERSION = '([^']+)'/) || [])[1]; const t = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let srv, a, page; const ver = () => page.evaluate(() => APP_VERSION);
  // ---- dalla v26 e dalla v27 alla nuova ----
  for (const [cartella, prima_] of [[path.join(__dirname, 'vecchia26'), 'v26.0'], [path.join(__dirname, 'vecchia'), 'v27.0']]) {
  if (a) { await a.b.close(); srv.close(); }
  srv = await servi(); srv.radici = [cartella, SITO];
  a = await apri({ srv, sw: true, extra: { activeTimer: null } }), page = a.page;
  vero('parte la ' + prima_, await ver() === prima_, await ver()); await t(1500);
  // una seduta iniziata con la versione prima
  await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await t(200); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await t(600); const prima = await a.leggi('sched_massa_m1'); vero('serie segnata con la ' + prima_, prima[5].mf_ven.esercizi[0].sets_done[0] === true);
  srv.radici = [DIST, SITO]; await page.reload(); await page.waitForSelector('.dock'); await page.locator('.striscia .b').waitFor({ timeout: 12000 }).catch(() => {}); vero('avviso "Nuova versione pronta"', await page.locator('.striscia .b').count() === 1);
  await page.locator('.striscia .b').click(); await t(1500); await page.waitForSelector('.dock-nav'); vero('dopo il tocco è la ' + ORA, await ver() === ORA, await ver()); await t(500);
  const dopo = await a.leggi('sched_massa_m1'); const senzaEx = x => JSON.stringify(x, (k, v) => k === 'ex' ? undefined : v), record = Object.values(dopo).flatMap(w => Object.values(w)).flatMap(d => Object.values(d.esercizi || {})); vero('i dati sono gli stessi', senzaEx(dopo) === senzaEx(prima)); vero('e ogni serie dice con quale esercizio', record.length > 100 && record.every(x => !!x.ex), record.filter(x => !x.ex).length + ' senza su ' + record.length); vero('la seduta della ' + prima_ + ' si riprende da dov\'era', /Riprendi PULL/.test(await page.locator('.dock-azioni .b-pieno').textContent()), await page.locator('.dock-azioni .b-pieno').textContent());
  await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await t(200); vero('con la serie già fatta', await page.locator('.serie.fatta').count() === 1 && /Serie 2/.test(await page.locator('.dock-azioni .b-pieno').textContent())); vero('niente avviso di versione a vuoto', await page.locator('.striscia').count() === 0);
  }
  // ---- senza rete ----
  await t(800); await a.ctx.setOffline(true); await page.reload(); await page.waitForSelector('.dock-nav', { timeout: 8000 }); vero('si apre senza rete', await ver() === ORA); await a.ctx.setOffline(false); vero('nessun errore', a.errori.filter(x => !/ERR_INTERNET|Failed to fetch|net::/.test(x)).length === 0, a.errori); await a.chiudi();

  // ---- avviso di fine recupero ----
  a = await apri({ srv, sw: true, extra: { avviso_recupero: true, soundEnabled: true }, lancio: { executablePath: '/usr/bin/google-chrome', headless: false, args: ['--no-sandbox'] }, contesto: { permissions: ['notifications'] }, prima: async p => p.addInitScript(() => { window._dietro = false; Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get() { return window._dietro ? 'hidden' : 'visible'; } }); Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get() { return window._dietro; } }); window._suoni = 0; const A = window.AudioContext; window.AudioContext = class extends A { constructor(...x) { super(...x); window._suoni++; } }; }) }); page = a.page; await t(1500);
  const avv = () => page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return (await r.getNotifications()).map(n => ({ titolo: n.title, testo: n.body, tasti: n.actions.map(x => x.action), tag: n.tag })); });
  vero('permesso dato', await page.evaluate(() => avvisi.acceso()), await page.evaluate(() => [Notification.permission, avvisi.acceso()])); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await t(200); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await t(300);
  await page.evaluate(() => tempo.avvia(1)); await t(1500); vero('app davanti: suona, niente avviso', (await avv()).length === 0 && await page.evaluate(() => window._suoni) === 1, [await avv(), await page.evaluate(() => window._suoni)]);
  await page.evaluate(() => { window._dietro = true; document.dispatchEvent(new Event('visibilitychange')); tempo.avvia(1); }); await t(1700); let n = await avv(); vero('app dietro: avviso con la serie e i due tasti', n.length === 1 && n[0].titolo === 'Recupero finito' && /Serie 2 di 4 · Trazioni/.test(n[0].testo) && n[0].tasti.join() === 'fatta,piu30', n); vero('app dietro: non suona', await page.evaluate(() => window._suoni) === 1);
  // tasti dell'avviso, premuti nel service worker
  const sw = a.ctx.serviceWorkers()[0]; const premi = az => sw.evaluate(async x => { const n = (await self.registration.getNotifications())[0]; self.dispatchEvent(new NotificationEvent('notificationclick', { notification: n, action: x })); }, az);
  await t(1500); await premi('fatta'); await t(700); let r = await page.evaluate(() => ({ fatte: viva.vista().serieFatte, t: tempo.leggi().stato })); vero('"Serie fatta" dall\'avviso segna e fa ripartire', r.fatte === 2 && r.t === 'corre', r); vero('l\'avviso sparisce', (await avv()).length === 0, await avv());
  await page.evaluate(() => tempo.avvia(1)); await t(1700); await premi('piu30'); await t(500); r = await page.evaluate(() => tempo.leggi()); vero('"+30 s" dall\'avviso', r.stato === 'corre' && r.secondi >= 29 && r.secondi <= 30, r); vero('e non segna serie', await page.evaluate(() => viva.vista().serieFatte) === 2);
  await page.evaluate(() => tempo.avvia(1)); await t(1700); await page.evaluate(() => { window._dietro = false; document.dispatchEvent(new Event('visibilitychange')); }); await t(300); vero('tornando sull\'app l\'avviso si toglie', (await avv()).length === 0);
  // avviso con l'app chiusa: l'azione arriva nell'indirizzo, una volta sola e solo se è fresca
  await page.goto(srv.url + '?azione=fatta&quando=' + Date.now()); await page.waitForSelector('.dock-nav'); await t(500); r = await page.evaluate(() => ({ f: viva.vista().serieFatte, u: location.search })); vero('app chiusa: apre e segna', r.f === 3 && r.u === '', r); await page.reload(); await page.waitForSelector('.dock-nav'); await t(400); vero('ricaricando non segna di nuovo', await page.evaluate(() => viva.vista().serieFatte) === 3);
  await page.goto(srv.url + '?azione=fatta&quando=' + (Date.now() - 3600000)); await page.waitForSelector('.dock-nav'); await t(400); vero('un\'azione vecchia di un\'ora non vale', await page.evaluate(() => viva.vista().serieFatte) === 3);
  // avviso rimasto nel telefono, app riaperta dall'icona
  await page.evaluate(() => { window._dietro = true; tempo.avvia(1); }); await t(1700); n = await avv(); await page.reload(); await page.waitForSelector('.dock-nav'); await t(900); vero('riaperta dall\'icona: l\'avviso rimasto si toglie', n.length === 1 && (await avv()).length === 0, [n, await avv()]);
  // app addormentata dal telefono mentre era dietro: l'avviso arriva tardi ma dice da quanto; dopo cinque minuti non serve più
  await page.evaluate(() => { window._dietro = true; tempo.avvia(1, '', Date.now() - 80000); }); await t(700); n = await avv(); vero('avviso in ritardo: dice da quanto è finito', n.length === 1 && /^Recupero finito da 1:(19|2\d)$/.test(n[0].titolo), n);
  await page.evaluate(() => { tempo.ferma(); return avvisi.togli(); }); await t(300); await page.evaluate(() => tempo.avvia(1, '', Date.now() - 400000)); await t(700); vero('dopo cinque minuti non avvisa più', (await avv()).length === 0, await avv()); await page.evaluate(() => { window._dietro = false; const s = window._suoni; tempo.avvia(1, '', Date.now() - 20000); return s; }); await t(500); vero('davanti, in ritardo, non suona', await page.evaluate(() => window._suoni) === 0, await page.evaluate(() => window._suoni));
  // spento o negato: mai avvisi
  await page.evaluate(() => { avvisi.spegni(); window._dietro = true; tempo.avvia(1); }); await t(1600); vero('spento: niente avviso', (await avv()).length === 0); vero('nessun errore', a.errori.length === 0, a.errori); await a.chiudi(); srv.close();
  fine('service worker e avvisi');
})().catch(e => { console.error(e); process.exit(1); });
