// Lo schermo della seduta con la figura accanto: tutto quello che si legge ci sta, è di chi deve essere e non balla
const { apriSeduta, vero, fine } = require('./comune');
const T = ms => new Promise(r => setTimeout(r, ms)), GIORNI = ['mf_lun', 'mf_mar', 'mf_gio', 'mf_ven', 'mf_sab'];
// le figure hanno il posto ma non si calcolano: qui si misura solo la pagina
const muto = page => page.addInitScript(() => { const W = window.Worker; window.Worker = function (u) { const w = new W(u); w.postMessage = () => {}; return w; }; });
const nuova = (w, h, o = {}) => apriSeduta(Object.assign({}, o, { contesto: Object.assign({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }, o.contesto), prima: async (p, c) => { if (!o.figure) await muto(p); if (o.senza) await p.addInitScript(() => { delete window.WebGL2RenderingContext; }); } }));
const misura = p => p.evaluate(() => {
  const R = s => { const e = document.querySelector(s); return e && e.getBoundingClientRect(); }, sc = R('.sch-seduta'), c = R('.sch-corpo .cifra b'), u = R('.sch-corpo .cifra > span'), f = R('.fig-piccola'), l = R('.sch-lato'), z = R('.sch-fascia'), destra = e => { const r = document.createRange(); r.selectNodeContents(e); return Math.min(r.getBoundingClientRect().right, e.getBoundingClientRect().right); };
  const limite = f ? f.left : sc.right - 13, testi = Array.from(document.querySelectorAll('.sch-lato > *, .sch-lato .sch-due > *, .sch-fascia p, .storia span'));
  return { h: Math.round(sc.height * 10) / 10, fuori: Math.round(Math.max(c.right, u ? u.right : 0, z.right, ...testi.map(destra)) - limite), sopra: Math.round(Math.max(c.bottom - 8 - l.bottom, l.bottom - z.top, z.bottom - R('.sch-basso').top)), tagliati: Array.from(document.querySelectorAll('.storia span, .storia b, .sch-lato b, .sch-lato > span:not(.sch-due)')).filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent), lato: document.querySelector('.sch-lato').innerText.replace(/\n/g, ' | '), nomi: Array.from(document.querySelectorAll('.sch-nome')).map(e => (e.classList.contains('aspetta') ? '(' + e.textContent + ')' : e.textContent)), fascia: document.querySelector('.sch-fascia').innerText.replace(/\n/g, ' '), figura: f ? document.querySelector('.fig-piccola').getAttribute('aria-label').slice(12) : null, y: Math.round(l.top * 10) / 10 };
});
// finito solo il blocco i (o solo chi dice la lista)
const finito = (p, i, serie) => p.evaluate(([i, serie]) => { const v = viva.vista(true), k = v.cfg.storageKey, log = JSON.parse(JSON.stringify(logDi(k))); log[6] = log[6] || {}; const es = {}; v.blocchi[i].es.forEach((e, j) => { const n = serie ? serie[j] : e.tot; es[e.i] = { kg: String(e.kg == null ? '' : e.kg), reps: Array.from({ length: e.tot }, (_, s) => s < n ? '10' : ''), rir: '', sets_done: Array.from({ length: e.tot }, (_, s) => s < n), ex: idEsercizio(e.ex) }; }); log[6][v.giorno.id] = { esercizi: es, startedAt: Date.now() - 60000, ts: Date.now(), completato: false }; scriviLog(k, log, true); viva.vai(i, true); viva.tieni(true); }, [i, serie]).then(() => T(70));

