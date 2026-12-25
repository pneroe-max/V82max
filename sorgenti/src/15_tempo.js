// ============================================================
// TEMPO — un solo orologio del recupero per tutta l'app.
// Pagina, pillola, card, tabellone e finestrella leggono questo:
// lo stesso numero ovunque. Il tempo si calcola dall'ora di
// partenza, quindi resta giusto anche se il telefono si ferma.
// ============================================================
const creaAscolto = () => {
  const chi = new Set(); let v = 0;
  return {
    ascolta: f => { chi.add(f); return () => { chi.delete(f); }; },
    versione: () => v,
    avvisa: () => { v++; Array.from(chi).forEach(f => { try { f(); } catch (e) { console.error('ascolto', e); } }); }
  };
};

// vibra solo con l'app davanti e dopo almeno un tocco: altrimenti il browser lo rifiuta
const vibra = m => { try { if (navigator.vibrate && document.visibilityState === 'visible' && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(m); } catch (e) {} };

// Il battito. Con l'app dietro e senza finestrella il browser fa girare i timer della pagina una volta
// al minuto; quelli di un Worker no, così l'avviso arriva in tempo finché il telefono non ferma tutto.
function batteOgni(ms, f) {
  let id = null, w = null;
  const daSe = () => { if (id == null) id = setInterval(f, ms); };
  try {
    const u = URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},' + ms + ')'], { type: 'text/javascript' }));
    w = new Worker(u); w.onmessage = f; w.onerror = () => { try { w.terminate(); } catch (e) {} w = null; daSe(); };
    setTimeout(() => URL.revokeObjectURL(u), 5000);
  } catch (e) { w = null; daSe(); }
  return () => { if (w) w.terminate(); w = null; clearInterval(id); id = null; };
}

const tempo = (() => {
  const a = creaAscolto();
  const MASSIMO = 3600;           // un recupero non supera un'ora
  const DIMENTICA = 600;          // dieci minuti dopo la fine non serve più dirlo
  let t = null;                   // { totalSeconds, startedAt, exerciseName, pausedAt }
  let fine = 0;                   // quando è finito l'ultimo recupero (ms), 0 = nessuno
  let battito = null, mostrato = null, scarto = null;
  const suFine = new Set();
  // se l'ora del telefono torna indietro (fuso, rete) il recupero non si allunga: sposto anche la partenza
  function raddrizza() {
    const ora = Date.now() - performance.now(), d = scarto == null ? 0 : ora - scarto; scarto = ora;
    if (d > -1500) return;
    if (t) { t = Object.assign({}, t, { startedAt: t.startedAt + d }); if (t.pausedAt) t.pausedAt += d; storage.set('activeTimer', t); }
    if (fine) fine += d;
  }
  const restaMs = () => !t ? 0 : Math.max(0, Math.min(t.totalSeconds * 1000, t.totalSeconds * 1000 - ((t.pausedAt || Date.now()) - t.startedAt)));
  const salva = () => storage.set('activeTimer', t);
  const daFine = () => fine ? Math.max(0, Math.floor((Date.now() - fine) / 1000)) : 0;

  function leggi() {
    if (t) {
      const ms = restaMs();
      return { stato: t.pausedAt ? 'pausa' : 'corre', secondi: Math.ceil(ms / 1000), totale: t.totalSeconds, frazione: t.totalSeconds > 0 ? ms / (t.totalSeconds * 1000) : 0, nome: t.exerciseName || '', daFine: 0 };
    }
    return { stato: fine ? 'finito' : 'fermo', secondi: 0, totale: 0, frazione: 0, nome: '', daFine: daFine() };
  }
  function batti() {
    raddrizza();
    if (t && !t.pausedAt && restaMs() <= 0) {
      const quando = t.startedAt + t.totalSeconds * 1000;
      t = null; fine = quando; salva(); mostrato = null; a.avvisa();
      const ritardo = Math.max(0, (Date.now() - quando) / 1000);
      Array.from(suFine).forEach(f => { try { f({ ritardo, quando }); } catch (e) { console.error('fine recupero', e); } });
    }
    if (!t && fine && daFine() >= DIMENTICA) { fine = 0; mostrato = null; a.avvisa(); }
    // avviso chi guarda solo quando cambia la cifra
    const r = leggi(), firma = r.stato + r.secondi + '/' + r.daFine;
    if (firma !== mostrato) { mostrato = firma; a.avvisa(); }
    regola();
  }
  function regola() {
    const serve = !!(t && !t.pausedAt) || !!fine;
    if (serve && !battito) { scarto = Date.now() - performance.now(); battito = batteOgni(200, batti); }
    if (!serve && battito) { battito(); battito = null; }
  }
  function cambia() { mostrato = null; salva(); regola(); a.avvisa(); }
  const intero = s => { const n = Math.round(Number(s)); return isFinite(n) ? n : 0; };

  function avvia(secondi, nome, quando) {
    const s = Math.min(MASSIMO, intero(secondi));
    fine = 0;
    t = s > 0 ? { totalSeconds: s, startedAt: Math.min(Date.now(), quando || Date.now()), exerciseName: nome || '' } : null;
    cambia();
    if (t && restaMs() <= 0) batti();
  }
  function ferma() { t = null; fine = 0; cambia(); }
  function aggiungi(secondi) {
    const s = intero(secondi); if (!s) return;
    if (!t) { avvia(s, ''); return; }
    const resta = restaMs() / 1000, extra = Math.min(s, Math.floor(MASSIMO - resta));
    if (resta + extra <= 0) { ferma(); return; }
    t = Object.assign({}, t, { totalSeconds: t.totalSeconds + extra });
    cambia();
  }
  function pausa() { if (t && !t.pausedAt) { t = Object.assign({}, t, { pausedAt: Date.now() }); cambia(); } }
  function riprendi() {
    if (!t || !t.pausedAt) return;
    const n = Object.assign({}, t, { startedAt: t.startedAt + (Date.now() - t.pausedAt) }); delete n.pausedAt; t = n; cambia();
  }
  const alterna = () => { if (t && t.pausedAt) riprendi(); else pausa(); };

  // alla riapertura: un recupero ancora in corso riprende, uno già finito non suona in ritardo
  (function riparti() {
    const s = storage.get('activeTimer');
    if (!s || !(s.startedAt > 0) || !(s.totalSeconds > 0) || s.startedAt > Date.now() + 1000) { if (s) storage.set('activeTimer', null); return; }
    t = s;
    // finito mentre l'app era chiusa, o lasciato in pausa ore fa: si lascia perdere
    if (restaMs() <= 0 || (s.pausedAt && Date.now() - s.pausedAt > 3 * 3600000)) { t = null; storage.set('activeTimer', null); }
    regola();
  })();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') batti(); });

  return {
    leggi, avvia, ferma, aggiungi, pausa, riprendi, alterna,
    foto: () => ({ t: t ? Object.assign({}, t) : null, fine }),
    rimetti: f => { t = f && f.t ? Object.assign({}, f.t) : null; fine = (f && f.fine) || 0; if (t && restaMs() <= 0) { t = null; fine = 0; } cambia(); },
    suFine: f => { suFine.add(f); return () => { suFine.delete(f); }; },
    ascolta: a.ascolta, versione: a.versione
  };
})();
