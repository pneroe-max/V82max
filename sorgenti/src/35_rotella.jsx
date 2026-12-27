// ============================================================
// ROTELLA — la scelta sta ferma al centro, sono i numeri a scorrere.
// Una ruota a 14 lati vista di fronte: sette facce per volta, più strette
// e più scure verso i bordi. Le facce sono nove e si riciclano; mentre
// gira si spostano direttamente, senza ridisegnare la pagina.
// Il movimento è suo e non del browser: lo scorrimento del telefono con un
// colpetto salta dieci numeri, qui l'attrito è quello di una manopola.
// ============================================================
const LATO = Math.PI / 7, MEZZO = Math.PI / 2, FACCE = 9, GIU = FACCE >> 1;
const SLANCIO = .12;      // quanti secondi di corsa restano dopo aver alzato il dito
const VELOCE = 6000;      // px al secondo: oltre non conta

function creaRuota(inizio) {
  let el = null, sopra = null, facce = [], R = 0, p = 1, w0 = 1, larga = 0;
  let u = inizio, v = 0;                                  // dov'è e quanto corre, in scatti
  let i = inizio, meta = inizio, atteso = inizio;         // scatto al centro, dove sta andando, quello salvato
  let giro = 0, suo = false, girata = false, lancio = false; // animazione in corso; la muove chi usa l'app; ha cambiato numero; va avanti da sola dopo il dito
  let dito = null, salta = false;
  const r = { voci: [], testo: String, segna: null, gira: null, centro: null };
  const tra = k => Math.max(0, Math.min(r.voci.length - 1, k));

  function disegna() {
    const c = Math.round(u);
    for (let k = c - GIU; k <= c + GIU; k++) {
      const f = facce[((k % FACCE) + FACCE) % FACCE], d = k - u, a = Math.max(-MEZZO, (d - .5) * LATO), b = Math.min(MEZZO, (d + .5) * LATO);
      if (f.k !== k || f.voci !== r.voci || f.segna !== r.segna) { // la faccia ricomincia dall'altra parte con un numero nuovo
        const c2 = k >= 0 && k < r.voci.length; f.k = k; f.voci = r.voci; f.segna = r.segna;
        const t = c2 ? r.testo(r.voci[k]) : ''; f.num.textContent = t; f.el.className = 'rot-f' + (c2 ? (r.segna && r.segna(r.voci[k]) ? ' bersaglio' : '') + (t.length > 5 ? ' lungo' : '') : ' fuori');
      }
      if (b <= a) { f.el.style.visibility = 'hidden'; continue; }
      const x = R * Math.sin(a), w = R * Math.sin(b) - x, q = Math.max(0, 1 - Math.abs(d)), z = q * q * (3 - 2 * q);
      f.el.style.visibility = 'visible'; f.el.style.transform = 'translateX(' + x.toFixed(2) + 'px) scaleX(' + (w / w0).toFixed(4) + ')';
      f.num.style.transform = 'translateY(' + (-.4375 * z).toFixed(3) + 'rem) scale(' + (.74 + .26 * z).toFixed(3) + ')';
      f.num.style.opacity = Math.max(0, Math.min(1, w / w0 * 3 - .9)).toFixed(3); f.ombra.style.opacity = ((1 - Math.cos(d * LATO)) * .7).toFixed(3);
    }
  }
  function muovi(n) {
    palco3.aspetta(); u = n; const c = tra(Math.round(u));
    if (c !== i) { i = c; if (suo) { girata = true; vibra(8); r.gira(r.voci[c], false); } }
    disegna();
  }
  function ferma() {
    const detto = suo && (girata || i !== atteso); giro = 0; v = 0; suo = girata = lancio = false;
    if (detto) r.gira(r.voci[i], true);
  }
  // va allo scatto k e ci entra come in una tacca: una molla che non rimbalza, partendo dalla velocità che ha
  function corri(k, v0, mio, lanciata) {
    cancelAnimationFrame(giro); meta = k; suo = mio; lancio = !!lanciata;
    const D = Math.abs(k - u), verso = Math.sign(k - u) || Math.sign(v0) || 1, W = 15 - Math.min(5, D) * .8, lim = W * (D + .33);
    v = verso * Math.max(-lim, Math.min(lim, v0 * verso));
    if (!fxAcceso() || (D < .004 && Math.abs(v) < .1)) { muovi(k); ferma(); return; }
    const A = u - k, B = v + W * A, t0 = performance.now();
    const passo = t => {
      const s = Math.max(0, t - t0) / 1000, e = Math.exp(-W * s), x = (A + B * s) * e; v = (B - W * (A + B * s)) * e;
      if (Math.abs(x) < .004 && Math.abs(v) < .1) { muovi(meta); ferma(); return; }
      giro = requestAnimationFrame(passo); muovi(meta + x);
    };
    giro = requestAnimationFrame(passo);
  }
  // il numero nuovo arriva da fuori (serie dopo, scritto a mano, annulla). altra = adesso la ruota è di un'altra serie: quello che le restava da girare non vale
  r.vaiA = (k, prima, subito, altra) => {
    atteso = k; if (!el) { u = i = meta = k; return; }
    if (altra) { if (dito) salta = true; dito = null; suo = girata = lancio = false; } // e il dito che era giù, alzandosi, non sceglie
    if (subito) { cancelAnimationFrame(giro); giro = 0; v = 0; suo = girata = lancio = false; u = i = meta = k; if (dito) dito.u = k; disegna(); return; } // scritto a mano: al centro c'era già
    if (prima && prima !== r.voci) { const n = r.voci.indexOf(prima[i]) - i; if (n && n >= -i) { u += n; i += n; meta += n; if (dito) dito.u += n; } } // si è aggiunto un numero alla ruota: quello al centro non si muove
    if ((dito && dito.mosso) || (giro && (suo ? k === i : k === meta))) { disegna(); return; } // la sta girando il dito: il numero la segue, non la guida
    if (!giro && k === i) { u = meta = k; disegna(); return; }
    corri(k, giro ? v : 0, false);
  };
  // la sposta chi la usa: tocco su un numero, tasti freccia
  const scegli = k => { k = tra(k); if (k !== meta || giro) corri(k, giro ? v : 0, true); };

  function giu(e) {
    if (e.button || !e.isPrimary) return; salta = false;
    const campo = document.activeElement; if (campo && campo !== sopra && el.contains(campo)) campo.blur(); // stavi scrivendo: si parte da quello che hai scritto
    dito = { id: e.pointerId, x: e.clientX, y: e.clientY, u, mosso: false, passi: [[e.timeStamp, e.clientX]], presa: lancio };
    if (lancio) { cancelAnimationFrame(giro); giro = 0; v = 0; } // correva: il dito la ferma
  }
  function mossa(e) {
    if (!dito || e.pointerId !== dito.id) return; const x = e.clientX;
    if (e.pointerType === 'mouse' && !e.buttons) { dito = null; return; } // tasto lasciato fuori dalla ruota
    if (!dito.mosso) {
      const dx = Math.abs(x - dito.x); if (dx < 5 || dx <= Math.abs(e.clientY - dito.y)) return; // più in su o in giù che di lato: sta scorrendo la pagina
      cancelAnimationFrame(giro); giro = 0; dito.mosso = true; dito.x += Math.sign(x - dito.x) * 5; dito.u = u; // la soglia si toglie, il resto è già corsa: se la pagina era occupata il primo movimento arriva lungo
      suo = true; lancio = false;
      try { sopra.setPointerCapture(e.pointerId); } catch (err) {}
    }
    dito.passi.push([e.timeStamp, x]); while (dito.passi.length > 2 && e.timeStamp - dito.passi[0][0] > 90) dito.passi.shift();
    const n = dito.u - (x - dito.x) / p, fine = r.voci.length - 1; // oltre l'ultimo numero cede appena
    muovi(n < 0 ? Math.max(-.4, n * .3) : n > fine ? Math.min(fine + .4, fine + (n - fine) * .3) : n);
  }
  function su(e) {
    if (!dito || e.pointerId !== dito.id) return; const d = dito; dito = null;
    if (!d.mosso) { if (d.presa) { salta = true; corri(tra(Math.round(u)), 0, true); } return; }
    salta = true; const a = d.passi[0], b = d.passi[d.passi.length - 1], dt = b[0] - a[0];
    const px = e.type === 'pointerup' && dt > 0 && e.timeStamp - b[0] < 60 ? Math.max(-VELOCE, Math.min(VELOCE, (b[1] - a[1]) / dt * 1000)) : 0, v0 = -px / p;
    corri(tra(Math.round(u + v0 * SLANCIO)), v0, true, true);
  }
  // il telefono crede di aver lanciato uno scorrimento e per un secondo ingoia i tocchi, anche quelli su «Serie fatta»: glielo si toglie
  const mio = e => { if (dito && dito.mosso && e.cancelable) e.preventDefault(); };
  function tocca(e) {
    if (salta) { salta = false; return; }
    const b = el.getBoundingClientRect(), s = Math.max(-1, Math.min(1, (e.clientX - b.left - b.width / 2) / R)), d = Math.round(Math.asin(s) / LATO);
    if (d) scegli(meta + d); else if (!giro && r.centro) r.centro(r.voci[i]);
  }
  function tasti(e) {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5, Home: -1e4, End: 1e4 }[e.key];
    if (d) { e.preventDefault(); scegli(meta + d); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (r.centro) r.centro(r.voci[i]); }
  }

  r.monta = nodo => {
    el = nodo; sopra = el.querySelector('.rot-dito'); facce = Array.from(el.querySelectorAll('.rot-f')).map(f => ({ el: f, num: f.firstElementChild, ombra: f.lastElementChild, k: null }));
    const misura = () => {
      const W = el.clientWidth; if (!W || W === larga) return; larga = W; R = W / 2; p = R * LATO; w0 = 2 * R * Math.sin(LATO / 2);
      el.style.setProperty('--faccia', w0.toFixed(2) + 'px'); disegna();
    };
    misura();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(misura); if (ro) ro.observe(el);
    // l'app va dietro mentre gira: arriva subito, se no finirebbe di girare (e di scrivere) al ritorno
    const via = () => { if (document.visibilityState === 'hidden' && giro) { cancelAnimationFrame(giro); muovi(meta); ferma(); } };
    document.addEventListener('visibilitychange', via);
    const ascolta = [['pointerdown', giu], ['pointermove', mossa], ['pointerup', su], ['pointercancel', su], ['click', tocca], ['keydown', tasti]];
    ascolta.forEach(([n, f]) => sopra.addEventListener(n, f)); sopra.addEventListener('touchmove', mio, { passive: false });
    return () => { // se la pagina cambia mentre gira, vale il numero che c'era al centro: è già scritto, non si riscrive (sotto potrebbe esserci già un'altra seduta)
      ascolta.forEach(([n, f]) => sopra.removeEventListener(n, f)); sopra.removeEventListener('touchmove', mio, { passive: false }); document.removeEventListener('visibilitychange', via); if (ro) ro.disconnect(); cancelAnimationFrame(giro);
      giro = 0; suo = girata = lancio = false; dito = null; el = null; larga = 0;
    };
  };
  return r;
}

