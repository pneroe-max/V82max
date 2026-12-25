// ============================================================
// FINESTRELLA — lo schermo dello strumento che si stacca dall'app
// e resta sopra le altre. Due strade, sceglie da sé:
//  · computer: una finestra vera, con tutti i tasti (Document PiP);
//  · telefono: un video disegnato da noi. Android gli mette sopra tre
//    tasti fissi, e li usiamo così: ⏮ +30 s · ⏯ pausa · ⏭ serie fatta.
// Il video è muto e non ha traccia audio: la musica degli altri va avanti.
// ============================================================

// ---------- il bilanciere carico: stessa geometria per la pagina (SVG) e per il video ----------
function pianoBilanciere(r, W, H) {
  if (!r || r.err) return [];
  const cy = H / 2, s = H / 112, out = [{ x: 0, y: cy - 2 * s, w: W, h: 4 * s, cl: 'asta' }];
  const dischi = []; r.lista.forEach(x => { for (let i = 0; i < x.n; i++) dischi.push(x.d); });
  const spazio = 2 * s, largo = dischi.reduce((a, d) => a + d.w * 1.5 * s + spazio, 0), max = W * 0.36, k = largo > max ? max / largo : 1;
  let x = W * 0.16;
  out.push({ x: x - 7 * s, y: cy - 9 * s, w: 5 * s, h: 18 * s, cl: 'asta' }, { x: W - x + 2 * s, y: cy - 9 * s, w: 5 * s, h: 18 * s, cl: 'asta' });
  // il disco più grande sta verso il centro, gli altri verso fuori
  let dentro = Math.max(W * 0.2, W * 0.5 - max - W * 0.06) + Math.min(largo, max);
  dischi.forEach(d => { const w = d.w * 1.5 * s * k, h = d.h * s; out.push({ x: dentro - w, y: cy - h / 2, w, h, cl: 'd' + String(d.kg).replace('.', '_') }, { x: W - dentro, y: cy - h / 2, w, h, cl: 'd' + String(d.kg).replace('.', '_') }); dentro -= w + spazio * k; });
  return out;
}

