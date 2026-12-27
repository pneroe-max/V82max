// ============================================================
// PALCO — fa muovere le figure. Un foglio da disegno solo, che va dove
// serve: chi arriva per ultimo se lo prende, l'altro resta fermo su
// un'immagine. Pelle e pose le calcola un filo a parte, così la pagina non
// si ferma mai; se il telefono non può disegnarle, restano le foto.
// ============================================================
function faiBottega3(pelle3, moti3) {
  let M = null;
  return d => {
    if (!M) M = pelle3.fai();
    if (d.tipo === 'pelle') return { nv: M.nv, tri: M.tri, uv: M.uv, lati: M.lati, pieghe: M.pieghe };
    const m = moti3.MOTI[d.nome], f = moti3.film(d.nome); f.pelle = pelle3.pose(M, f.pose); f.tinta = pelle3.tinta(M.A, m.primi, m.aiuti.concat(m.tengono || [])); delete f.pose; delete f.oss; return f;
  };
}
const palco3 = (() => {
  const TENUTI = 5, GIRO_INIZIO = 34, CALMA = 480; // un esercizio pronto pesa una decina di MB. La prima volta si aspetta che la pagina sia arrivata, poi si prepara il disegno
  let stato = 'spento', R = null, tela = null, M = null, lavora = null, qui = null, num = 0, raf = 0, prima = 0, ultimo = 0, sveglio = 0, occupato = 0;
  const film = new Map(), attese = new Map(), posti = [], senti = new Set(), rotti = new Set();
  const cambia = s => { stato = s; senti.forEach(f => f()); };
  // la finestra vince sempre sullo schermo piccolo, anche se il recupero parte dopo (da un avviso, dalla finestrella)
  const capo = () => { for (let i = posti.length - 1; i >= 0; i--) if (!posti[i].piccolo) return posti[i]; return posti[posti.length - 1]; };

  // ---------- il filo a parte ----------
  function inPagina() { // niente filo a parte (pagina chiusa in un riquadro): si calcola qui, un pezzo per volta
    if (lavora) { try { lavora.terminate(); } catch (e) { /* già chiuso */ } lavora = null; } if (!qui) qui = faiBottega3(faiPelle3(corpo3, MODELLO3), moti3);
    attese.forEach((a, id) => setTimeout(() => { if (!attese.has(id)) return; attese.delete(id); try { a.si(qui(a.d)); } catch (e) { a.no(e); } }, 16));
  }
  // se il filo a parte tace troppo a lungo si fa qui. Conta il silenzio, non il tempo dalla richiesta: chi lavora piano si lascia lavorare. App dietro o appena tornata: si ricomincia a contare
  let ATTESA = 15000, vigila = false, risposte = 0;
  function guardia() { if (vigila) return; vigila = true; const n = risposte, t = Date.now(); setTimeout(() => { vigila = false; if (qui || !attese.size) return; if (risposte !== n || document.hidden || Date.now() - t > ATTESA + 2000) guardia(); else inPagina(); }, ATTESA); }
  function chiedi(d) {
    return new Promise((si, no) => {
      const id = ++num; attese.set(id, { si, no, d }); if (qui) { inPagina(); return; }
      guardia();
      if (!lavora) {
        try {
          const cod = '"use strict";' + [faiCorpo3, faiPelle3, altreForme3, faiAttrezzi3, motiGambe, motiSpinte, motiTirate, motiBraccia, motiFamiglie, motiCurl, motiTricipiti, motiPetto, motiSpalle, motiSchiena, motiSquat, motiAnche, motiAddome, faiMoti3, faiBottega3].join('\n') + '\nconst c=faiCorpo3(),b=faiBottega3(faiPelle3(c,' + JSON.stringify(MODELLO3) + '),faiMoti3(c,faiAttrezzi3(c)));onmessage=e=>{let r;try{r=b(e.data)}catch(x){postMessage({id:e.data.id,errore:String(x)});return}postMessage({id:e.data.id,r},r.pelle?[r.pelle,r.tinta.buffer]:[r.pieghe.buffer])}';
          const url = URL.createObjectURL(new Blob([cod], { type: 'text/javascript' })); lavora = new Worker(url); setTimeout(() => URL.revokeObjectURL(url), 4000);
          lavora.onmessage = e => { risposte++; const a = attese.get(e.data.id); if (!a) return; attese.delete(e.data.id); if (e.data.errore) a.no(new Error(e.data.errore)); else a.si(e.data.r); }; lavora.onerror = e => { if (e && e.preventDefault) e.preventDefault(); inPagina(); };
        } catch (e) { inPagina(); return; }
      }
      lavora.postMessage(Object.assign({ id }, d));
    });
  }

  // ---------- si prepara una volta sola ----------
  // la scheda grafica ha perso tutto: se dopo cinque secondi con l'app davanti non è tornata, restano le foto
  const persa = () => setTimeout(() => { if (!R || !R.gl.isContextLost() || stato === 'no') return; if (document.hidden) persa(); else cambia('no'); }, 5000);
  function foglio() {
    if (!tela) {
      tela = document.createElement('canvas'); tela.setAttribute('aria-hidden', 'true');
      tela.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; persa(); });
      tela.addEventListener('webglcontextrestored', () => { try { R = scena3.crea(tela); } catch (e) { R = null; } if (!R) { cambia('no'); return; } posti.forEach(p => { p.sporco = true; }); cambia('prepara'); pronto(); });
    }
    try { R = scena3.crea(tela); } catch (e) { R = null; } return !!R;
  }
  function avvia() { if (stato !== 'spento') return; if (typeof WebGL2RenderingContext === 'undefined' || !foglio()) { cambia('no'); return; } cambia('prepara'); chiedi({ tipo: 'pelle' }).then(m => { M = m; pronto(); }, () => cambia('no')); }
  function pronto() {
    if (stato !== 'prepara' || !M) return; let ok = false; try { ok = R.pronta(); } catch (e) { cambia('no'); return; }
    if (!ok) { setTimeout(pronto, 24); return; } R.vesti(M); cambia('pronto'); sveglia();
  }
  function carica(nome) {
    if (stato === 'no') return; // non può disegnare: niente conti
    if (film.has(nome)) { const f = film.get(nome); film.delete(nome); film.set(nome, f); return; } if (attese.size && Array.from(attese.values()).some(a => a.d.nome === nome)) return;
    // un esercizio che non si calcola torna alla foto, gli altri restano. Si buttano i più vecchi, mai quelli in scena
    chiedi({ tipo: 'film', nome }).then(f => { film.set(nome, f); for (const n of Array.from(film.keys())) if (film.size > TENUTI && n !== nome && !posti.some(p => p.moto === n)) { if (R) R.lascia(film.get(n)); film.delete(n); } sveglia(); }, () => { rotti.add(nome); senti.forEach(f => f()); });
  }
  // prima che serva: chi entra in seduta trova la figura già pronta
  const scalda = nomi => { if (stato === 'no') return; avvia(); nomi.slice(0, TENUTI).forEach(carica); };

  // ---------- i posti ----------
  const colori = el => { const c = getComputedStyle(el), v = n => scena3.lin(c.getPropertyValue(n).trim()), fondo = v('--schermo'), testo = v('--sch-testo'); return { fondo, piano: fondo.map((x, i) => x + (testo[i] - x) * .042), tacca: v('--sch-testo2'), pelle: v('--fig-pelle'), forte: v('--arancio'), aiuto: v('--fig-aiuto') }; };
  function entra(el, o) {
    const m = MOTI[o.moto], p = Object.assign({ el, t: 0, v: 0, da: fxAcceso() ? GIRO_INIZIO : 0, vela: fxAcceso() ? 0 : 1, pausa: !fxAcceso(), carica: .6, piccolo: false, vede: true, w: 0, h: 0, sporco: true, col: colori(el), m }, o);
    p.az = m.vista.az;
    const c = capo(); posti.push(p); if (c && capo() !== c) fissa(c); if (stato === 'spento' && p.piccolo) setTimeout(() => { if (posti.includes(p)) { avvia(); carica(p.moto); } }, CALMA); else { avvia(); carica(p.moto); }
    const misura = () => { p.cw = el.clientWidth; p.ch = el.clientHeight; p.sporco = true; sveglia(); }; misura();
    if (typeof ResizeObserver !== 'undefined') { p.ro = new ResizeObserver(misura); p.ro.observe(el); }
    if (typeof IntersectionObserver !== 'undefined') { p.io = new IntersectionObserver(e => { p.vede = e[e.length - 1].isIntersecting; if (p.vede) { p.sporco = true; sveglia(); } }); p.io.observe(el); }
    sveglia(); return p;
  }
  // il posto che perde il foglio resta con l'ultima immagine
  function fissa(p) { if (!tela || tela.parentNode !== p.el || !p.w) return; const c = document.createElement('canvas'); c.width = tela.width; c.height = tela.height; if (disegna(p)) { c.getContext('2d').drawImage(tela, 0, 0); c.setAttribute('aria-hidden', 'true'); p.el.appendChild(c); p.ferma = c; } }
  function esce(p) { const i = posti.indexOf(p); if (i < 0) return; posti.splice(i, 1); if (p.ro) p.ro.disconnect(); if (p.io) p.io.disconnect(); if (tela && tela.parentNode === p.el) p.el.removeChild(tela); if (p.ferma) p.ferma.remove(); const c = capo(); if (c) { c.sporco = true; sveglia(); } }
  function sveglia() { if (!raf && capo()) { prima = 0; raf = requestAnimationFrame(giro); } }

  function giro(ora) {
    raf = 0; const p = capo(); if (!p || stato !== 'pronto') return; if (!film.has(p.moto)) { carica(p.moto); return; }
    // non si vede (scorso via, schermo ristretto): si aspetta senza disegnare
    if (!p.vede) return; if (p.nascosto && p.nascosto()) { clearTimeout(sveglio); sveglio = setTimeout(sveglia, 400); return; }
    // mentre gira una rotella la figura piccola sta ferma: il telefono pensa solo al dito
    if (p.piccolo && performance.now() < occupato) { clearTimeout(sveglio); sveglio = setTimeout(sveglia, 140); return; }
    if (prima && ora - ultimo < (p.piccolo ? 28 : 13)) { raf = requestAnimationFrame(giro); return; } // 60 disegni al secondo bastano, in piccolo 30: il telefono ne chiede 120
    const dt = prima ? Math.min(.12, (ora - prima) / 1000) : 0; prima = ultimo = ora;
    if (tela.parentNode !== p.el) { p.el.appendChild(tela); p.sporco = true; } if (p.ferma) { p.ferma.remove(); p.ferma = null; p.sporco = true; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5), w = Math.round(p.cw * dpr), h = Math.round(p.ch * dpr); if (!w || !h) return; if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } if (p.w !== w || p.h !== h) { p.w = w; p.h = h; p.sporco = true; }
    if (!p.pausa) { p.t += dt; p.sporco = true; }
    if (p.vela < 1) { p.vela = Math.min(1, p.vela + dt / .45); p.sporco = true; }
    if (p.da) { p.da = p.da < .05 ? 0 : p.da * Math.exp(-dt * 3.6); p.sporco = true; }
    if (p.v) { p.az -= p.v * dt; p.v = Math.abs(p.v) < 4 ? 0 : p.v * Math.exp(-dt * 4.5); p.sporco = true; if (p.suGiro) p.suGiro(p.az); }
    const f = moti3.fase(p.m, p.t); p.carica += (f.forza - p.carica) * Math.min(1, dt * 7); p.s = f.s; if (p.suFase) p.suFase(f);
    if (p.sporco) { disegna(p); p.sporco = false; }
    if (!p.pausa || p.v || p.da || p.vela < 1) raf = requestAnimationFrame(giro); else prima = 0;
  }
  // la distanza più corta da cui si vede tutta la corsa, girandola da qualunque parte: il centro resta fermo, cambiano altezza e distanza
  function inquadra(p, f, az, asp) {
    const chi = Math.round(az * 2) + '|' + asp.toFixed(3); if (p.inq && p.inq.f === f && p.inq.chi === chi) return p.inq;
    const G = Math.PI / 180, a = az * G, e = p.m.vista.el * G, T = Math.tan(scena3.CAMPO * G / 2), sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(e), ce = Math.cos(e), P = f.punti, mx = T * asp * (p.piccolo ? .97 : .95), su = T * (p.piccolo ? .97 : .74), giu = T * (p.piccolo ? .97 : .8), pt = [];
    const metti = (x, y, z, piano) => { const X = Math.abs(x * ca - z * sa), h = x * sa + z * ca; pt.push([X, y * ce - h * se, h * ce + y * se, piano]); };
    // in piccolo conta il corpo: gli attrezzi possono uscire un po' dai lati, le colonne non contano
    for (let i = 0; i < P.length; i += 4) { const t = p.piccolo ? P[i + 3] : 0, k = t ? .84 : 1; if (t < 2) metti((P[i] - f.centro[0]) * k, P[i + 1] * (t ? .95 : 1), (P[i + 2] - f.centro[1]) * k, 0); }
    metti(sa * f.raggio, 0, ca * f.raggio, 1); metti(ca * f.raggio * 1.13, 0, -sa * f.raggio * 1.13, 1); // il cerchio e, ai lati, le frecce
    let y0 = -.2, y1 = 2.2, D = 0, y = 0;
    for (let k = 0; k < 14; k++) { y = (y0 + y1) / 2; let alto = 0, basso = 0, largo = 0; for (const [X, Y, Z, pi] of pt) { const v = Y - y * ce, z = Z - y * se; largo = Math.max(largo, z + X / mx); if (v > 0) alto = Math.max(alto, z + v / su); else basso = Math.max(basso, z - v / (pi && !p.piccolo ? T * .79 : giu)); } D = Math.max(alto, basso, largo); if (alto > basso) y0 = y; else y1 = y; }
    return p.inq = { f, chi, y, dist: D };
  }
  function disegna(p) {
    const f = film.get(p.moto); if (!f) return false;
    const x = (p.s || 0) * f.passi, a = Math.min(f.passi - 1, Math.floor(x)), q = x - a, misto = (out, d, n) => { const i = a * n, j = i + n; for (let k = 0; k < n; k++) out[k] = d[i + k] + (d[j + k] - d[i + k]) * q; return out; };
    if (!p.cose || p.film !== f) { p.film = f; p.cose = f.cose.map(c => ({ nome: c.nome, lato: c.lato, davanti: c.davanti, t: new Float32Array(12) })); } p.cose.forEach((c, i) => misto(c.t, f.cose[i].t, 12));
    const az = p.az - p.da, q2 = inquadra(p, f, az, tela.width / tela.height);
    return R.disegna({ film: f, x, cose: p.cose, az, el: p.m.vista.el, mira: [f.centro[0], q2.y, f.centro[1]], dist: q2.dist, col: p.col, piano: f, carica: p.carica, vela: p.vela, piccolo: p.piccolo });
  }
  return {
    stato: () => stato, segui: f => { senti.add(f); return () => senti.delete(f); }, scalda, entra, esce, rotto: n => rotti.has(n),
    gira(p, gradi) { p.v = 0; p.az -= gradi + p.da; p.da = 0; p.sporco = true; if (p.suGiro) p.suGiro(p.az); sveglia(); },
    lancia(p, v) { p.v = fxAcceso() ? Math.max(-540, Math.min(540, v)) : 0; sveglia(); },
    pausa(p, si) { p.pausa = si; if (!si) sveglia(); }, aspetta() { occupato = performance.now() + 220; },
    prove: { film, posti, capo, attesa: ms => { ATTESA = ms; }, daSola: () => !!qui, tela: () => tela, disegna, sveglia, inquadra, R: () => R }
  };
})();

