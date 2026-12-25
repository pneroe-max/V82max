// ============================================================
// SEDUTA VIVA — il motore della seduta, fuori dalle schermate.
// Pagina, pillola, card, tabellone, finestrella e avviso chiamano
// le stesse azioni e leggono la stessa vista: niente conti doppi.
// La verità sono i dati salvati: qui si rileggono, non si copiano.
// ============================================================

// ---------- registro delle sedute: letto e scritto in un posto solo ----------
const _logLetto = {};
function logDi(chiave) {
  if (chiave in _pendingSaves) return _pendingSaves[chiave];
  let raw = null;
  try { raw = localStorage.getItem(KEY_PREFIX + chiave); } catch (e) {}
  const c = _logLetto[chiave];
  if (c && c.raw === raw) return c.val;
  let val = {};
  try { val = (raw && JSON.parse(raw)) || {}; } catch (e) {}
  _logLetto[chiave] = { raw, val };
  return val;
}
// subito = scrittura immediata (serie, chiusura); se la memoria non risponde il dato resta in attesa e si riprova
function scriviLog(chiave, next, subito) {
  if (!subito) { scheduleSave(chiave, next); return true; }
  clearTimeout(_saveTimers[chiave]); delete _pendingSaves[chiave];
  if (storage.set(chiave, next)) return true;
  _pendingSaves[chiave] = next;
  return false;
}

const KG_MASSIMO = 500, REP_MASSIME = 100;
const numeroIt = v => { const n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? null : n; };
const idEsercizio = ex => ex ? (BUILTIN_TWIN[ex.id] || ex.id) : null;
const esercizioDi = (cfg, id) => id ? (cfg.propri || {})[id] || EXERCISE_DB[id] || null : null; // prima quelli scritti nella scheda