const CIFRE = "'Roboto Mono', 'Droid Sans Mono', 'Cascadia Mono', Consolas, monospace";
const TESTI = "system-ui, Roboto, 'Segoe UI', sans-serif";
// disegna il quadro su una tela: usato dalla finestrella video
function disegnaSchermo(c, W, H, q, col, extra) {
  const x = extra || {}, M = Math.round(W * 0.045);
  const scrivi = (testo, px, py, dim, o) => {
    const f = o || {}, fam = f.testo ? TESTI : CIFRE, peso = f.peso || 400; let d = dim;
    c.font = peso + ' ' + d + 'px ' + fam;
    const largo = c.measureText(testo).width, max = f.max || W;
    if (largo > max) {
      if (f.taglia) { let t = testo; while (t.length > 1 && c.measureText(t + '…').width > max) t = t.slice(0, -1); testo = t.trim() + '…'; }
      else { d = Math.floor(d * max / largo); c.font = peso + ' ' + d + 'px ' + fam; }
    }
    c.fillStyle = f.colore || col.testo; c.textAlign = f.allinea || 'left'; c.textBaseline = 'alphabetic'; c.fillText(testo, px, py);
    return c.measureText(testo).width;
  };
  // le cifre grandi: virgola e due punti occupano poco, così i numeri vengono più grandi
  const cifre = (testo, xc, yc, dim, max, colore) => {
    const segni = String(testo).split(''), stretto = s => /[,.:]/.test(s) ? .54 : s === '+' ? .8 : 1; let d = dim;
    c.font = '400 ' + d + 'px ' + CIFRE; let u = c.measureText('0').width; const quanti = segni.reduce((a, s) => a + stretto(s), 0);
    if (u * quanti > max) { d = Math.floor(d * max / (u * quanti)); c.font = '400 ' + d + 'px ' + CIFRE; u = c.measureText('0').width; }
    const py = yc + d * .36; let px = xc - u * quanti / 2; c.fillStyle = colore; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    segni.forEach(s => { const w = u * stretto(s); c.fillText(s, px + w / 2, py); px += w; });
    return { largo: u * quanti, py };
  };
  const via = q.fase === 'via', acceso = via && !x.spento;
  const sfondo = x.detto ? col.testo : acceso ? col.arancio : col.schermo, sopra = x.detto ? col.schermo : acceso ? col.suArancio : col.testo;
  c.fillStyle = sfondo; c.fillRect(0, 0, W, H);

  if (x.detto) {
    scrivi(x.detto, W / 2, H * 0.56, H * 0.36, { colore: sopra, allinea: 'center', max: W - 2 * M });
    scrivi(x.dettoSotto || '', W / 2, H * 0.82, H * 0.1, { colore: sopra, allinea: 'center', max: W - 2 * M });
    return;
  }
  // riga in alto: quale serie · con che carico
  const alto = q.fase === 'pausa' ? 'IN PAUSA' : (q.corta || q.serie).toUpperCase();
  const tenue = acceso ? col.suArancio : col.testo2;
  scrivi(alto, M, H * 0.155, H * 0.115, { colore: q.fase === 'pausa' ? col.giallo : tenue, max: W * 0.43 });
  scrivi(q.fase !== 'serie' ? q.breve || q.carico : q.unita === 'kg' ? '× ' + q.rep : '', W - M, H * 0.155, H * 0.115, { colore: tenue, allinea: 'right', max: W * 0.46 });

  // il numero che conta
  if (q.unita) {
    const uni = H * 0.13; c.font = '400 ' + uni + 'px ' + CIFRE; const lk = c.measureText(q.unita).width + W * 0.02;
    const { largo, py } = cifre(q.grande, (W - lk) / 2, H * 0.45, H * 0.6, W - 2 * M - lk, sopra);
    scrivi(q.unita, (W - lk) / 2 + largo / 2 + W * 0.02, py, uni, { colore: col.testo2 });
  } else cifre(q.grande, W / 2, H * (via ? 0.49 : 0.44), H * (via ? 0.62 : 0.66), W - 1.4 * M, q.fase === 'pausa' ? col.testo2 : q.quasi ? col.arancio : sopra);

  // sotto: il righello del recupero, o il bilanciere carico
  const y = H * 0.735, h = H * 0.085, n = 48, passo = (W - 2 * M) / n;
  if (q.fase === 'recupero' || q.fase === 'pausa') {
    const pieni = Math.ceil(q.frazione * n);
    for (let i = 0; i < n; i++) { c.fillStyle = i < pieni ? (q.fase === 'pausa' ? col.testo2 : q.quasi ? col.arancio : col.testo) : col.linea; c.fillRect(M + i * passo, y, passo * 0.55, h); }
  } else if (q.fase === 'serie' && q.dischi && !q.dischi.err) {
    c.save(); c.translate(M, y - H * 0.02); pianoBilanciere(q.dischi, W - 2 * M, H * 0.13).forEach(r => { c.fillStyle = r.cl === 'asta' ? col.testo2 : col[r.cl]; c.fillRect(r.x, r.y, Math.max(2, r.w), r.h); }); c.restore();
  } else if (q.fase === 'serie' || q.fase === 'finita') {
    const tot = Math.max(1, q.tot), w = Math.min(W * 0.12, (W - 2 * M) / tot);
    if (tot <= 10) for (let i = 0; i < tot; i++) { c.fillStyle = i < q.fatte ? col.testo : col.linea; c.fillRect(M + i * w, y, w - 8, h); }
  }
  // in fondo: l'esercizio. Appena aperta, per qualche secondo, che cosa fanno i tre tasti
  if (x.guida) {
    [['+30 s', 0.2], ['pausa', 0.5], ['serie fatta', 0.8]].forEach(([t, px]) => scrivi(t, W * px, H * 0.945, H * 0.088, { testo: true, peso: 500, allinea: 'center', colore: acceso ? sopra : col.testo, max: W * 0.36 }));
  } else scrivi(q.nome, via ? W / 2 : M, H * 0.945, H * 0.108, { testo: true, peso: 500, colore: sopra, max: W - 2 * M, taglia: true, allinea: via ? 'center' : 'left' });
}

