// ============================================================
// QUADRO — cosa dice lo schermo dello strumento in questo momento.
// Lo leggono schermo della seduta, pillola, card, tabellone e finestrella:
// stesse parole e stessi numeri dappertutto.
// ============================================================
const VIA_SECONDI = 8; // quanto resta acceso "VIA" quando il recupero finisce
const QUASI = 10;      // gli ultimi secondi sono arancio: preparati
const nomeSerie = (b, k) => {
  const e = b.es[0], n = e.serie[Math.min(k, e.tot - 1)].nome;
  return b.es.length > 1 ? 'Giro ' + (k + 1) : /^\d+$/.test(n) ? 'Serie ' + n : n.charAt(0).toUpperCase() + n.slice(1);
};
// scritta del tasto arancio: "Serie 3 fatta" · "Giro 2 fatto" · "Fatta: parziali"
const dettoSerie = (b, k) => { const n = nomeSerie(b, k); return /^Serie/.test(n) ? n + ' fatta' : /^Giro/.test(n) ? n + ' fatto' : 'Fatta: ' + n.toLowerCase(); };
// "Serie 3 di 4" · "Giro 2 di 3" · con una tecnica "Parziali, 4 di 4"
const qualeSerie = (b, k) => { const n = nomeSerie(b, k); return /^(Serie|Giro)/.test(n) ? n + ' di ' + b.tot : n + ', ' + (k + 1) + ' di ' + b.tot; };
// in piccolo, per la finestrella: "Serie 3/4" · "Parziali 4/4"
const serieCorta = (b, k) => { const n = nomeSerie(b, k); return /^(Serie|Giro)/.test(n) ? n + '/' + b.tot : n + ' ' + (k + 1) + '/' + b.tot; };
// "102,5 kg × 6", oppure "10 rep" quando non c'è carico
const caricoSerie = (e, k) => {
  const x = e.serie[Math.min(k, e.tot - 1)], rep = x.rep || x.testo;
  return e.kg > 0 ? kg(e.kg) + ' kg × ' + rep : rep + ' rep';
};
// quello che il tasto arancio scriverà davvero: le ripetizioni scelte, o quelle previste
const numeriSerie = (e, k) => {
  const x = e.serie[k], rep = x.rep || (x.max ? String(x.max) : '');
  if (!rep) return (e.kg > 0 ? kg(e.kg) + ' kg, ' : '') + 'scegli le ripetizioni';
  return e.kg > 0 ? kg(e.kg) + ' kg × ' + rep : rep + ' rep';
};
const numeriBlocco = (b, k) => b.es.filter(e => k < e.tot).map(e => numeriSerie(e, k)).join(' + ');
function quadro(v, t) {
  if (!v || !v.esercizi.length) return { fase: 'niente', grande: '—', unita: '', serie: '', nome: 'Nessuna seduta', carico: '', frazione: 0, dischi: null, fatte: 0, tot: 0 };
  const p = v.prossima;
  if (!p) return { fase: 'finita', grande: 'FATTA', unita: '', serie: v.serieFatte + ' serie', nome: v.giorno.label, carico: 'chiudi la seduta', frazione: 0, dischi: null, fatte: v.serieFatte, tot: v.seriePreviste };
  const es = p.b.es.filter(e => p.k < e.tot), primo = es[0], pesi = es.map(e => e.kg).filter(x => x > 0);
  const x = primo.serie[p.k];
  const base = {
    serie: nomeSerie(p.b, p.k), quale: qualeSerie(p.b, p.k), corta: serieCorta(p.b, p.k), k: p.k, tot: p.b.tot, fatte: p.b.libera,
    nome: es.map(e => e.ex.name).join(' + '), carico: es.map(e => caricoSerie(e, p.k)).join(' + '),
    breve: es.length > 1 && pesi.length ? pesi.map(kg).join(' + ') + ' kg' : caricoSerie(primo, p.k), // sta nella finestrella
    rep: es.map(e => e.serie[p.k].rep || e.serie[p.k].testo).join(' + '),
    dischi: es.length === 1 && primo.kg > 0 && usaBilanciere(primo.ex) ? scomponi(primo.kg) : null,
    frazione: t.frazione, daFine: t.daFine
  };
  if (t.stato === 'corre' || t.stato === 'pausa') return Object.assign(base, { fase: t.stato === 'pausa' ? 'pausa' : 'recupero', grande: mmss(t.secondi), unita: '', quasi: t.stato === 'corre' && t.secondi <= QUASI });
  if (t.stato === 'finito' && t.daFine < VIA_SECONDI) return Object.assign(base, { fase: 'via', grande: 'VIA', unita: '' });
  return Object.assign(base, pesi.length ? { fase: 'serie', grande: pesi.map(kg).join('+'), unita: 'kg' } : { fase: 'serie', grande: x.rep || x.testo, unita: 'rep' });
}