// ---------- registro e scheda: le serie seguono il loro esercizio ----------
// scrive su ogni serie con quale esercizio è stata fatta, dove manca
function segnaLog(log, cfg, swaps) {
  let cambiato = false;
  Object.keys(log || {}).forEach(w => (cfg.days || []).forEach(d => {
    const es = ((log[w] || {})[d.id] || {}).esercizi; if (!es) return;
    (cfg.exercises[d.id] || []).forEach((orig, i) => {
      const r = es[i]; if (!r || r.ex) return;
      const s = swaps[cfg.storageKey + '|' + d.id + '|' + i], id = EXERCISE_DB[s] ? s : idEsercizio(orig);
      if (id) { r.ex = id; cambiato = true; }
    });
  }));
  return cambiato;
}
// Le sedute scritte fino alla v26 non lo dicono. Lo segno all'avvio, com'è mostrato adesso: così una
// sostituzione fatta domani non cambia nome e carichi alle settimane passate.
(function segnaEsercizi() {
  const swaps = storage.get('swaps') || {};
  tutteLeSchede().forEach(({ config: cfg }) => {
    try { const log = storage.get(cfg.storageKey); if (segnaLog(log, cfg, swaps)) storage.set(cfg.storageKey, log); } catch (e) {} // un registro rovinato non deve fermare l'avvio
  });
})();
// Il registro va per posto nell'elenco. Quando l'elenco cambia, le serie di un giorno si rimettono al posto giusto:
// nu = esercizi di adesso, m = posto vecchio → nuovo di quelli rimasti, presi = posti già occupati da loro, sua(i) = sta già bene lì
const IN_FONDO = 100;
function rimettiAPosto(esercizi, nu, m, presi, sua) {
  const es = {}, vuole = (r, n) => !!r.ex && !presi[n] && nu[n] === r.ex && !es[n]; let k = IN_FONDO;
  const posti = Object.keys(esercizi).map(Number).filter(i => esercizi[i]).sort((x, y) => (m[x] !== undefined) - (m[y] !== undefined) || x - y);
  posti.filter(i => { // rimesso nell'elenco: le sue serie tornano da lui, prima quelle rimaste senza posto
    const r = esercizi[i], j = sua(i) ? -1 : vuole(r, i) ? i : nu.findIndex((x, n) => vuole(r, n)); if (j >= 0) es[j] = r; return j < 0;
  }).sort((x, y) => x - y).forEach(i => {
    const r = esercizi[i];
    if (m[i] !== undefined) es[m[i]] = r;                                                        // rimasto o spostato
    else if (r.ex && i < nu.length && !presi[i] && !es[i]) es[i] = r;                                    // sostituito: la seduta sa con quale l'hai fatta
    else if ((r.sets_done || []).some(Boolean) || (r.reps || []).some(Boolean)) es[k++] = r;     // tolto: in fondo, fuori dall'elenco
  });
  return es;
}
// dove va ogni posto quando l'elenco cambia (null = elenco uguale); prima può essere anche una fila di id
function pianoPosti(prima, dopo) {
  const va = (prima || []).map(x => x.id ? idEsercizio(x) : x), nu = dopo.map(idEsercizio), m = {}, presi = {};
  if (!va.length || va.join('|') === nu.join('|')) return null;
  nu.forEach((x, j) => { if (va[j] === x) { m[j] = j; presi[j] = true; } });
  nu.forEach((x, j) => { if (presi[j]) return; const i = va.findIndex((y, n) => y === x && m[n] === undefined); if (i >= 0) { m[i] = j; presi[j] = true; } });
  return { va, nu, m, presi };
}
function riallineaLog(prima, dopo) {
  let a, b; try { a = rehydrateSchedule(prima); b = rehydrateSchedule(dopo); } catch (e) { return false; }
  if (a.storageKey !== b.storageKey) return false;
  const piani = {}, CH = b.storageKey;
  b.days.forEach(d => { const p = pianoPosti(a.exercises[d.id], b.exercises[d.id]); if (p) piani[d.id] = p; });
  const giorni = Object.keys(piani); if (!giorni.length) return false;
  flushSaves();
  const log = logDi(CH), next = {}, swaps = storage.get('swaps') || {}, s = {};
  Object.keys(log).forEach(w => {
    next[w] = Object.assign({}, log[w]);
    giorni.forEach(g => {
      const dy = (log[w] || {})[g], { va, nu, m, presi } = piani[g]; if (!dy || !dy.esercizi) return;
      const sua = i => m[i] !== undefined && (dy.esercizi[i].ex === va[i] || dy.esercizi[i].ex === swaps[CH + '|' + g + '|' + i]);
      next[w][g] = Object.assign({}, dy, { esercizi: rimettiAPosto(dy.esercizi, nu, m, presi, sua) });
    });
  });
  scriviLog(CH, next, true);
  // le sostituzioni seguono il loro esercizio; se quello di partenza non c'è più, decadono
  Object.keys(swaps).forEach(c => {
    const [chiave, g, i] = c.split('|'), p = chiave === CH && piani[g];
    if (!p) s[c] = swaps[c]; else if (p.m[i] !== undefined) s[CH + '|' + g + '|' + p.m[i]] = swaps[c];
  });
  storage.set('swaps', s);
  // i blocchi archiviati restano com'erano, ma al primo cambio si tengono l'elenco di allora: serve per leggerli e per rimetterli in uso
  const arch = storage.get('archivio') || [], suoi = arch.filter(x => x && x.storageKey === CH && !x.elenco);
  suoi.forEach(x => { segnaLog(x.log, a, {}); x.elenco = {}; a.days.forEach(d => { x.elenco[d.id] = a.exercises[d.id].map(idEsercizio); }); });
  if (suoi.length) storage.set('archivio', arch);
  viva.schedaCambiata(dopo.id);
  return true;
}
// Salva schede nuove o modificate (editor, importa, consegna): quelle che c'erano già tengono le loro serie.
// false = memoria piena, non è cambiato niente
function salvaSchede(nuove) {
  const l = storage.get('custom_schedules') || [], cambiate = [];
  nuove.forEach(s => {
    const i = l.findIndex(x => x.id === s.id); if (i < 0) { l.push(s); return; }
    // gli esercizi propri tolti dalla versione nuova servono ancora a chi li ha fatti
    const dopo = l[i].newExercises ? Object.assign({}, s, { newExercises: Object.assign({}, l[i].newExercises, s.newExercises) }) : s;
    cambiate.push([l[i], dopo]); l[i] = dopo;
  });
  if (!storage.set('custom_schedules', l)) return false;
  cambiate.forEach(([prima, dopo]) => riallineaLog(prima, dopo));
  return true;
}
// Un blocco archiviato torna in uso com'era; se la scheda è cambiata da allora, ogni serie va dove sta adesso il suo esercizio
function rimettiInUso(blocco) {
  const att = tutteLeSchede().find(x => x.config.storageKey === blocco.storageKey), log = JSON.parse(JSON.stringify(blocco.log || {}));
  if (att) {
    segnaLog(log, att.config, storage.get('swaps') || {});
    if (blocco.elenco) att.config.days.forEach(d => {
      const p = pianoPosti(blocco.elenco[d.id], att.config.exercises[d.id]); if (!p) return;
      Object.keys(log).forEach(w => { const dy = (log[w] || {})[d.id]; if (dy && dy.esercizi) dy.esercizi = rimettiAPosto(dy.esercizi, p.nu, p.m, p.presi, i => p.m[i] !== undefined); });
    });
  }
  flushSaves(); if (!storage.set(blocco.storageKey, log)) return false;
  tempo.ferma(); viva.dimentica(); return true;
}

