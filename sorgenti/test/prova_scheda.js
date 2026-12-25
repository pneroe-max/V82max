// Scheda modificata a caso (tolti, rimessi, spostati, sostituiti) fra una serie e l'altra: le serie seguono sempre il loro esercizio
const { apri, vero, fine } = require('./comune'); const J = x => JSON.stringify(x);
(async () => {
  const a = await apri(), { page } = a; const semi = Number(process.env.SEMI) || 60;
  // a pezzi, così la pagina respira fra un blocco e l'altro
  const r = { errori: [], mosse: 0 }; for (let da = 1; da <= semi && !r.errori.length; da += 50) { const x = await page.evaluate(([da, semi]) => {
    const GIORNO = 'mf_ven', CH = 'sched_massa_m1', KS = ['custom_schedules', CH, 'swaps', 'seduta_viva'], inizio = KS.map(k => { window._ini = window._ini || {}; const c = KEY_PREFIX + k; if (!(c in window._ini)) window._ini[c] = localStorage.getItem(c); const v = window._ini[c]; return v == null ? null : JSON.parse(v); }), errori = []; let mosse = 0;
    const tuttiDb = Object.values(EXERCISE_DB).filter(e => !BUILTIN_TWIN[e.id] && (e.tags || []).length).map(e => e.id);
    for (let seme = da; seme <= semi && errori.length < 5; seme++) {
      let s = seme * 7919; const caso = n => { s = (s * 48271) % 2147483647; return s % n; };
      KS.forEach((k, i) => { if (inizio[i] == null) localStorage.removeItem(KEY_PREFIX + k); else storage.set(k, inizio[i]); }); viva.dimentica(); tempo.ferma();
      const riserva = tuttiDb.slice(seme * 5 % 400, seme * 5 % 400 + 12), storia = []; let tolti = [];
      // quello che è stato fatto davvero: settimana → elenco di (esercizio, chili, ripetizioni)
      const fatto = () => { const L = logDi(CH), o = {}; Object.keys(L).forEach(w => { const d = L[w][GIORNO]; if (!d) return; o[w] = Object.values(d.esercizi).filter(x => (x.sets_done || []).some(Boolean)).map(x => x.ex + ' ' + x.kg + ' ' + x.reps.join(',') + ' ' + x.sets_done.filter(Boolean).length).sort(); }); return JSON.stringify(o); };
      viva.apri('massa_m1', GIORNO, 5); viva.tieni(true);
      for (let m = 0; m < 14; m++) {
        const prima = fatto(), l = storage.get('custom_schedules'), d = JSON.parse(JSON.stringify(l)), g = d[0].days.find(x => x.id === GIORNO), es = g.exercises, idDi = x => typeof x === 'string' ? x : x.ref, q = caso(6), i = caso(es.length); mosse++;
        if (q === 0 && es.length > 2) { tolti.push(es.splice(i, 1)[0]); storia.push('via ' + i); }
        else if (q === 1 && tolti.length) { const x = tolti.splice(caso(tolti.length), 1)[0], j = caso(es.length + 1); es.splice(j, 0, x); storia.push('rimesso ' + idDi(x) + ' in ' + j); }
        else if (q === 2) { const j = caso(es.length); es.splice(j, 0, es.splice(i, 1)[0]); storia.push('sposto ' + i + '→' + j); }
        else if (q === 3) { const n = riserva.find(x => !es.some(y => idDi(y) === x)); const rimetto = tolti.length && caso(2); if (rimetto) { const x = tolti.pop(); tolti.push(es[i]); es[i] = x; storia.push('al posto di ' + i + ' rimetto ' + idDi(x)); } else if (n) { tolti.push(es[i]); es[i] = { ref: n, sets: 3, reps: '8-12', rir: '1', rest: '90s' }; storia.push('sostituisco ' + i); } }
        else if (q === 4) { const n = riserva.filter(x => !es.some(y => idDi(y) === x)).pop(), v = viva.vista(); if (n && v.esercizi[i]) { viva.cambiaEsercizio(i, caso(3) ? n : null); storia.push('cambio in seduta ' + i); } continue; }
        else { for (let z = 0; z <= caso(3); z++) { document.dispatchEvent(new Event('x')); const v = viva.vista(); if (v && v.prossima && !v.completata) { const e = v.prossima.b.es[0]; viva.scriviKg(e.i, String(20 + caso(60))); flushSaves(); const D = performance.now; performance.now = () => D.call(performance) + 1e7 * (mosse + z + 1); viva.serieFatta(false); performance.now = D; } } storia.push('serie'); continue; }
        salvaSchede([d[0]]);
        if (fatto() !== prima) { errori.push({ seme, storia: storia.join(' · '), prima, dopo: fatto() }); break; }
        // ogni esercizio dell'elenco che ha serie sue in quella settimana le mostra al suo posto
        const L = logDi(CH), cfg = tutteLeSchede().find(x => x.id === 'massa_m1').config; let rotto = null;
        Object.keys(L).forEach(w => { const e = (L[w][GIORNO] || {}).esercizi || {}; cfg.exercises[GIORNO].forEach((x, j) => { const id = idEsercizio(x); if (cfg.exercises[GIORNO].filter(y => idEsercizio(y) === id).length > 1) return; /* due volte nello stesso giorno: vale il posto */ const sw = storage.get('swaps') || {}, suo = Object.keys(e).filter(k => e[k].ex === id && (e[k].sets_done || []).some(Boolean) && sw[CH + '|' + GIORNO + '|' + k] !== id); if (suo.length && !suo.includes(String(j))) rotto = w + ': ' + id + ' è in ' + suo + ' e non in ' + j; if (e[j] && Number(j) < 100 && w === '5' && e[j].ex && e[j].ex !== id && !(e[j].sets_done || []).some(Boolean)) { const v = vistaSeduta({ scheda: 'massa_m1', giorno: GIORNO, week: 5, cur: 0, scelte: null }).esercizi[j]; if (v.rec.kg && v.ex.id !== e[j].ex && idEsercizio(v.ex) !== e[j].ex) rotto = 'chili di un altro esercizio in ' + j; } }); });
        if (rotto) { errori.push({ seme, storia: storia.join(' · '), rotto }); break; }
        const v = viva.vista(); if (!v || v.esercizi.length !== es.length) { errori.push({ seme, storia: storia.join(' · '), vista: !!v }); break; }
      }
    }
    return { errori, mosse };
  }, [da, Math.min(semi, da + 49)]); r.errori = x.errori; r.mosse += x.mosse; await page.evaluate(() => { const i = [window._ini].filter(Boolean)[0]; if (i) Object.keys(i).forEach(k => i[k] == null ? localStorage.removeItem(k) : localStorage.setItem(k, i[k])); }); }
  vero(r.mosse + ' modifiche a caso: le serie fatte restano tutte, coi loro chili', r.errori.length === 0, J(r.errori).slice(0, 1800)); vero('nessun errore', a.errori.length === 0, a.errori); await a.chiudi(); fine('scheda modificata'); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