// che movimento ha un esercizio: quelli della scheda per nome (due esercizi possono avere lo stesso), gli altri si chiamano come lui. Quelli delle schede vecchie, se non hanno il loro, seguono il gemello
const MOTO_DI = {
  Barbell_Deadlift: 'stacco', mf_stacco_bo: 'stacco', Barbell_Full_Squat: 'squat', Barbell_Squat: 'squat', Front_Barbell_Squat: 'frontSquat', Romanian_Deadlift: 'staccoRumeno', Split_Squat_with_Dumbbells: 'affondoBulgaro', Barbell_Hip_Thrust: 'hipThrust', Seated_Leg_Curl: 'legCurlSeduto', Standing_Barbell_Calf_Raise: 'calfBilanciere', Standing_Dumbbell_Calf_Raise: 'calfManubri',
  'Barbell_Bench_Press_-_Medium_Grip': 'pancaPiana', 'Bench_Press_-_Powerlifting': 'pancaPiana', mf_panca_vol: 'pancaPiana', Incline_Dumbbell_Press: 'pancaInclinata', Low_Cable_Crossover: 'crociCavi', Standing_Military_Press: 'lentoPiedi', Dumbbell_Shoulder_Press: 'lentoManubri', Side_Lateral_Raise: 'alzateLaterali', 'One-Arm_Incline_Lateral_Raise': 'alzateInclinata',
  Bent_Over_Barbell_Row: 'rematoreBilanciere', 'Wide-Grip_Lat_Pulldown': 'latMachine', Pullups: 'trazioni', Dumbbell_Incline_Row: 'rematoreInclinata', Seated_Cable_Rows: 'rematoreCavi', 'Rope_Straight-Arm_Pulldown': 'pulldownTese', Face_Pull: 'facePull',
  'EZ-Bar_Curl': 'curlEZ', Incline_Dumbbell_Curl: 'curlInclinata', Hammer_Curls: 'martello', 'Triceps_Pushdown_-_Rope_Attachment': 'pushDown', Cable_Rope_Overhead_Triceps_Extension: 'frenchCavi', Standing_Dumbbell_Triceps_Extension: 'frenchManubrio', Reverse_Crunch: 'crunchInverso', Cable_Crunch: 'crunchCavi', Rope_Crunch: 'crunchCavi', sl_6: 'calfManubri'
};
const motoDi = ex => { const id = ex && ex.id, t = BUILTIN_TWIN[id], m = MOTO_DI[id] || (MOTI[id] ? id : MOTO_DI[t] || t); return m && MOTI[m] && !palco3.rotto(m) ? m : null; };
const NOMI_FIGURA = { glutei: 'glutei', medio: 'medio gluteo', femorali: 'femorali', quadricipiti: 'quadricipiti', adduttori: 'adduttori', polpacci: 'polpacci', tibiali: 'tibiali', lombari: 'lombari', addome: 'addome', obliqui: 'obliqui', petto: 'petto', dorsali: 'gran dorsale', schiena: 'alta schiena', trapezi: 'trapezi', spallaA: 'deltoide anteriore', spallaL: 'deltoide laterale', spallaP: 'deltoide posteriore', bicipiti: 'bicipiti', brachiale: 'brachiale', tricipiti: 'tricipiti', avambracci: 'avambracci', soleo: 'soleo', peronei: 'peronei', tensore: 'tensore della fascia', sartorio: 'sartorio', dentato: 'dentato', collo: 'muscoli del collo' };
// chi tiene fermo il resto lavora senza accorciarsi: si colora come chi aiuta, ma nella legenda sta in una voce sola
const chiAiuta = m => { const l = m.aiuti.map(x => NOMI_FIGURA[x] || x).concat(m.tengono ? [m.chi || 'chi tiene fermo il busto'] : []); return elencoMuscoli(l); };
const elencoMuscoli = l => { const n = l.map(m => NOMI_FIGURA[m] || m); return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n[0] || ''; };