// ---------- vista: tutto quello che serve per disegnare una seduta ----------
const _viste = new Map(); // le ultime viste fatte: si rifanno solo se cambia qualcosa sotto
function vistaSeduta(s) {
  if (!s) return null;
  const att = tutteLeSchede().find(x => x.id === s.scheda);
  if (!att) return null;
  const cfg = att.config, giorno = (cfg.days || []).find(d => d.id === s.giorno);
  if (!giorno) return null;
  const log = logDi(cfg.storageKey);
  let rawSwap = null; try { rawSwap = localStorage.getItem(KEY_PREFIX + 'swaps'); } catch (e) {}
  const chiave = s.scheda + '|' + s.giorno + '|' + s.week, m = _viste.get(chiave);
  if (m && m.cfg === cfg && m.log === log && m.rawSwap === rawSwap && m.cur === s.cur && m.scelte === s.scelte) return m.v;

  const swaps = storage.get('swaps') || {}, week = s.week;
  const dl = (log[week] || {})[s.giorno] || {};
  const esercizi = (cfg.exercises[s.giorno] || []).map((orig, i) => {
    let rec = Object.assign({ kg: '', reps: [], rir: '', sets_done: [] }, (dl.esercizi || {})[i]);
    // se le serie sono già fatte conta l'esercizio segnato allora, non la sostituzione scelta dopo
    const conSerie = (rec.sets_done || []).some(Boolean), fatto = rec.ex && conSerie ? rec.ex : null, scambio = EXERCISE_DB[swaps[cfg.storageKey + '|' + s.giorno + '|' + i]];
    const alt = !fatto || (scambio && scambio.id === fatto) ? scambio : fatto === idEsercizio(orig) ? null : esercizioDi(cfg, fatto) || scambio;
    const ex = alt ? Object.assign({}, alt, { sets: orig.sets, reps: orig.reps, rir: orig.rir, rest: orig.rest, isCompound: orig.isCompound, tec: orig.tec, sup: orig.sup, _orig: orig.name, _origId: idEsercizio(orig) }) : orig;
    // chili o ripetizioni scritti prima di cominciare, ma per un altro esercizio: non valgono per questo
    if (rec.ex && !conSerie && rec.ex !== idEsercizio(ex)) rec = { kg: '', reps: [], rir: '', sets_done: [] };
    const logic = cfg.applyLogic(ex, week);
    const tot = Math.max(1, parseInt(logic.sets, 10) || 1);
    const prima = ultimaVolta(log, week, s.giorno, i, ex);
    const base = parseRepRange(String(logic.reps));
    const serie = Array.from({ length: tot }, (_, k) => {
      const testo = String(repFase(ex.tec, k, tot, logic.reps)), r = parseRepRange(testo);
      return {
        k, rep: String((rec.reps || [])[k] || ''), fatta: !!(rec.sets_done || [])[k], testo,
        min: r.min || base.min, max: r.max || base.max, rir: String(rirFase(ex.tec, k, tot, logic.rir || '')),
        nome: ex.tec ? rigaSerie(ex.tec, k, tot).toLowerCase().replace(/^0/, '') : String(k + 1)
      };
    });
    const fatte = serie.filter(x => x.fatta).length, libera = serie.findIndex(x => !x.fatta);
    const scritto = numeroIt(rec.kg), proposto = numeroIt(cfg.suggestWeight(ex, week, s.giorno, log, i, cfg.phase));
    const scelta = s.scelte && s.scelte[i] != null && s.scelte[i] < tot ? s.scelte[i] : null;
    return { i, ex, logic, tot, rec, prima, proposto, scritto, kg: scritto != null ? scritto : proposto, serie, fatte, libera, scelta, attiva: scelta != null ? scelta : libera >= 0 ? libera : tot - 1 };
  });
  // un superset occupa un blocco solo
  const blocchi = [], visti = {};
  esercizi.forEach(e => {
    if (e.ex.sup && visti[e.ex.sup] != null) { blocchi[visti[e.ex.sup]].es.push(e); return; }
    if (e.ex.sup) visti[e.ex.sup] = blocchi.length;
    blocchi.push({ n: blocchi.length, es: [e] });
  });
  blocchi.forEach(b => {
    b.tot = Math.max.apply(null, b.es.map(e => e.tot));
    b.libera = -1;
    for (let k = 0; k < b.tot && b.libera < 0; k++) if (b.es.some(e => k < e.tot && !e.serie[k].fatta)) b.libera = k;
    b.fatte = b.es.reduce((a, e) => a + e.fatte, 0);
    b.previste = b.es.reduce((a, e) => a + e.tot, 0);
    b.stato = b.libera < 0 ? 'fatto' : b.fatte > 0 ? 'parte' : '';
  });
  const cur = Math.max(0, Math.min(blocchi.length - 1, s.cur || 0));
  // la prossima serie da fare: prima questo blocco, poi avanti, poi quelli saltati
  let prossima = null;
  for (let d = 0; d < blocchi.length && !prossima; d++) { const b = blocchi[(cur + d) % blocchi.length]; if (b.libera >= 0) prossima = { b, k: b.libera }; }
  // serie di esercizi che non sono più nell'elenco: contano per la seduta, anche se non si possono più toccare
  const tolti = Object.keys(dl.esercizi || {}).filter(i => Number(i) >= esercizi.length && (dl.esercizi[i].sets_done || []).some(Boolean)).map(i => ({ i, rec: dl.esercizi[i], ex: esercizioDi(cfg, dl.esercizi[i].ex) || { name: 'Esercizio tolto' } }));
  const serieFatte = esercizi.reduce((a, e) => a + e.fatte, 0), seriePreviste = esercizi.reduce((a, e) => a + e.tot, 0);
  const v = { s, att, cfg, giorno, week, log, dl, esercizi, blocchi, cur, blocco: blocchi[cur] || null, prossima, serieFatte, seriePreviste, tolti, completata: !!dl.completato, iniziata: serieFatte > 0 || tolti.length > 0 };
  if (_viste.size > 6) _viste.clear();
  _viste.set(chiave, { cfg, log, rawSwap, cur: s.cur, scelte: s.scelte, v });
  return v;
}