// voci = i numeri in ordine; indice = quello al centro; segna = quali sono nell'obiettivo; scelta = no se è solo una proposta che non si salva;
// di = di quale serie sono; scritti = quante volte l'hai scritto a mano (quando cresce la ruota si mette lì di colpo, senza girare)
function Rotella({ voci, indice, testo = String, segna, sotto, scelta = true, di = 0, scritti = 0, etichetta, onGira, onCentro, children }) {
  const radice = useRef(null), ruota = useRef(null), prima = useRef({ voci, scritti, di });
  if (!ruota.current) ruota.current = creaRuota(indice);
  const r = ruota.current; r.voci = voci; r.testo = testo; r.segna = segna; r.gira = onGira; r.centro = onCentro;
  useLayoutEffect(() => r.monta(radice.current), []);
  useLayoutEffect(() => { const q = prima.current; prima.current = { voci, scritti, di }; r.vaiA(indice, q.voci, q.scritti !== scritti, q.di !== di); }, [indice, voci, segna, scritti, di]);
  const facce = useMemo(() => Array.from({ length: FACCE }, (_, k) => <div key={k} className="rot-f"><b className="mono" /><s /></div>), []);
  return (
    <div className={cx('rotella', !scelta && 'proposta')} ref={radice}>
      <div className="rot-ruota" aria-hidden="true">{facce}</div>
      <div className="rot-dito" role="slider" tabIndex={0} aria-label={etichetta} aria-valuemin={voci[0]} aria-valuemax={voci[voci.length - 1]} aria-valuenow={voci[indice]} aria-valuetext={testo(voci[indice]) + (sotto ? ', ' + sotto : '')} />
      <div className="rot-mira" aria-hidden="true"><span>{sotto}</span></div>
      {children}
    </div>
  );
}