const finestrella = (() => {
  const a = creaAscolto(), W = 960, H = 600;
  let modo = null;             // null | 'apre' | 'video' | 'documento'
  let doc = null, tela = null, video = null, flusso = null, colori = null, batte = null, ferma = null;
  let firma = '', apertaDa = 0, detto = null, dettoFino = 0, errore = null;

  const haDocumento = () => !!window.documentPictureInPicture && typeof window.documentPictureInPicture.requestWindow === 'function';
  const haVideo = () => { try { return !!document.pictureInPictureEnabled && 'requestPictureInPicture' in HTMLVideoElement.prototype && 'captureStream' in HTMLCanvasElement.prototype; } catch (e) { return false; } };
  const puo = () => haDocumento() || haVideo();
  const aperta = () => modo === 'video' || modo === 'documento';

  function leggiColori() {
    const st = getComputedStyle(document.documentElement), v = n => st.getPropertyValue(n).trim() || '#888';
    const o = { schermo: v('--schermo'), testo: v('--sch-testo'), testo2: v('--sch-testo2'), linea: v('--sch-linea'), arancio: v('--arancio'), suArancio: v('--su-arancio'), giallo: v('--giallo') };
    DISC.forEach(d => { const k = 'd' + String(d.kg).replace('.', '_'); o[k] = v('--' + k); });
    return o;
  }
  // ---------- computer: finestra vera ----------
  async function apriDocumento() {
    const w = await window.documentPictureInPicture.requestWindow({ width: 340, height: 300 });
    const st = w.document.createElement('style');
    st.textContent = Array.from(document.querySelectorAll('head style')).map(x => x.textContent).join('\n');
    w.document.head.appendChild(st);
    w.document.title = 'V8 Tracker'; w.document.documentElement.lang = 'it';
    Object.assign(w.document.documentElement.dataset, document.documentElement.dataset);
    w.document.body.className = 'fin-corpo';
    w.addEventListener('pagehide', () => { if (doc === w) { doc = null; modo = null; a.avvisa(); } });
    doc = w; modo = 'documento'; a.avvisa();
  }

  // ---------- telefono: video disegnato ----------
  function monta() {
    tela = document.createElement('canvas'); tela.width = W; tela.height = H; tela.className = 'fin-nascosta'; tela.setAttribute('aria-hidden', 'true');
    video = document.createElement('video'); video.muted = true; video.defaultMuted = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.className = 'fin-nascosta'; video.setAttribute('aria-hidden', 'true'); video.tabIndex = -1;
    document.body.appendChild(tela); document.body.appendChild(video);
    colori = leggiColori(); firma = ''; disegna();
    flusso = tela.captureStream(); video.srcObject = flusso;
    video.addEventListener('leavepictureinpicture', smonta);
  }
  const inPausa = () => tempo.leggi().stato === 'pausa';
  const metadati = () => new Promise((ok, no) => {
    if (video.readyState >= 1) { ok(); return; }
    const t = setTimeout(() => no(new Error('il video non parte')), 2500);
    video.addEventListener('loadedmetadata', () => { clearTimeout(t); ok(); }, { once: true });
    setTimeout(() => { firma = ''; if (tela) disegna(); }, 60);   // un secondo fotogramma, se il primo è andato perso
  });
  async function apriVideo() {
    monta();
    const mio = video, parte = video.play(); parte.catch(() => {});
    await metadati();
    // se il telefono non risponde non si resta appesi; se risponde tardi la finestrella si richiude
    await new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error('nessuna risposta')), 4000);
      mio.requestPictureInPicture().then(() => { clearTimeout(t); if (video === mio) ok(); else document.exitPictureInPicture().catch(() => {}); }, e => { clearTimeout(t); no(e); });
    });
    modo = 'video'; apertaDa = Date.now(); firma = '';
    tasti(true);
    batte = setInterval(passo, 200); passo(); a.avvisa();
  }
  function smonta() {
    clearInterval(batte); clearTimeout(ferma); batte = null;
    tasti(false);
    try { if (flusso) flusso.getTracks().forEach(t => t.stop()); } catch (e) {}
    if (video) { video.removeEventListener('leavepictureinpicture', smonta); try { video.pause(); } catch (e) {} video.srcObject = null; video.remove(); }
    if (tela) tela.remove();
    tela = video = flusso = null;
    if (modo === 'video' || modo === 'apre') { modo = null; a.avvisa(); }
  }
  // i tre tasti che il telefono mette sopra il video
  function tasti(si) {
    const ms = navigator.mediaSession; if (!ms) return;
    const metti = (n, f) => { try { ms.setActionHandler(n, si ? f : null); } catch (e) {} };
    metti('previoustrack', () => { tempo.aggiungi(30); passo(); });
    metti('play', () => { if (tempo.leggi().stato === 'pausa') tempo.riprendi(); passo(); });
    metti('pause', () => { const st = tempo.leggi().stato; if (st === 'corre') tempo.pausa(); else if (st === 'pausa') tempo.riprendi(); else dillo('FERMO', 'nessun recupero in corso'); passo(); });
    metti('nexttrack', () => serie());
    try { if (typeof MediaMetadata !== 'undefined') ms.metadata = si ? new MediaMetadata({ title: 'Recupero', artist: 'V8 Tracker' }) : null; } catch (e) {}
  }
  function serie() {
    const p = (viva.vista() || {}).prossima;
    if (!p) { dillo('FINITA', 'chiudi la seduta nell\'app'); passo(); return; }
    const scritto = numeriBlocco(p.b, p.k);
    if (viva.serieFatta(false)) { dillo('FATTA', nomeSerie(p.b, p.k) + ' · ' + scritto); passo(); }
  }
  function dillo(t, sotto) { detto = [t, sotto || '']; dettoFino = Date.now() + 1100; }
  function disegna() {
    const q = quadro(viva.vista(), tempo.leggi()), ora = Date.now();
    const parla = detto && ora < dettoFino ? detto : null;
    const spento = q.fase === 'via' && q.daFine < 4 && Math.floor(ora / 500) % 2 === 1;
    const guida = modo === 'apre' || ora - apertaDa < 6000;
    const f = JSON.stringify([q.fase, q.grande, q.serie, q.tot, q.fatte, q.carico, q.nome, Math.ceil(q.frazione * 48), spento, guida, parla]);
    if (f === firma) return false;
    firma = f;
    disegnaSchermo(tela.getContext('2d'), W, H, q, colori, { spento, guida, detto: parla && parla[0], dettoSotto: parla && parla[1] });
    return true;
  }
  // un giro: se il disegno cambia lo manda al video. Il simbolo ▶/⏸ segue il video vero,
  // quindi in pausa si fa vedere l'ultimo fotogramma e poi il video si ferma davvero
  function passo() {
    if (!video || !tela) return;
    const v = viva.vista(); if (!v || v.completata) { chiudi(); return; }
    const vuole = inPausa();
    if (video.paused) {
      if (vuole) {
        const prima = firma; if (!disegna()) return;
        firma = prima; video.play().then(() => { if (!tela) return; firma = ''; disegna(); fermaTraPoco(); }).catch(() => {});
        return;
      }
      video.play().then(() => { if (tela) { firma = ''; disegna(); } }).catch(() => {});
      return;
    }
    const cambiato = disegna();
    if (vuole && (cambiato || !ferma)) fermaTraPoco();
    if (!vuole && ferma) { clearTimeout(ferma); ferma = null; }
  }
  function fermaTraPoco() { clearTimeout(ferma); ferma = setTimeout(() => { ferma = null; if (video && inPausa()) video.pause(); }, 350); }

  // ---------- apri e chiudi: apri va chiamata da un tocco ----------
  async function apri() {
    if (modo) return aperta();
    errore = null; modo = 'apre'; a.avvisa();
    try {
      if (haDocumento()) { try { await apriDocumento(); return true; } catch (e) { if (!haVideo()) throw e; } }
      if (!haVideo()) throw new Error('manca');
      await apriVideo(); return true;
    } catch (e) {
      smonta(); modo = null;
      errore = e && e.name === 'NotAllowedError' ? 'La finestrella non si è aperta: riprova. Se non va, consenti «Picture-in-picture» al browser nelle impostazioni del telefono.' : 'Questo browser non apre la finestrella.';
      a.avvisa(); return false;
    }
  }
  function chiudi() {
    if (doc) { const w = doc; doc = null; modo = null; try { w.close(); } catch (e) {} a.avvisa(); return; }
    if (video && document.pictureInPictureElement === video) { document.exitPictureInPicture().catch(() => smonta()); return; }
    smonta();
  }
  // la seduta è finita o non c'è più: la finestrella si chiude da sola
  viva.ascolta(() => { if (modo === 'documento') { const v = viva.vista(); if (!v || v.completata) chiudi(); } });
  return { puo, haDocumento, haVideo, apri, chiudi, aperta, modo: () => modo, doc: () => doc, errore: () => errore, scordaErrore: () => { errore = null; a.avvisa(); }, ascolta: a.ascolta, versione: a.versione, _video: () => video, _tela: () => tela };
})();
