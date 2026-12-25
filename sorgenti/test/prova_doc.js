// Finestrella del computer (Document PiP) in Chrome vero: una finestra coi suoi tasti
const { apri, vero, fine } = require('./comune'); const t = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const a = await apri({ lancio: { executablePath: '/usr/bin/google-chrome', headless: false, args: ['--no-sandbox', '--window-size=900,900'] }, contesto: { isMobile: false, hasTouch: false, viewport: { width: 420, height: 760 }, deviceScaleFactor: 1 } }), { page, ctx } = a;
  await page.locator('.giorno', { hasText: 'LOWER B' }).click(); await t(200); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await t(300);
  const attesa = ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null); await page.locator('.tasto', { hasText: 'Stacca' }).click(); const f = await attesa; await t(700);
  const s = await page.evaluate(() => ({ modo: finestrella.modo(), errore: finestrella.errore(), c: !!documentPictureInPicture.window })); vero('si apre la finestra vera', s.modo === 'documento' && s.c, s);
  const dentro = (fn, x) => page.evaluate(([g, y]) => { const d = documentPictureInPicture.window.document; return new Function('d', 'x', 'return (' + g + ')(d, x)')(d, y); }, [String(fn), x]);
  vero('mostra il recupero e l\'esercizio', /\d:\d\d/.test(await dentro(d => d.body.textContent)) && /back-off/.test(await dentro(d => d.body.textContent)), await dentro(d => d.body.textContent)); vero('col tema dell\'app', (await dentro(d => getComputedStyle(d.body).backgroundColor)) === 'rgb(25, 23, 19)');
  const premi = n => dentro((d, x) => { const b = Array.from(d.querySelectorAll('button')).find(z => (z.getAttribute('aria-label') || z.textContent).includes(x)); b.click(); return true; }, n); const st = () => page.evaluate(() => ({ t: tempo.leggi(), f: viva.vista().serieFatte }));
  let p = await st(); await premi('Aggiungi 30'); await t(150); let q = await st(); vero('+30 s', q.t.totale === p.t.totale + 30); await premi('Pausa'); await t(150); vero('pausa', (await st()).t.stato === 'pausa'); await premi('Riprendi'); await t(1600); await premi('fatta'); await t(250); q = await st(); vero('serie fatta', q.f === 2 && q.t.stato === 'corre', q);
  if (f) await f.screenshot({ path: __dirname + '/foto/doc_pip.png' }).catch(e => console.log('foto: ' + e.message.slice(0, 80)));
  vero('nella pagina il tasto diventa Rientra', await page.locator('.tasto', { hasText: 'Rientra' }).count() === 1); await page.locator('.tasto', { hasText: 'Rientra' }).click(); await t(400); vero('si chiude', await page.evaluate(() => finestrella.modo() === null && !documentPictureInPicture.window));
  // la seduta finisce con la finestra aperta: si chiude da sola
  await page.locator('.tasto', { hasText: 'Stacca' }).click(); await t(700); await page.evaluate(() => viva.completa(true)); await t(400); vero('a seduta chiusa si chiude da sola', await page.evaluate(() => finestrella.modo() === null));
  vero('nessun errore', a.errori.length === 0, a.errori); await a.chiudi(); fine('finestrella computer');
})().catch(e => { console.error(e); process.exit(1); });