(async () => {
  // ---- 1. ogni esercizio della settimana, in ogni momento, a quattro larghezze: niente esce, niente si copre, lo schermo resta alto uguale ----
  for (const [w, h, senza] of [[320, 640], [360, 740], [393, 851], [412, 834], [320, 640, true], [360, 740, true], [412, 834, true]]) {
    const a = await nuova(w, h, { senza }), p = a.page, fuori = [], sopra = [], alti = [], tagliati = [];
    for (const g of GIORNI) {
      await a.seduta(g); await p.evaluate(() => { palco3.prove.attesa(1e9); viva.tieni(true); }); await T(100); const n = await p.evaluate(() => viva.vista(true).blocchi.length);
      for (let i = 0; i < n; i++) {
        await a.blocco(i); const o = { serie: await misura(p) };
        await p.evaluate(() => tempo.avvia(150, '')); await T(50); o.recupero = await misura(p);
        await p.evaluate(() => { tempo.ferma(); tempo.avvia(5, '', Date.now() - 4950); }); await p.waitForSelector('.f-via', { timeout: 4000 }).catch(() => {}); o.via = await misura(p); await p.evaluate(() => tempo.ferma()); await T(30);
        await finito(p, i); o.fatto = await misura(p); await p.evaluate(() => tempo.avvia(150, '')); await T(50); o.verso = await misura(p); await p.evaluate(() => tempo.ferma()); await T(30);
        await p.evaluate(() => { const k = viva.vista(true).cfg.storageKey, log = JSON.parse(JSON.stringify(logDi(k))); delete log[6]; scriviLog(k, log, true); }); await T(30);
        const dove = g + ' ' + (i + 1); for (const [k, m] of Object.entries(o)) { if (m.fuori > 1) fuori.push([dove, k, m.fuori, m.lato]); if (m.sopra > 2) sopra.push([dove, k, m.sopra]); if (m.tagliati.length && w >= 360) tagliati.push([dove, k, m.tagliati]); }
        const v = Object.entries(o).map(([k, m]) => [k, m.h]), alt = v.map(x => x[1]); if (Math.max(...alt) - Math.min(...alt) > (senza ? 40 : w < 340 ? 17 : 1.5)) alti.push([dove, v.map(x => x.join(' ')).join(' · ')]);
      }
    }
    const come = w + (senza ? ' senza figura' : ''); vero('niente esce di lato, ' + come, !fuori.length, fuori.slice(0, 6)); vero('niente si copre, ' + come, !sopra.length, sopra.slice(0, 6)); vero('lo schermo resta alto uguale, ' + come, !alti.length, alti.slice(0, 8)); vero('niente tagliato coi puntini, ' + come, !tagliati.length, tagliati.slice(0, 6)); vero('nessun errore, ' + come, !a.errori.length, a.errori); await a.chiudi();
  }

  // ---- 2. superserie: si parla solo di chi ha ancora serie da fare ----
  let a = await nuova(412, 834), p = a.page; await a.seduta('mf_lun'); await p.evaluate(() => { palco3.prove.attesa(1e9); viva.tieni(true); });
  const sup = await p.evaluate(() => viva.vista(true).blocchi.findIndex(b => b.es.length > 1)); await a.blocco(sup); const nomi = (await misura(p)).nomi.map(n => n.replace(/[()]/g, ''));
  await p.evaluate(i => { const s = JSON.parse(JSON.stringify(storage.get('custom_schedules'))), v = viva.vista(true), g = s.find(x => x.storageKey === v.cfg.storageKey).days.find(d => d.id === v.giorno.id).exercises, q = v.blocchi[i].es[1].i; g[q] = Object.assign({}, typeof g[q] === 'string' ? { ref: g[q] } : g[q], { sets: 2 }); salvaSchede(s); }, sup); await T(200);
  const serie = await p.evaluate(i => viva.vista(true).blocchi[i].es.map(e => e.tot), sup); vero('la superserie di prova ha 3 serie e 2', serie.join() === '3,2', serie);
  await finito(p, sup, [2, 2]); let m = await misura(p); vero('chi ha finito resta spento e non si muove', m.nomi[0] === nomi[0] && m.nomi[1] === '(' + nomi[1] + ')' && m.figura === nomi[0], m); vero('si legge solo il carico di chi resta', !/\+/.test(m.lato), m.lato);
  await p.evaluate(() => tempo.avvia(90, '')); await T(80); m = await misura(p); vero('anche nel recupero', m.figura === nomi[0] && (m.lato.match(/kg/g) || []).length === 1 && m.nomi[1][0] === '(', m); await p.evaluate(() => tempo.ferma());
  // finito quello prima: la superserie è a metà e resta solo il primo
  await p.evaluate(i => { const v = viva.vista(true), k = v.cfg.storageKey, log = JSON.parse(JSON.stringify(logDi(k))), e = v.blocchi[i - 1].es[0]; log[6][v.giorno.id].esercizi[e.i] = { kg: '20', reps: Array(e.tot).fill('10'), rir: '', sets_done: Array(e.tot).fill(true), ex: idEsercizio(e.ex) }; scriviLog(k, log, true); viva.vai(i - 1, true); tempo.avvia(90, ''); }, sup); await T(120); m = await misura(p);
  vero('nel recupero prima non compare chi ha già finito', m.figura === nomi[0] && m.lato.includes(nomi[0]) && !m.lato.includes(nomi[1]), m); vero('nessun errore nelle superserie', !a.errori.length, a.errori); await a.chiudi();

  // ---- 3. recupero prima di una superserie: tutti e due i nomi, tutti e due i carichi ----
  const verso = async (o, dopo) => { const b = await nuova(412, 834, o), q = b.page; await b.seduta('mf_lun'); await q.evaluate(() => { palco3.prove.attesa(1e9); viva.tieni(true); }); if (dopo) await dopo(q); await finito(q, sup - 1); await q.evaluate(() => tempo.avvia(90, '')); await T(150); const r = await misura(q), sp = await q.locator('.sch-due.aspetta').count(); await b.chiudi(); return Object.assign(r, { spenti: sp }); };
  m = await verso({}); vero('verso la superserie si leggono i due nomi e i due carichi', nomi.every(n => m.lato.includes(n)) && (m.lato.match(/kg ×/g) || []).length === 2 && m.figura === nomi[0] && m.spenti === 1, m);
  m = await verso({ extra: { fx: false } }); vero('con le animazioni spente nessuno resta spento per sempre', nomi.every(n => m.lato.includes(n)) && m.spenti === 0, m);
  m = await verso({}, async q => { await q.evaluate(() => { MOTO_DI.Cable_Crunch = 'nonesiste'; }); }); vero('il nome di chi non si muove ancora si legge lo stesso', nomi.every(n => m.lato.includes(n)), m);

  // ---- 4. FATTO parla del prossimo: nome, carico e dischi suoi ----
  a = await nuova(412, 834); p = a.page; await a.seduta('mf_lun'); await p.evaluate(() => { palco3.prove.attesa(1e9); viva.tieni(true); }); await p.evaluate(() => viva.mettiKg(viva.vista(true).blocchi[1].es[0].i, 92.5, true)); await finito(p, 0); await p.evaluate(() => viva.mettiKg(viva.vista(true).blocchi[1].es[0].i, 92.5, true)); await T(80); m = await misura(p);
  vero('finito il top set, i dischi sono quelli del back-off', /back-off/.test(m.lato) && /92,5 kg/.test(m.lato) && m.fascia === await p.evaluate(() => testoDischi(scomponi(92.5))), m);
  // seduta chiusa con un esercizio saltato: si guarda quello aperto, non quello saltato
  await p.evaluate(() => { const v = viva.vista(true), k = v.cfg.storageKey, log = JSON.parse(JSON.stringify(logDi(k))); log[6][v.giorno.id].completato = true; scriviLog(k, log, true); viva.vai(1, true); viva.vai(0, true); }); await T(120); m = await misura(p); vero('seduta chiusa: la figura è dell\'esercizio aperto', /TOP SET/.test(m.figura) && /tutte le serie/.test(m.lato), m); vero('nessun errore a seduta chiusa', !a.errori.length, a.errori); await a.chiudi();

  // ---- 5. girando la ruota oltre i cento chili le righe stanno ferme ----
  a = await nuova(412, 834); p = a.page; await a.seduta('mf_sab'); const y = []; for (const k of [97.5, 100, 102.5, 105, 7.5, 222.5]) { await p.evaluate(k => viva.mettiKg(viva.vista(true).blocco.es[0].i, k, true), k); await T(70); y.push((await misura(p)).y); } vero('ripetizioni e dischi non si spostano mentre cambia il carico', Math.max(...y) - Math.min(...y) < 1, y); await a.chiudi();

  // ---- 6. la figura: calma all'apertura, colori giusti anche se nasce su «VIA», fuoco che resta, ferma dietro le finestre ----
  a = await nuova(412, 834, { figure: true }); p = a.page; await p.evaluate(() => { window._t = null; }); await a.seduta('mf_lun'); vero('la pagina si apre senza preparare il disegno', await p.evaluate(() => palco3.stato()) === 'spento'); await p.waitForFunction(() => palco3.stato() === 'pronto' && palco3.prove.capo() && palco3.prove.film.has(palco3.prove.capo().moto), null, { timeout: 30000 });
  const col = () => p.evaluate(() => JSON.stringify(palco3.prove.capo().col)), c0 = await col(); await p.evaluate(() => { viva.tieni(true); tempo.avvia(1, ''); }); await p.waitForSelector('.f-via'); await a.blocco(sup); await T(100); vero('nata mentre dice VIA ha la stessa pedana', await p.locator('.f-via').count() === 1 && await col() === c0, [c0, await col()]); await p.evaluate(() => tempo.ferma());
  await p.waitForFunction(() => palco3.prove.film.has('crunchCavi') && palco3.prove.film.has('alzateLaterali'), null, { timeout: 30000 }); await p.locator('.fig-piccola').focus(); const prima = await p.locator('.fig-piccola').getAttribute('aria-label');
  for (let i = 0; i < 2; i++) await p.evaluate(() => new Promise(ok => { const q = palco3.prove.capo(), d = moti3.durata(q.m); q.t = Math.ceil((q.t + .01) / d) * d - .3; palco3.prove.sveglia(); setTimeout(ok, 700); }));
  vero('nella superserie si danno il cambio e il fuoco resta lì', await p.locator('.fig-piccola').getAttribute('aria-label') !== prima && await p.evaluate(() => document.activeElement.className) === 'fig-piccola', [prima, await p.locator('.fig-piccola').getAttribute('aria-label'), await p.evaluate(() => document.activeElement.tagName)]);
  await a.blocco(0); await a.blocco(sup); await T(100); vero('uscito e tornato, riparte dal primo', await p.locator('.fig-piccola').getAttribute('aria-label') === prima);
  const giri = () => p.evaluate(() => new Promise(ok => { const R = palco3.prove.R(), o = R.disegna; let n = 0; R.disegna = s => { n++; return o(s); }; setTimeout(() => { R.disegna = o; ok(n); }, 700); })); await a.blocco(0); await T(600); vero('di solito si muove', await giri() > 3); await p.locator('.tasti-altri .tasto', { hasText: 'Elenco' }).click(); await p.waitForSelector('.velo'); await T(500); vero('dietro una finestra non si disegna', await giri() === 0); await p.locator('.velo').click({ position: { x: 6, y: 6 } }); await T(900); vero('chiusa, riparte', await p.evaluate(() => scrollY) === 0 && await p.locator('.velo').count() === 0 && await giri() > 3); vero('nessun errore con le figure', !a.errori.length, a.errori); await a.chiudi();

  // ---- 7. pagina occupata mentre parte il dito: la ruota non perde la corsa ----
  a = await nuova(412, 834); p = a.page; await a.seduta('mf_lun'); await p.evaluate(() => palco3.prove.attesa(1e9)); const r = await p.locator('.es-kg .rotella').boundingBox(), kgOra = () => p.evaluate(() => viva.vista(true).blocco.es[0].kg), cdp = await p.context().newCDPSession(p), passo = r.width / 2 * Math.PI / 7, X = r.x + r.width / 2, Y = r.y + r.height / 2; const esiti = [];
  for (let g = 0; g < 4; g++) { await p.evaluate(() => viva.mettiKg(viva.vista(true).blocco.es[0].i, 60, true)); await T(500); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X - 40, y: Y }] }); p.evaluate(() => { const t = performance.now(); while (performance.now() - t < 160); }).catch(() => {}); for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X - 40 + (passo * 2 + 5) * i / 8, y: Y }] }); await T(16); } await T(200); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await T(700); esiti.push(await kgOra()); }
  vero('due scatti col dito sono due anche se la pagina era occupata', esiti.every(x => x === 55), esiti); vero('nessun errore con la ruota', !a.errori.length, a.errori); await a.chiudi();
  fine('schermo della seduta');
})().catch(e => { console.error(e); process.exit(1); });
