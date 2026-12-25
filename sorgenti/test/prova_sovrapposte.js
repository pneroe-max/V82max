// Scritte una sopra l'altra: ogni esercizio della settimana, in ogni stato dello schermo, su telefoni e misure di testo diversi
const { apri, vero, fine } = require('./comune'); const J = x => JSON.stringify(x);
const SOPRA = () => {
  const male = [];
  const vede = e => { while (e && e.nodeType === 1) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || parseFloat(s.opacity) < .15) return false; e = e.parentElement; } return true; }; // la riga stretta, da aperto, non si vede
  document.querySelectorAll('.schermo, .quadro, .tabellone, .viva-pillola, .tasti, .tr, .riga, .serie-fila').forEach(c => {
    if (c.closest('.nascosto')) return; const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), voci = [];
    while (w.nextNode()) {
      const t = w.currentNode, e = t.parentElement; if (!t.textContent.trim() || e.closest('.nascosto,.fin-nascosta,script,style') || !vede(e)) continue;
      const r = document.createRange(); r.selectNodeContents(t);
      Array.from(r.getClientRects()).forEach(b => {
        let q = { l: b.left, t: b.top, r: b.right, b: b.bottom }, p = e; while (p && p !== document.body) { const s = getComputedStyle(p); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') { const k = p.getBoundingClientRect(); q = { l: Math.max(q.l, k.left), t: Math.max(q.t, k.top), r: Math.min(q.r, k.right), b: Math.min(q.b, k.bottom) }; } p = p.parentElement; }
        // l'altezza vera delle lettere è meno della riga: tolgo un quinto sopra e uno sotto
        const h = q.b - q.t; if (q.r - q.l > 1 && h > 1) voci.push({ l: q.l, r: q.r, t: q.t + h * .2, b: q.b - h * .2, x: t.textContent.trim().slice(0, 26), n: t, e });
      });
    }
    for (let i = 0; i < voci.length; i++) for (let j = i + 1; j < voci.length; j++) { const a = voci[i], b = voci[j]; if (a.n === b.n || a.e.closest('b') && a.e.closest('b') === b.e.closest('b')) continue; /* cifre dello stesso numero: virgola e due punti sono stretti apposta */ const dx = Math.min(a.r, b.r) - Math.max(a.l, b.l), dy = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (dx > 1.5 && dy > 1.5) male.push(a.x + ' × ' + b.x + ' (' + Math.round(dx) + 'px)'); }
  });
  return Array.from(new Set(male));
};
(async () => {
  let viste = 0;
  for (const [larg, scala] of [[412, ''], [390, ''], [360, ''], [320, ''], [412, 'grande'], [412, 'grandissima'], [360, 'grande'], [360, 'grandissima']]) {
    const a = await apri({ extra: { scala }, contesto: { viewport: { width: larg, height: 780 }, deviceScaleFactor: 1 } }), { page } = a, t = ms => page.waitForTimeout(ms || 40), dove = larg + (scala ? ' ' + scala : ''), trovate = {}; let n = 0;
    const guarda = async nome => { n++; (await page.evaluate(SOPRA)).forEach(x => { (trovate[x] = trovate[x] || []).push(nome); }); };
    for (const g of ['mf_lun', 'mf_mar', 'mf_gio', 'mf_ven', 'mf_sab']) {
      // seduta della settimana 6, apposta: si guarda, si segna, si aspetta
      await page.evaluate(g => { const L = JSON.parse(JSON.stringify(logDi('sched_massa_m1'))); if (L[6]) delete L[6]; storage.set('sched_massa_m1', L); viva.dimentica(); tempo.ferma(); }, g);
      await a.pagina('Allenamento'); await page.locator('.mp-c').nth(5 * 5 + ['mf_lun', 'mf_mar', 'mf_gio', 'mf_ven', 'mf_sab'].indexOf(g)).click(); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await page.waitForSelector('.seduta'); await t(120);
      const blocchi = await page.evaluate(() => { viva.tieni(true); return viva.vista().blocchi.length; });
      for (let i = 0; i < blocchi; i++) {
        await page.evaluate(i => { tempo.ferma(); viva.vai(i, true); }, i); await t(); await guarda(g + i + ' fermo');
        for (const s of [150, 605, 8]) { await page.evaluate(s => tempo.avvia(s), s); await t(); await guarda(g + i + ' ' + s); }
        await page.evaluate(() => { tempo.avvia(200); tempo.pausa(); }); await t(); await guarda(g + i + ' pausa');
        // blocco finito, col prossimo ancora da fare
        await page.evaluate(i => { const L = JSON.parse(JSON.stringify(logDi('sched_massa_m1'))), v = viva.vista(), es = ((L[6] = L[6] || {}).mf_x, L[6][v.giorno.id] = L[6][v.giorno.id] || { esercizi: {}, completato: false }).esercizi; v.blocchi[i].es.forEach(e => { es[e.i] = { kg: e.kg == null ? '' : String(e.kg), reps: e.serie.map(x => String(x.max || 8)), sets_done: e.serie.map(() => true), rir: '', ex: idEsercizio(e.ex) }; }); storage.set('sched_massa_m1', L); tempo.ferma(); viva.vai(i, true); }, i); await t(); await guarda(g + i + ' fatto'); await page.evaluate(() => tempo.avvia(150)); await t(); await guarda(g + i + ' fatto e recupero');
      }
      await page.evaluate(() => tempo.ferma()); await page.locator('.tasto', { hasText: 'Esci' }).click(); await t(80);
    }
    // superset di tre esercizi coi chili: tre carichi e tre ripetizioni in una riga sola
    await page.evaluate(() => { const L = JSON.parse(JSON.stringify(logDi('sched_massa_m1'))); delete L[6]; storage.set('sched_massa_m1', L); viva.dimentica(); const d = JSON.parse(JSON.stringify(storage.get('custom_schedules')[0])), g = d.days.find(x => x.id === 'mf_mar').exercises; [0, 1, 2].forEach(i => { g[i] = Object.assign({}, typeof g[i] === 'string' ? { ref: g[i] } : g[i], { sup: 'Z', sets: 4 }); }); d.id = 'tre'; d.storageKey = 'sched_tre'; salvaSchede([d]); storage.set('scheda_attiva', 'tre'); viva.apri('tre', 'mf_mar', 6); viva.tieni(true); ['102.5', '82.5', '72.5'].forEach((k, i) => viva.scriviKg(i, k)); flushSaves(); viva.lascia(); });
    await a.pagina('Corpo'); await a.pagina('Allenamento'); await page.locator('.mp-c').nth(5 * 5 + 1).click(); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await page.waitForSelector('.seduta'); await t(150); await page.evaluate(() => { viva.tieni(true); });
    for (const [nome, f] of [['fermo', () => tempo.ferma()], ['recupero', () => tempo.avvia(150)], ['pausa', () => tempo.pausa()], ['via', () => { tempo.ferma(); tempo.avvia(1, '', Date.now() - 1000); }]]) { await page.evaluate(f); await t(120); await guarda('superset da tre ' + nome); const alte = await page.evaluate(() => Array.from(document.querySelectorAll('.sch-lato b')).map(e => e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).fontSize))); if (!(larg === 360 && scala === 'grandissima')) vero(dove + ' · superset da tre ' + nome + ': su una riga', alte.every(h => h < 1.6), alte); if (process.env.FOTO) await a.foto('tre_' + larg + scala + '_' + nome); }
    await page.evaluate(() => tempo.avvia(150)); await page.locator('.tasto', { hasText: 'Tabellone' }).click(); await t(500); await guarda('superset da tre tabellone'); if (process.env.FOTO) await a.foto('tre_' + larg + scala + '_tabellone'); await page.locator('.tabellone .tasto', { hasText: 'Chiudi' }).click(); await t(450); await page.evaluate(() => { viva.serieFatta(true); viva.lascia(); }); await page.locator('.tasto', { hasText: 'Esci' }).click(); await t(200); await guarda('superset da tre pillola'); await page.locator('.viva-riga').click(); await t(400); await guarda('superset da tre card'); if (process.env.FOTO) await a.foto('tre_' + larg + scala + '_card'); await page.goBack(); await t(300); await page.evaluate(() => { viva.dimentica(); const f = viva.apri; f('tre', 'mf_mar', 6); }); await a.pagina('Allenamento'); await page.locator('.mp-c').nth(5 * 5 + 1).click(); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await page.waitForSelector('.seduta'); await t(100);
    await page.evaluate(() => { tempo.ferma(); storage.set('scheda_attiva', 'massa_m1'); }); await page.locator('.tasto', { hasText: 'Esci' }).click(); await t(100);
    // pillola, card e tabellone
    await page.evaluate(() => { const L = JSON.parse(JSON.stringify(logDi('sched_massa_m1'))); delete L[6]; storage.set('sched_massa_m1', L); viva.dimentica(); }); await a.pagina('Corpo'); await page.evaluate(() => { viva.apri('massa_m1', 'mf_sab', 6); viva.serieFatta(true); viva.lascia(); }); await t(200); await guarda('pillola'); await page.locator('.viva-riga').click(); await t(400); await guarda('card'); await page.locator('.viva .tasto', { hasText: 'Tabellone' }).click(); await t(500); await guarda('tabellone'); await page.evaluate(() => tempo.ferma()); await t(150); await guarda('tabellone fermo');
    viste += n; vero(dove + ' · ' + n + ' schermate senza scritte sovrapposte', Object.keys(trovate).length === 0, Object.keys(trovate).slice(0, 8).map(k => k + ' in ' + trovate[k][0] + (trovate[k].length > 1 ? ' e altre ' + (trovate[k].length - 1) : ''))); vero(dove + ' · nessun errore', a.errori.length === 0, a.errori); await a.chiudi();
  }
  console.log('schermate guardate: ' + viste); fine('sovrapposte'); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