// ---------- la seduta in corso e le azioni ----------
// corrente = quella che stai facendo: la muovono pillola, card, tabellone, finestrella e avviso.
// guardata = quella aperta sulla pagina, se è un'altra. Correggerla (chili, ripetizioni, RIR) scrive
// solo nel suo registro; diventa corrente quando ci segni una serie o fai partire il suo recupero.
const viva = (() => {
  const a = creaAscolto();
  const SCADE = 3 * 3600000;        // dopo tre ore ferma non è più "in corso"
  const DOPPIO = 1500;              // due tocchi in un secondo e mezzo sono uno solo
  const PRIMA = 30 * 60000;         // il riscaldamento: aperta da meno di mezz'ora, la seduta è cominciata lì
  let corrente = null, guardata = null; // { scheda, giorno, week, cur, ts, scelte, aperta }
  let ultima = null;                // per annullare l'ultima serie
  let quandoSerie = -DOPPIO;

  // si scrive solo quando cambia: un'altra finestra dell'app che guarda e basta non spegne la seduta di questa
  let scritta = null;
  const daSalvare = () => corrente && corrente.ts ? { scheda: corrente.scheda, giorno: corrente.giorno, week: corrente.week, cur: corrente.cur, ts: corrente.ts, aperta: corrente.aperta } : null;
  const salva = () => { const x = daSalvare(), t = JSON.stringify(x); if (t !== scritta && storage.set('seduta_viva', x)) scritta = t; };
  const cambia = () => { salva(); a.avvisa(); };
  const stessa = (x, y) => !!x && !!y && x.scheda === y.scheda && x.giorno === y.giorno && x.week === y.week;
  const quale = pagina => pagina && guardata ? guardata : corrente;
  const vista = pagina => vistaSeduta(quale(pagina));
  const fresca = (s, quando) => !!s && !!s.ts && Math.abs((quando || Date.now()) - s.ts) <= SCADE;
  (function riparti() {
    const r = storage.get('seduta_viva');
    if (fresca(r)) corrente = Object.assign({}, r, { scelte: null }); else if (r) storage.set('seduta_viva', null);
    scritta = JSON.stringify(daSalvare());
  })();

  // apre una seduta sulla pagina: se è quella in corso la riprende dov'era, altrimenti la guarda soltanto
  function apri(scheda, giorno, week) {
    const q = { scheda, giorno, week, cur: 0, ts: 0, scelte: null, aperta: Date.now() };
    if (stessa(corrente, q)) { guardata = null; a.avvisa(); return; }
    const v = vistaSeduta(q);
    if (v && v.iniziata && v.prossima) q.cur = v.prossima.b.n;
    guardata = q; a.avvisa();
  }
  // uscendo da una seduta solo guardata non resta niente in giro (se la finestrella è aperta, la sua resta)
  function lascia() { guardata = null; if (corrente && !inCorso() && !finestrella.modo()) corrente = null; cambia(); }
  function dimentica() { corrente = guardata = ultima = null; _viste.clear(); cambia(); }
  // la scheda è stata modificata: l'annulla di prima non vale più e si riparte dalla prossima serie
  function schedaCambiata(id) {
    if (!corrente || corrente.scheda !== id) return;
    ultima = null; corrente = Object.assign({}, corrente, { scelte: null });
    const v = vista(); if (v && v.prossima) corrente = Object.assign({}, corrente, { cur: v.prossima.b.n });
    cambia();
  }
  // la seduta guardata diventa quella in corso
  function prendi(pagina) {
    if (pagina && guardata) { corrente = guardata; guardata = null; ultima = null; tempo.ferma(); }
    segnaVita(); return vistaSeduta(corrente);
  }
  function segnaVita() { if (corrente) corrente = Object.assign({}, corrente, { ts: Date.now() }); }
  const tieni = pagina => { prendi(pagina); cambia(); };
  // in corso = con almeno una serie (o un recupero che corre), non chiusa, toccata da poco
  function inCorso() {
    if (!fresca(corrente)) return null;
    const v = vistaSeduta(corrente), t = tempo.leggi().stato;
    return v && !v.completata && (v.iniziata || t === 'corre' || t === 'pausa' || (t === 'finito' && tempo.leggi().daFine < 60)) ? v : null;
  }
  // mette mano a cur e scelte senza scrivere niente nel registro
  function sposta(pagina, pezza) {
    if (pagina && guardata) { guardata = Object.assign({}, guardata, pezza); a.avvisa(); }
    else if (corrente) { corrente = Object.assign({}, corrente, pezza); cambia(); }
  }

  // scrive un pezzo del registro di uno o più esercizi; del = cosa cambia nel giorno (inizio, ultima serie)
  function scriviEsercizi(v, pezze, subito, del) {
    const log = logDi(v.cfg.storageKey), wk = log[v.week] || {}, dy = wk[v.giorno.id] || { esercizi: {}, completato: false };
    const es = Object.assign({}, dy.esercizi);
    pezze.forEach(p => {
      if (p.togli) { delete es[p.i]; return; }
      const r = Object.assign({ kg: '', reps: [], rir: '', sets_done: [] }, es[p.i]), ex = v.esercizi[p.i].ex;
      const giaFatte = (r.sets_done || []).some(Boolean);
      if (!giaFatte && r.ex && r.ex !== idEsercizio(ex)) Object.assign(r, { kg: '', reps: [], rir: '', sets_done: [] }); // era di un altro esercizio
      Object.assign(r, p.pezza(r));
      // di che esercizio sono queste serie: non si riscrive se erano già fatte (o se non si può sapere)
      if (p.ex) r.ex = p.ex; else if (!giaFatte || (!r.ex && !ex._orig)) r.ex = idEsercizio(ex);
      const vuoto = !r.kg && !r.rir && !(r.reps || []).some(Boolean) && !(r.sets_done || []).some(Boolean);
      if (vuoto) delete es[p.i]; else es[p.i] = r;
    });
    scriviLog(v.cfg.storageKey, Object.assign({}, log, { [v.week]: Object.assign({}, wk, { [v.giorno.id]: Object.assign({}, dy, del, { esercizi: es }) }) }), subito);
  }
  // una correzione sulla pagina: scrive nella seduta aperta, senza spostare quella in corso
  function correggi(i, pezza, subito) {
    const v = vista(true); if (!v || !v.esercizi[i]) return;
    scriviEsercizi(v, [{ i, pezza }], subito);
    if (!guardata) segnaVita();
    cambia();
  }

  // carico scritto a mano: solo cifre e una virgola, da 0 a 500. Restituisce il messaggio se è fuori scala
  function scriviKg(i, testo) {
    let t = String(testo).replace(',', '.').replace(/[^0-9.]/g, ''); const p = t.indexOf('.');
    if (p >= 0) t = t.slice(0, p + 1) + t.slice(p + 1).replace(/\./g, '').slice(0, 2);
    if (parseFloat(t) > KG_MASSIMO) return 'Carico tra 0 e ' + KG_MASSIMO + ' kg';
    correggi(i, () => ({ kg: t }), false);
    return null;
  }
  function passoKg(i, d) {
    const v = vista(true), e = v && v.esercizi[i]; if (!e) return;
    // se non c'è ancora niente si parte dall'ultima volta, o dal bilanciere vuoto
    const noto = e.kg != null ? e.kg : e.prima && !e.prima.senza ? e.prima.kg : null;
    const base = noto != null ? noto : usaBilanciere(e.ex) ? plateCfg().barra : 0;
    const n = Math.max(0, Math.min(KG_MASSIMO, Math.round((base + (noto == null && base > 0 ? 0 : d)) * 100) / 100));
    correggi(i, () => ({ kg: String(n) }), true);
  }
  function scegliSerie(i, k) { const s = quale(true); if (s) sposta(true, { scelte: Object.assign({}, s.scelte, { [i]: k }) }); }
  function scriviRep(i, k, n) {
    const r = Math.max(0, Math.min(REP_MASSIME, parseInt(n, 10) || 0));
    correggi(i, r0 => { const reps = (r0.reps || []).slice(); while (reps.length < k) reps.push(''); reps[k] = r ? String(r) : ''; return { reps }; }, true);
  }
  function scriviRir(i, n) { correggi(i, r => ({ rir: String(r.rir) === String(n) ? '' : String(n) }), true); }

  // quanto si recupera dopo la serie k del blocco b
  function recuperoDopo(v, b, k) {
    if (!v.prossima) return 0;
    if (v.prossima.b.n !== b.n) return parseRestSeconds(v.prossima.b.es[0].logic.rest);
    return recuperoSerie(b.es[0].ex.tec, k, parseRestSeconds(b.es[0].logic.rest));
  }

  // Serie fatta: vale dalla pagina, dalla card, dal tabellone, dalla finestrella e dall'avviso.
  // Segna la prossima serie libera, porta lì la seduta e fa partire il recupero.
  function serieFatta(pagina, quando) {
    const adesso = performance.now();
    if (adesso - quandoSerie < DOPPIO) return false;
    // un avviso o una finestrella rimasti lì da ore non segnano la seduta di ieri (conta quando hai toccato, non quando arriva)
    if (!pagina && !fresca(corrente, quando)) return false;
    const prima = vista(pagina); if (!prima || !prima.prossima || prima.completata) return false;
    quandoSerie = adesso;
    const ora = quando && quando <= Date.now() && quando >= (corrente && corrente.ts || 0) ? quando : Date.now();
    const v = prendi(pagina), { b, k } = v.prossima, es = b.es.filter(e => k < e.tot);
    const inizio = v.iniziata && v.dl.startedAt ? v.dl.startedAt : corrente.aperta && ora - corrente.aperta >= 0 && ora - corrente.aperta <= PRIMA ? corrente.aperta : ora;
    const messo = es.map(e => e.scritto == null && e.kg != null ? String(e.kg) : null); // (una virgola sola non è un carico)
    ultima = { di: corrente, cur: corrente.cur, tempo: tempo.foto(), k, giorno: { startedAt: v.dl.startedAt, ts: v.dl.ts }, pezze: es.map((e, n) => ({ i: e.i, rep: e.serie[k].rep, messo: messo[n] })) };
    corrente = Object.assign({}, corrente, { cur: b.n, scelte: null });
    scriviEsercizi(v, es.map((e, n) => ({ i: e.i, pezza: r => {
      const reps = (r.reps || []).slice(), sd = (r.sets_done || []).slice();
      while (reps.length < k) reps.push(''); while (sd.length < k) sd.push(false);
      if (!reps[k]) reps[k] = String(e.serie[k].max || '');
      sd[k] = true;
      return messo[n] != null ? { reps, sets_done: sd, kg: messo[n] } : { reps, sets_done: sd };
    } })), true, { startedAt: inizio, ts: ora });
    const dopo = vista();
    tempo.avvia(recuperoDopo(dopo, dopo.blocchi[b.n], k), dopo.prossima ? 'poi ' + dopo.prossima.b.es[0].ex.name : '', quando);
    vibra(40); cambia();
    return true;
  }
  // toglie la spunta a una serie precisa (dalla fila delle serie)
  function togliSerie(i, k) {
    correggi(i, r => { const sd = (r.sets_done || []).slice(); sd[k] = false; return { sets_done: sd }; }, true);
    if (!guardata) ultima = null;
    sposta(true, { scelte: null });
  }
  // annulla solo l'ultima serie: quello che hai scritto dopo (chili, RIR, altre ripetizioni) resta
  function annulla() {
    const u = ultima, v = vista(); if (!u || !v || !stessa(u.di, corrente)) return false;
    ultima = null; quandoSerie = -DOPPIO;
    scriviEsercizi(v, u.pezze.map(p => ({ i: p.i, pezza: r => {
      const reps = (r.reps || []).slice(), sd = (r.sets_done || []).slice(); reps[u.k] = p.rep; sd[u.k] = false;
      while (reps.length && !reps[reps.length - 1]) reps.pop(); while (sd.length && !sd[sd.length - 1]) sd.pop();
      return p.messo != null && r.kg === p.messo && !sd.some(Boolean) ? { reps, sets_done: sd, kg: '' } : { reps, sets_done: sd };
    } })), true, u.giorno);
    corrente = Object.assign({}, corrente, { cur: u.cur, scelte: null, ts: Date.now() }); tempo.rimetti(u.tempo); cambia();
    return true;
  }
  function vai(n, pagina) { const v = vista(pagina); if (v) sposta(pagina, { cur: Math.max(0, Math.min(v.blocchi.length - 1, n)), scelte: null }); }
  // la sostituzione vale da qui in avanti; in una seduta passata con le serie già fatte corregge solo quella
  const soloQui = i => { const e = guardata && vista(true).esercizi[i]; return !!e && e.fatte > 0; };
  function cambiaEsercizio(i, idNuovo) {
    const v = vista(true), e = v && v.esercizi[i]; if (!e) return;
    const n = Object.assign({}, storage.get('swaps')), k = v.cfg.storageKey + '|' + v.giorno.id + '|' + i, orig = e.ex._origId || idEsercizio(e.ex);
    if (idNuovo) n[k] = idNuovo; else delete n[k];
    if (!soloQui(i)) storage.set('swaps', n);
    // le serie già fatte oggi passano all'esercizio nuovo; se non ce n'erano, il carico scritto per l'altro non vale
    if (e.fatte) scriviEsercizi(v, [{ i, pezza: () => ({}), ex: idNuovo || orig }], true);
    else if ((v.dl.esercizi || {})[i]) scriviEsercizi(v, [{ i, togli: true }], true);
    a.avvisa();
  }
  // chiude (o riapre) la seduta; la durata si conta fino all'ultima serie, non fino a quando la chiudi
  function completa(si, pagina) {
    // riaprirla vuol dire continuarla: diventa quella in corso, se non ce n'è un'altra
    if (!si && pagina && guardata && !inCorso()) prendi(true);
    const v = vista(pagina); if (!v) return;
    flushSaves();
    const log = logDi(v.cfg.storageKey), wk = log[v.week] || {}, dy = wk[v.giorno.id] || { esercizi: {} }, ora = Date.now();
    scriviLog(v.cfg.storageKey, Object.assign({}, log, { [v.week]: Object.assign({}, wk, { [v.giorno.id]: Object.assign({}, dy, { startedAt: dy.startedAt || ora, ts: dy.ts || ora, completato: !!si }) }) }), true);
    if (stessa(corrente, v.s)) { if (si) { tempo.ferma(); ultima = null; } else segnaVita(); }
    cambia();
  }
  return {
    apri, vista, inCorso, lascia, dimentica, schedaCambiata, tieni, vai, scriviKg, passoKg, scegliSerie, scriviRep, scriviRir, serieFatta, togliSerie, annulla, cambiaEsercizio, soloQui, completa,
    corrente: () => corrente, guardata: () => guardata, annullabile: () => ultima && stessa(ultima.di, corrente) ? ultima : null,
    ascolta: a.ascolta, versione: a.versione
  };
})();