// ============================================================
// RIEPILOGO DI FINE SEDUTA — serie, tonnellate, record, confronto
// ============================================================
// tutte le volte che hai fatto un esercizio: schede di oggi e blocchi archiviati
function storicoEsercizio(id, salta) {
  const out = [], schede = tutteLeSchede().map(x => x.config).concat([MAIN_CONFIG, SUMMER2_CONFIG]), viste = new Set();
  const leggi = (cfg, log, archivio) => {
    Object.keys(log || {}).forEach(w => (cfg.days || []).forEach(d => {
      if (!archivio && salta && salta.chiave === cfg.storageKey && String(salta.week) === String(w) && salta.giorno === d.id) return;
      const dl = log[w][d.id]; if (!dl || !dl.esercizi) return;
      Object.keys(dl.esercizi).forEach(i => {
        const r = dl.esercizi[i], ex = (cfg.exercises[d.id] || [])[i];
        if (!r || (r.ex || idEsercizio(ex)) !== id) return;
        const m = migliore(r); if (m) out.push(Object.assign(m, { ts: dl.startedAt || dl.ts || 0 }));
      });
    }));
  };
  schede.forEach(cfg => { if (viste.has(cfg.storageKey)) return; viste.add(cfg.storageKey); leggi(cfg, logDi(cfg.storageKey), false); });
  (storage.get('archivio') || []).forEach(b => { const cfg = schede.find(c => c.storageKey === b.storageKey); if (cfg) leggi(cfg, b.log, true); });
  return out;
}
// la serie migliore di un esercizio, come massimale stimato
function migliore(r) {
  const peso = numeroIt(r.kg) || 0; let m = null;
  (r.reps || []).forEach((x, i) => {
    const n = parseInt(x, 10); if (!(n > 0) || !(r.sets_done || [])[i] || !(peso > 0)) return;
    const e = e1RM(peso, n); if (!m || e > m.e1rm) m = { kg: peso, rep: n, e1rm: e };
  });
  return m;
}
const tonnellaggio = (dl) => Object.values((dl || {}).esercizi || {}).reduce((a, r) => {
  const peso = numeroIt(r.kg) || 0;
  return a + (r.reps || []).reduce((b, x, i) => b + ((r.sets_done || [])[i] ? peso * (parseInt(x, 10) || 0) : 0), 0);
}, 0);
const serieDi = dl => Object.values((dl || {}).esercizi || {}).reduce((a, r) => a + (r.sets_done || []).filter(Boolean).length, 0);
const minutiSeduta = dl => { if (!dl || !dl.startedAt || !dl.ts) return null; const m = Math.round((dl.ts - dl.startedAt) / 60000); return m >= 1 && m <= 300 ? m : null; };

function riepilogoSeduta(v) {
  if (!v) return null;
  // l'ultima volta che hai fatto questa seduta
  let prima = null;
  for (let w = v.week - 1; w >= 1 && !prima; w--) { const d = (v.log[w] || {})[v.giorno.id]; if (d && serieDi(d) > 0) prima = { week: w, dl: d }; }
  const righe = v.esercizi.filter(e => e.fatte > 0).map(e => {
    const id = idEsercizio(e.ex), oggi = migliore(e.rec);
    const passato = storicoEsercizio(id, { chiave: v.cfg.storageKey, week: v.week, giorno: v.giorno.id }).filter(x => !v.dl.startedAt || x.ts < v.dl.startedAt);
    const top = passato.reduce((a, x) => Math.max(a, x.e1rm), 0);
    const pr = e.prima ? { kg: e.prima.kg, reps: e.prima.reps } : null;
    return {
      i: e.i, nome: e.ex.name, kg: numeroIt(e.rec.kg), reps: e.serie.filter(x => x.fatta).map(x => x.rep || '—'), prima: pr,
      e1rm: oggi ? oggi.e1rm : null, record: !!(oggi && top > 0 && oggi.e1rm > top + 0.05), guadagno: oggi && top > 0 ? oggi.e1rm - top : null, migliore: oggi
    };
  });
  // tolti dalla scheda dopo averli fatti: le loro serie restano nel conto e si vedono
  v.tolti.forEach(t => righe.push({ i: t.i, nome: t.ex.name, kg: numeroIt(t.rec.kg), reps: (t.rec.reps || []).filter((x, k) => (t.rec.sets_done || [])[k]).map(x => x || '—'), prima: null, tolto: true, record: false }));
  const fuori = serieDi(v.dl) - v.serieFatte;
  return {
    tonn: tonnellaggio(v.dl), serie: v.serieFatte + fuori, previste: v.seriePreviste + fuori, minuti: minutiSeduta(v.dl), righe, record: righe.filter(r => r.record),
    prima: prima && { week: prima.week, tonn: tonnellaggio(prima.dl), serie: serieDi(prima.dl), minuti: minutiSeduta(prima.dl) }
  };
}
