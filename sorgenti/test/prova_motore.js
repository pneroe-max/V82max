// Motore: orologio, serie, carichi, annulla, memoria che non risponde, sedute guardate e in corso
const { apri, vero, fine } = require('./comune');
(async () => {
  const T0 = new Date('2026-12-25T18:00:00+01:00').getTime();
  let a = await apri({ adesso: T0 }); let { page } = a; const ev = (f, x) => page.evaluate(f, x);
  // ---------- orologio agli estremi ----------
  const T = await ev(() => { const o = {}; const s = () => { const r = tempo.leggi(); return [r.stato, r.secondi]; };
    tempo.avvia(0); o.zero = s(); tempo.avvia(-5); o.neg = s(); tempo.avvia('abc'); o.lettere = s(); tempo.avvia(null); o.nullo = s(); tempo.avvia(99999); o.tanto = s(); tempo.aggiungi(30); o.tantoPiu = s(); tempo.avvia(1); o.uno = s(); tempo.ferma(); o.fermo = s(); tempo.aggiungi(30); o.daFermo = s(); tempo.aggiungi(-45); o.sotto = s(); tempo.avvia(90); tempo.aggiungi(30); o.piu = s(); tempo.pausa(); return o; });
  vero('recupero 0 = nessun recupero', T.zero[0] === 'fermo' && T.neg[0] === 'fermo' && T.lettere[0] === 'fermo' && T.nullo[0] === 'fermo', T);
  vero('recupero mai oltre un\'ora', T.tanto[1] === 3600 && T.tantoPiu[1] === 3600, T); vero('+30 s da fermo parte da 30', T.daFermo[0] === 'corre' && T.daFermo[1] === 30, T); vero('togliere più di quanto resta ferma', T.sotto[0] === 'fermo', T); vero('90 + 30 = 120', T.piu[1] === 120, T);
  await page.clock.runFor(20000); let s = await ev(() => tempo.leggi()); vero('in pausa non scende', s.stato === 'pausa' && s.secondi === 120, s);
  await ev(() => { tempo.aggiungi(30); }); s = await ev(() => tempo.leggi()); vero('+30 s in pausa resta in pausa', s.stato === 'pausa' && s.secondi === 150, s);
  await ev(() => tempo.riprendi()); await page.clock.runFor(10000); s = await ev(() => tempo.leggi()); vero('riprende da dov\'era', s.stato === 'corre' && s.secondi === 140, s);
  // fine: una volta sola, e poi lo dice per dieci minuti
  await ev(() => { window._fini = []; tempo.suFine(x => window._fini.push(x)); tempo.avvia(5); }); await page.clock.runFor(7000); s = await ev(() => tempo.leggi()); vero('finito una volta sola', s.stato === 'finito' && (await ev(() => window._fini.length)) === 1 && s.daFine === 2, s);
  await page.clock.runFor(601000); s = await ev(() => tempo.leggi()); vero('dopo dieci minuti non lo dice più', s.stato === 'fermo', s);
  // ferma e riparti: il telefono si addormenta a metà
  await ev(() => { window._fini = []; tempo.avvia(60); }); await page.clock.pauseAt(await ev(() => Date.now() + 300000)); await page.clock.runFor(400); vero('sveglia dopo il sonno: finito con ritardo dichiarato', await ev(() => window._fini.length === 1 && window._fini[0].ritardo > 200), await ev(() => window._fini)); await page.clock.resume();
  await ev(() => tempo.ferma());
  // ---------- mezzanotte ----------
  await a.chiudi(); a = await apri({ adesso: new Date('2026-12-25T23:58:50+01:00').getTime() }); page = a.page;
  await page.evaluate(() => tempo.avvia(150)); await page.clock.runFor(100000); s = await page.evaluate(() => tempo.leggi()); vero('a cavallo della mezzanotte scende giusto', s.secondi === 50 && s.stato === 'corre', s);
  await page.evaluate(() => { viva.apri('massa_m1', 'mf_ven', 5); viva.serieFatta(true); }); vero('seduta a cavallo della mezzanotte resta in corso', await page.evaluate(() => !!viva.inCorso())); await a.chiudi();

  // ---------- carichi e ripetizioni ----------
  a = await apri({ adesso: T0 }); page = a.page;
  const K = await page.evaluate(() => {
    viva.apri('massa_m1', 'mf_sab', 5); const e = () => viva.vista(true).esercizi[0], o = {};
    o.proposto = [e().proposto, e().scritto, e().kg]; o.inCorsoSoloGuardata = !!viva.inCorso();
    o.err = viva.scriviKg(0, '501'); o.dopoErr = e().scritto; o.max = viva.scriviKg(0, '500'); o.kgMax = e().scritto; viva.mettiKg(0, 502.5, true); o.oltre = e().scritto; viva.scriviKg(0, '1.2.3'); o.punti = e().rec.kg; viva.scriviKg(0, '102,5kg'); o.lettere = e().rec.kg; viva.scriviKg(0, '0'); o.zero = [e().scritto, e().kg]; viva.mettiKg(0, -2.5, true); o.sottoZero = e().scritto; viva.scriviKg(0, ''); o.vuoto = [e().scritto, e().kg]; viva.scriviKg(0, '7.'); o.punto = e().kg;
    viva.scriviKg(0, ''); viva.scriviRep(0, 0, 0); o.rep0 = e().serie[0].rep; viva.scriviRep(0, 0, 100); o.rep100 = e().serie[0].rep; viva.scriviRep(0, 0, 101); o.rep101 = e().serie[0].rep; viva.scriviRep(0, 0, 5); viva.mettiRir(0, 0, true); o.rir0 = e().rec.rir; viva.mettiRir(0, null, true); o.rirTolto = e().rec.rir; viva.mettiRir(0, 3, true); o.rir3 = e().rec.rir;
    return o;
  });
  vero('propone il carico della volta prima', K.proposto[0] === 155 && K.proposto[1] === null && K.proposto[2] === 155, K.proposto); vero('guardare non è essere in corso', K.inCorsoSoloGuardata === false);
  vero('501 kg si rifiuta e dice i limiti', /0 e 500/.test(K.err) && K.dopoErr === null, K); vero('500 kg va bene', K.max === null && K.kgMax === 500 && K.oltre === 500, K); vero('punti e lettere', K.punti === '1.23' && K.lettere === '102.5', K); vero('0 kg vale 0, non "niente"', K.zero[0] === 0 && K.zero[1] === 0 && K.sottoZero === 0, K); vero('vuoto torna al proposto', K.vuoto[0] === null && K.vuoto[1] === 155, K); vero('"7." vale 7', K.punto === 7, K);
  vero('ripetizioni da 1 a 100', K.rep0 === '' && K.rep100 === '100' && K.rep101 === '100', K); vero('RIR 0 si segna e si toglie', K.rir0 === '0' && K.rirTolto === '' && K.rir3 === '3', K);

  // ---------- serie fatta, doppio tocco, annulla ----------
  const S = await page.evaluate(async () => {
    const o = {}, st = () => { const v = viva.vista(); return { fatte: v.serieFatte, cur: v.cur, t: tempo.leggi().totale, nome: v.prossima && v.prossima.b.es[0].ex.name }; };
    o.prima = JSON.stringify(logDi('sched_massa_m1')[5].mf_sab.esercizi[0]); o.si = viva.serieFatta(true); o.uno = st(); o.doppio = viva.serieFatta(false); o.due = st(); o.rec = logDi('sched_massa_m1')[5].mf_sab.esercizi[0];
    o.salvato = JSON.parse(localStorage.getItem('v8tracker_sched_massa_m1'))[5].mf_sab.esercizi[0]; viva.scriviKg(1, '140'); flushSaves();
    o.annulla = viva.annulla(); o.dopo = st(); o.recDopo = JSON.stringify(logDi('sched_massa_m1')[5].mf_sab.esercizi[0]); o.altro = logDi('sched_massa_m1')[5].mf_sab.esercizi[1].kg; o.tempo = tempo.leggi().stato; o.ancora = viva.annulla(); return o;
  });
  vero('serie segnata coi numeri previsti', S.si === true && S.uno.fatte === 1 && S.rec.kg === '155' && S.rec.reps[0] === '5' && S.rec.sets_done[0] === true, S); vero('subito nella memoria del telefono', S.salvato.sets_done[0] === true); vero('ricorda quale esercizio era', S.rec.ex === 'Barbell_Deadlift', S.rec);
  vero('dopo l\'ultima serie il recupero è quello del prossimo', S.uno.t === 180 && S.uno.nome.includes('back-off'), S.uno); vero('doppio tocco = uno', S.doppio === false && S.due.fatte === 1, S);
  vero('annulla rimette com\'era', S.annulla === true && S.dopo.fatte === 0 && S.recDopo === S.prima && S.tempo === 'fermo', S); vero('annulla non tocca gli altri esercizi', S.altro === '140', S.altro); vero('si annulla una volta sola', S.ancora === false);

  // ---------- seduta in corso e seduta guardata ----------
  const G = await page.evaluate(() => {
    const o = {}; viva.serieFatta(true); o.viva = viva.inCorso().giorno.id; viva.apri('massa_m1', 'mf_ven', 5); o.guardo = viva.vista(true).giorno.id; o.ancora = viva.inCorso().giorno.id;
    viva.vai(3, true); o.curGuardata = viva.vista(true).cur; o.curViva = viva.vista().cur; o.quadro = quadro(viva.vista(), tempo.leggi()).nome; viva.lascia(); o.dopo = viva.inCorso().giorno.id; o.venerdi = logDi('sched_massa_m1')[5].mf_ven; return o;
  });
  vero('guardare un\'altra seduta non ferma quella in corso', G.viva === 'mf_sab' && G.guardo === 'mf_ven' && G.ancora === 'mf_sab' && G.dopo === 'mf_sab' && G.curGuardata === 3 && G.curViva === 0, G); vero('guardare non scrive niente', G.venerdi === undefined, G);
  const G2 = await page.evaluate(async () => { await new Promise(r => setTimeout(r, 1600)); viva.apri('massa_m1', 'mf_ven', 5); const ok = viva.serieFatta(false); const v5 = logDi('sched_massa_m1')[5]; return { ok, ven: !!v5.mf_ven, sab: serieDi(v5.mf_sab) }; }).catch(e => String(e));
  // il tempo finto non scorre da solo: lo muovo
  vero('dalla finestrella si segna la seduta in corso, non quella guardata', G2 && G2.ven === false, G2);

  // ---------- scade dopo tre ore ----------
  await page.clock.fastForward(3 * 3600000 + 5000); vero('dopo tre ore ferma non è più in corso', await page.evaluate(() => viva.inCorso() === null)); await a.chiudi();

  // ---------- la memoria del telefono non risponde ----------
  a = await apri({ adesso: T0 }); page = a.page;
  const M = await page.evaluate(() => {
    const o = {}; viva.apri('massa_m1', 'mf_ven', 5); const vero = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('QuotaExceeded'); };
    o.si = viva.serieFatta(true); o.vede = viva.vista().serieFatte; o.inMemoria = (JSON.parse(localStorage.getItem('v8tracker_sched_massa_m1'))[5].mf_ven || {}).esercizi; Storage.prototype.setItem = vero; flushSaves(); o.poi = JSON.parse(localStorage.getItem('v8tracker_sched_massa_m1'))[5].mf_ven.esercizi[0].sets_done; o.resta = Object.keys(_pendingSaves); return o;
  });
  vero('memoria piena: la serie resta in attesa e si salva appena può', M.si && M.vede === 1 && !M.inMemoria && M.poi[0] === true && M.resta.length === 0, M); vero('memoria piena: lo dice in alto', await page.locator('.striscia.errore').count() === 1);
  // registro rovinato
  await page.evaluate(() => { localStorage.setItem('v8tracker_sched_massa_m1', '{rotto'); }); const R = await page.evaluate(() => { try { viva.apri('massa_m1', 'mf_mar', 5); return viva.vista(true).serieFatte; } catch (e) { return String(e); } }); vero('registro illeggibile: si parte da vuoto, senza bloccarsi', R === 0, R); await a.chiudi();

  // ---------- scambio esercizio ----------
  a = await apri({ adesso: T0 }); page = a.page;
  const X = await page.evaluate(() => { const o = {}; viva.apri('massa_m1', 'mf_ven', 5); viva.scriviKg(1, '40'); const prima = viva.vista(true).esercizi[1]; viva.cambiaEsercizio(1, 'Bent_Over_Barbell_Row'); const e = viva.vista(true).esercizi[1]; o.nome = e.ex.name; o.orig = e.ex._orig === prima.ex.name; o.kg = e.rec.kg; o.serie = e.tot === prima.tot; viva.cambiaEsercizio(1, null); o.torna = viva.vista(true).esercizi[1].ex.name === prima.ex.name; return o; });
  vero('cambia esercizio: tiene serie e recupero, non il carico dell\'altro', X.orig && X.kg === '' && X.serie && X.torna, X);
  const Y = await page.evaluate(() => { const L = JSON.parse(localStorage.getItem('v8tracker_sched_massa_m1')); L[4].mf_ven.esercizi[1].ex = 'Altro_Esercizio'; L[4].mf_ven.esercizi[1].kg = '99'; localStorage.setItem('v8tracker_sched_massa_m1', JSON.stringify(L)); viva.apri('massa_m1', 'mf_ven', 5); const e = viva.vista(true).esercizi[1]; return [e.kg, e.prima && e.prima.week]; });
  vero('se quella volta ne avevi fatto un altro, il carico non vale', Y[0] !== 99 && Y[1] === 3, Y);
  const Z = await page.evaluate(() => { const L = JSON.parse(localStorage.getItem('v8tracker_sched_massa_m1')); delete L[4].mf_ven; localStorage.setItem('v8tracker_sched_massa_m1', JSON.stringify(L)); return vistaSeduta({ scheda: 'massa_m1', giorno: 'mf_ven', week: 5, cur: 0, scelte: null }).esercizi[2].kg; });
  vero('settimana saltata: il carico si prende da prima', Z === 60, Z);
  vero('nessun errore', a.errori.length === 0, a.errori); await a.chiudi();
  fine('motore');
})().catch(e => { console.error(e); process.exit(1); });
