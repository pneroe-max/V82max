// ============================================================
// PEZZI CONDIVISI — tutte le schermate sono fatte solo con questi.
// L'aspetto sta in style.css: qui niente colori né misure.
// ============================================================
const { useMemo, useLayoutEffect } = React;
const cx = (...a) => a.filter(Boolean).join(' ');

// ---------- numeri all'italiana ----------
const num = (v, dec = 1) => {
  if (v == null || v === '' || isNaN(Number(v))) return '—';
  const [i, d] = Math.abs(Number(v)).toFixed(dec).split('.');
  return (Number(v) < 0 && Number(Math.abs(v).toFixed(dec)) > 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
};
const intero = v => num(v, 0);
const _kg = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); // uno solo: rifarlo ogni volta costa più del resto della pagina
const kg = v => (v == null || v === '' || isNaN(Number(v))) ? '—' : _kg.format(Number(v));
const conSegno = (v, dec = 1) => (v > 0 ? '+' : '') + num(v, dec);
const decKg = d => { const c = Math.round(Math.abs(d) * 100); return c % 100 === 0 ? 0 : c % 10 === 0 ? 1 : 2; }; // 2 · 2,5 · 1,25
const quanti = (n, uno, tanti) => n + ' ' + (n === 1 ? uno : tanti);
const giorniFa = n => n === 0 ? 'Oggi' : n === 1 ? 'Ieri' : n + ' giorni fa';
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// ---------- focus blur: la misura scorre, le scritte si mettono a fuoco ----------
// Parte solo quando cambiano i tasti, mai quando cambia una cifra. Si spegne in Impostazioni › Generale.
const FX_MS = 280, FX_EASE = 'cubic-bezier(.2,.8,.2,1)';
const fxAcceso = () => { try { return document.documentElement.dataset.fx !== 'no' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const fxFuoco = figli => Array.from(figli).forEach(b => { if (b.animate) b.animate([{ filter: 'blur(5px)', opacity: .25 }, { filter: 'blur(0)', opacity: 1 }], { duration: FX_MS, easing: FX_EASE }); });
const fxFirma = el => Array.from(el.children).map(b => (b.getAttribute('aria-label') || b.textContent || '').replace(/\d+(?:[.,:]\d+)*/g, '#')).join('|');
function fxGuarda(el) {
  let firma = fxFirma(el), pieno = el.children.length > 0;
  const mo = new MutationObserver(() => {
    const n = fxFirma(el); if (n === firma) return;
    const mostra = pieno && el.children.length > 0; firma = n; pieno = el.children.length > 0;
    if (mostra && fxAcceso()) fxFuoco(el.children);
  });
  mo.observe(el, { childList: true, subtree: true, characterData: true });
  return () => mo.disconnect();
}
// una fila di tasti che si mette a fuoco quando cambia
function Fuoco({ className, children, ...altro }) {
  const el = useRef(null);
  useEffect(() => fxGuarda(el.current), []);
  return <div ref={el} className={className} {...altro}>{children}</div>;
}

// ---------- cifre a larghezza fissa: virgola, punto e due punti occupano meno ----------
function Cifre({ t }) {
  return <React.Fragment>{String(t).split(/([,.:+])/).map((p, i) => /^[,.:+]$/.test(p) ? <span key={i} className={p === '+' ? 'cif-piu' : 'cif-p'}>{p}</span> : p)}</React.Fragment>;
}

// ---------- stato: quadratino + parola (mai solo il colore) ----------
function Stato({ tipo, children }) {
  return <span className={cx('stato', tipo)}><i />{children}</span>;
}
// freccia + variazione, con la parola accanto
function Delta({ v, dec = 1, unita = '' }) {
  if (v == null || isNaN(v)) return null;
  const zero = Number(Math.abs(v).toFixed(dec)) === 0;
  return <b className="delta">{zero ? '=' : v > 0 ? '▲' : '▼'} {zero ? num(0, dec) : conSegno(v, dec)}{unita ? ' ' + unita : ''}</b>;
}

// la tastiera del telefono è aperta: conta quanto schermo resta, perché chiusa col gesto indietro il campo tiene il fuoco
const tastieraSu = () => { const v = window.visualViewport; return !!v && v.height * v.scale < window.innerHeight - 120; };
// ---------- lo scorrimento, letto una volta per fotogramma: lo seguono lo schermo in alto e la barra in basso ----------
const scorri = (() => {
  let raf = 0, mossa = 0; const chi = new Set();
  const passo = () => { raf = 0; const y = window.scrollY; chi.forEach(f => f(y)); };
  window.addEventListener('scroll', () => { mossa = performance.now(); if (!raf) raf = requestAnimationFrame(passo); }, { passive: true });
  // il dito si è staccato e la pagina è ferma. Mentre scrivi il campo non si sposta: si assesta quando la tastiera si chiude
  // Finché il dito è giù o la pagina corre non si tocca niente, se no la pagina scappa da sotto il dito
  const fermi = new Set(), vv = window.visualViewport; let dopo = 0, dito = false;
  const scrive = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && tastieraSu(); };
  const assesta = () => { if (!scrive()) fermi.forEach(f => f(window.scrollY)); };
  const traPoco = (giri = 0) => { clearTimeout(dopo); dopo = setTimeout(() => { if ((dito && giri < 8) || performance.now() - mossa < 150) traPoco(giri + 1); else assesta(); }, 400); }; // otto giri: se chi è stato toccato sparisce, il dito che si alza non lo dice nessuno
  ['touchstart', 'touchend', 'touchcancel'].forEach(e => window.addEventListener(e, ev => { dito = ev.touches.length > 0; }, { passive: true, capture: true }));
  if ('onscrollend' in window) { window.addEventListener('scrollend', () => { if (dito) traPoco(); else assesta(); }, { passive: true }); document.addEventListener('focusout', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) traPoco(); }); if (vv) vv.addEventListener('resize', () => traPoco()); }
  return { segui: f => { chi.add(f); return () => { chi.delete(f); }; }, allaFine: f => { fermi.add(f); return () => { fermi.delete(f); }; }, adesso: passo };
})();

// ---------- schermo vivo: resta sempre in vista e si stringe col dito ----------
// La pagina gli spinge su il bordo sotto; il numero rimpicciolisce e va nella prima riga, la linea gli va accanto,
// i dati sotto diventano una riga sola. Qui si misurano partenza e arrivo: il movimento è in style.css, da --p 0 a --p 1.
const STRETTO = 5, STRETTO_SOLO = 3.625, CIFRA_STRETTA = 2.125; // rem
let eraStretto = false; // com'era lo schermo un attimo fa: cambiando sezione, o se cambia altezza, resta così
function useSchermoVivo(el) {
  const misuraOra = useRef(null);
  useLayoutEffect(() => {
    const s = el.current, pagina = s.parentElement; let corsa = 0, base = 0, ultimo = -1, vista = 0, vecchia = false;
    const passo = y => {
      vista = y; if (vecchia && y > base) { misura(); return; } const q = y - base, p = corsa > 0 && q > 0 ? (q > corsa - .5 ? 1 : q / corsa) : 0; if (p === ultimo) return;
      const dpr = window.devicePixelRatio || 1; ultimo = p; eraStretto = p === 1; s.style.setProperty('--p', p.toFixed(4)); s.style.setProperty('--giu', (Math.round(p * corsa * dpr) / dpr).toFixed(3) + 'px'); s.classList.toggle('stretto', p > .6); s.classList.toggle('mosso', p > 0);
    };
    // lasciato a metà si assesta da solo: tutto aperto o tutto stretto
    const assesta = y => { const q = y - base; if (corsa > 0 && q > 2 && q < corsa - 2) window.scrollTo({ top: base + (q < corsa / 2 ? 0 : corsa), behavior: fxAcceso() ? 'smooth' : 'auto' }); };
    const misura = () => {
      vecchia = false; const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, px = (k, v) => s.style.setProperty(k, v.toFixed(2) + 'px'), stretto = eraStretto, prima = corsa ? base + corsa : null;
      const H = s.offsetHeight, h = Math.min(H, (s.querySelector('.sc-sotto') ? STRETTO : STRETTO_SOLO) * rem), b = s.querySelector('.cifra b'), zero = b && b.querySelector('.cif-base'), linea = s.querySelector('.linea-posto');
      base = pagina ? pagina.offsetTop : 0;
      // pagina che scorre poco: le si allunga il fondo quanto basta per finire di stringerlo; se ci sta tutta, resta aperto
      const extra = parseFloat(pagina.style.getPropertyValue('--coda')) || 0, avanza = document.documentElement.scrollHeight - extra - window.innerHeight - base;
      corsa = H - h < 12 || avanza < 4 ? 0 : H - h; const coda = corsa ? Math.max(0, Math.ceil(corsa - avanza)) : 0;
      if (coda !== extra) pagina.style.setProperty('--coda', coda + 'px');
      px('--H', H); px('--h', corsa ? h : H);
      const radice = document.documentElement.style, alta = h.toFixed(1) + 'px'; if (radice.getPropertyValue('--sch-h') !== alta) radice.setProperty('--sch-h', alta); // fin dove sfuma la pagina sotto lo schermo
      if (b) {
        const fz = parseFloat(getComputedStyle(b).fontSize), k = Math.min(1, CIFRA_STRETTA * rem / fz), riga = b.offsetTop + (zero ? zero.offsetTop : fz * .82);
        s.style.setProperty('--k', k.toFixed(4)); px('--perno', riga - b.offsetTop); px('--dy', .75 * rem + fz * k * .84 - riga); px('--du', -b.offsetWidth * (1 - k));
        // un nome lungo che va a capo non si rimpicciolisce: sfuma in quello su una riga
        s.classList.toggle('a-capo', b.classList.contains('testo') && b.offsetHeight > fz * 1.8);
        const unita = b.nextElementSibling; px('--lato', Math.max(0, s.clientWidth - b.offsetLeft - b.offsetWidth * k - (unita ? unita.offsetWidth + .375 * rem : 0) - 2 * rem));
      }
      if (linea) { px('--ly', linea.offsetTop); px('--lh', linea.offsetHeight); px('--lw', linea.offsetWidth); }
      // era stretto: resta stretto. Schermo nuovo: si parte da qui sotto. Stesso schermo, altra altezza: i contenuti restano fermi
      // dov'erano; di solito li ha già tenuti fermi il browser (scroll anchoring), se no ci si sposta della differenza
      // (se invece qualcuno è appena tornato su, e la pagina ha ancora da scorrere, si lascia andare: l'avviso dello scorrimento arriva dopo di noi)
      const salito = window.scrollY < Math.min(vista, base + corsa) - 1 && window.scrollY < document.documentElement.scrollHeight - window.innerHeight - 1;
      if (stretto && corsa && !salito) {
        const ora = base + corsa, y = window.scrollY, giu = Math.abs(y - vista) < .5 && prima != null ? ora - prima : 0, dove = prima == null ? Math.ceil(ora - .01) : Math.max(ora, y + giu);
        if (Math.abs(dove - y) >= .5) window.scrollTo(0, dove);
      }
      ultimo = -1; passo(window.scrollY);
    };
    // in cima lo schermo è intero e le misure non servono: si rifanno appena scorri (o se cambia altezza, e lì ci pensa ResizeObserver)
    misuraOra.current = () => { if (ultimo === 0 && vista <= base) vecchia = true; else misura(); };
    const via = scorri.segui(passo), via2 = scorri.allaFine(assesta), ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(misura);
    if (ro) { ro.observe(s); ro.observe(pagina); } window.addEventListener('resize', misura);
    return () => { via(); via2(); if (ro) ro.disconnect(); window.removeEventListener('resize', misura); };
  }, []);
  useLayoutEffect(() => { misuraOra.current(); });
}
const inCima = () => window.scrollTo({ top: 0, behavior: fxAcceso() ? 'smooth' : 'auto' });
// stretto, un tocco lo riapre: si torna in cima
const tornaSu = e => { if (e.currentTarget.classList.contains('stretto')) inCima(); };

// ---------- schermo: in cima a ogni pagina, prima il numero che conta ----------
const TastiCtx = createContext(null); // i tasti delle sezioni stanno subito sotto lo schermo
// "sedute, sett. 5" → "sedute": la parola che resta quando lo schermo è stretto
const parolaCorta = x => x.c != null ? x.c : String(x.e || '').split(/[,·(]/)[0].trim().split(' ').slice(0, 2).join(' ');
function Testa({ etichetta, breve, lato, valore, unita, misura, children, corto }) {
  const tasti = useContext(TastiCtx), el = useRef(null);
  useSchermoVivo(el);
  const lungo = String(valore == null ? '' : valore).length;
  const figli = React.Children.toArray(children), linea = figli.find(c => c.type === Linea), sec = figli.find(c => c.type === Secondari);
  const voci = corto || (sec ? (sec.props.voci || []).filter(Boolean) : []);
  return (
    <React.Fragment>
      <header className="schermo vivo" ref={el} onClick={tornaSu}>
        <div className="sch-alto"><span>{etichetta}</span>{lato != null && <span>{lato}</span>}</div>
        {valore != null && (valore === '—' ? <div className="cifra media"><b className="testo">Nessun dato</b></div>
          : <div className={cx('cifra', misura === 'medio' ? 'media' : lungo > 7 ? 'media' : lungo > 5 && 'alta')}><b className={/^[\d.,:%\s−+–/-]+$/.test(String(valore)) ? undefined : 'testo'}><Cifre t={valore} /><i className="cif-base" /></b>{unita && <span>{unita}</span>}</div>)}
        {figli.map(c => c.type === Linea ? <div key="linea" className="linea-posto">{c}</div> : c)}
        <div className="sch-corto" aria-hidden="true">
          {typeof valore === 'string' && /[a-z]/i.test(valore) && <b className="sc-testo">{valore}</b>}
          {linea ? <div className="sc-linea">{linea}</div> : <span className="sc-lato">{breve || etichetta}</span>}
          {voci.length > 0 && <div className="sc-sotto">{voci.map((x, i) => <span key={i}><b>{x.v}</b>{parolaCorta(x) ? ' ' + parolaCorta(x) : ''}</span>)}</div>}
        </div>
      </header>
      {tasti}
    </React.Fragment>
  );
}
const Confronto = ({ children }) => <div className="sch-riga">{children}</div>;
function Secondari({ voci }) {
  const v = (voci || []).filter(Boolean);
  if (!v.length) return null;
  return <div className="sch-piede">{v.map((x, i) => <div key={i}><b>{x.v}</b><span>{x.e}</span></div>)}</div>;
}

// ---------- sezione: etichetta e celle ----------
function Sezione({ titolo, lato, children }) {
  return (
    <section className="sez">
      <div className="sez-t"><h3>{titolo}</h3>{lato != null && <span>{lato}</span>}</div>
      {children}
    </section>
  );
}
// righe dentro una vasca: tasti se si toccano, una lastra sola se si leggono
const Celle = ({ children, className }) => <div className={cx('celle', className)}>{children}</div>;

// ---------- riga di lista ----------
function Riga({ nome, sotto, val, stato, prima, onClick, scelta, freccia, lunga }) {
  const T = onClick ? 'button' : 'div';
  return (
    <T className={cx('riga', scelta && 'scelta', lunga && 'lunga')} onClick={onClick}>
      {prima}
      <span className="cresce"><span className="nome">{nome}</span>{sotto && <span className="sotto">{sotto}</span>}</span>
      {val != null && <span className="val">{val}</span>}
      {stato}
      {(freccia || (onClick && freccia !== false)) && <span className="freccia"><Icona nome="destra" size={18} /></span>}
    </T>
  );
}

// ---------- tabella: <Tab col="c-giorni" testa={[..]}> <Tr>…</Tr> </Tab> ----------
function Tab({ col, testa, children }) {
  return (
    <div className="tab" role="table">
      {testa && <div className={cx('tr th', col)} role="row">{testa.map((t, i) => <span key={i} className={t && t.n ? 'n' : 't'} role="columnheader">{t && t.n ? t.n : t}</span>)}</div>}
      {React.Children.map(children, c => c && c.type === Tr ? React.cloneElement(c, { col: c.props.col || col }) : c)}
    </div>
  );
}
function Tr({ col, onClick, classe, children, etichetta }) {
  const T = onClick ? 'button' : 'div';
  return <T className={cx('tr', col, classe)} onClick={onClick} role="row" aria-label={etichetta}>{children}</T>;
}

// ---------- bottoni: il bottone dice cosa fa; solo il principale è arancio ----------
function Bottone({ tipo = 'neutro', icona, children, onClick, disabled, largo, alto, sotto, etichetta, cresce, corto }) {
  // nella barra raccolta resta una parola: quella data o la prima scritta sul tasto
  const breve = tipo === 'pieno' ? corto || React.Children.toArray(children).filter(x => typeof x !== 'object').join('').split(' ')[0] || null : null;
  return (
    <button type="button" className={cx('b', 'b-' + tipo, !children && 'b-icona', largo && 'b-largo', (alto || sotto) && 'b-alto', cresce && 'cresce')} onClick={onClick} disabled={disabled} aria-label={etichetta}>
      {sotto ? <React.Fragment><span>{children}</span><small>{sotto}</small></React.Fragment>
        : <React.Fragment>{icona && <Icona nome={icona} size={18} />}{breve ? <span>{children}</span> : children}</React.Fragment>}
      {breve && <em className={cx('b-corto', breve.length > 7 && 'lunga')} aria-hidden="true">{breve}</em>}
    </button>
  );
}
const Fila = ({ children, fine }) => <div className={cx('fila', fine && 'fine')}>{children}</div>;
// tasto piccolo con simbolo e parola (sotto lo schermo e nella card)
function Tasto({ icona, children, onClick, disabled, etichetta, acceso }) {
  return <button type="button" className={cx('tasto', acceso && 'acceso')} onClick={onClick} disabled={disabled} aria-label={etichetta} aria-pressed={acceso == null ? undefined : !!acceso}>{icona && <Icona nome={icona} size={20} />}<span>{children}</span></button>;
}

// ---------- scelte: fila di tasti, quello scelto è premuto ----------
function Scelte({ voci, valore, onChange, schede, etichetta }) {
  const el = useRef(null);
  // se la fila è più larga dello schermo, il tasto scelto si porta in vista
  useLayoutEffect(() => {
    const f = el.current, b = f && f.querySelector('[aria-pressed="true"]');
    if (b && f.scrollWidth > f.clientWidth) f.scrollLeft = b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2;
  }, []);
  return (
    <div ref={el} className={cx('scelte', schede && 'schede', schede && voci.length > 5 && 'pad')} role="group" aria-label={etichetta}>
      {voci.map(v => <button type="button" key={v.id} aria-pressed={String(v.id) === String(valore)} onClick={() => onChange(v.id)}>{v.nome}</button>)}
    </div>
  );
}

// ---------- campo: etichetta sopra, messaggio d'errore sotto ----------
function Campo({ etichetta, errore, children }) {
  return <label className={cx('campo', errore && 'errore')}><span>{etichetta}</span>{children}{errore && <div className="msg">{errore}</div>}</label>;
}

// ---------- finestra centrata (conferme, scelte, dettagli) ----------
function Finestra({ titolo, onChiudi, larga, children }) {
  useAndroidBack(onChiudi, true);
  useEffect(() => {
    const giu = e => { if (e.key === 'Escape') onChiudi(); };
    document.addEventListener('keydown', giu);
    return () => document.removeEventListener('keydown', giu);
  }, [onChiudi]);
  return (
    <div className="velo" onClick={onChiudi}>
      <div className={cx('finestra', larga && 'larga')} role="dialog" aria-modal="true" aria-label={titolo} onClick={e => e.stopPropagation()}>
        {titolo && <h2>{titolo}</h2>}
        {children}
      </div>
    </div>
  );
}

// ---------- barra (sempre da zero) e linea ----------
function Barra({ v, max, tipo }) {
  const p = max > 0 ? Math.max(0, Math.min(100, (v / max) * 100)) : 0;
  return <div className={cx('barra', tipo)}><i style={{ width: p + '%' }} /></div>;
}
// linea sullo schermo: una serie in evidenza, eventuale riferimento tratteggiato
function Linea({ punti, altezza = 72, riferimento }) {
  const p = (punti || []).filter(x => x != null && !isNaN(x));
  if (p.length < 2) return null;
  const W = 320, H = altezza, m = 6;
  const tutti = riferimento != null ? p.concat([riferimento]) : p;
  const min = Math.min(...tutti), max = Math.max(...tutti), d = (max - min) || 1;
  const x = i => m + (i * (W - 2 * m)) / (p.length - 1), y = v => H - m - ((v - min) / d) * (H - 2 * m);
  return (
    <svg className="linea" viewBox={`0 0 ${W} ${H}`} height={H} preserveAspectRatio="none" role="img" aria-label={'andamento: da ' + num(p[0], 1) + ' a ' + num(p[p.length - 1], 1)}>
      {p.length <= 40 && p.map((v, i) => <line key={i} className="linea-tacca" x1={x(i)} x2={x(i)} y1={H} y2={H - 4} vectorEffect="non-scaling-stroke" />)}
      {riferimento != null && <line className="linea-rif" x1={m} x2={W - m} y1={y(riferimento)} y2={y(riferimento)} vectorEffect="non-scaling-stroke" />}
      <polyline className="linea-serie" points={p.map((v, i) => x(i) + ',' + y(v)).join(' ')} vectorEffect="non-scaling-stroke" />
      <line className="linea-punto" x1={x(p.length - 1)} x2={x(p.length - 1)} y1={y(p[p.length - 1])} y2={y(p[p.length - 1])} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// ---------- la barra in basso: intera in cima alla pagina, due tondi a sinistra mentre scorri ----------
// Si cambia solo una classe: la pagina non si ridisegna mentre il dito si muove.
const barra = (() => {
  let el = null, aperta = false, fissa = false, y0 = 0, cima = 0;
  const metti = si => {
    if (!el) return; si = si && !!el.querySelector('.dock-nav');
    if (el.classList.contains('raccolta') === si) return;
    el.classList.toggle('raccolta', si); const b = el.querySelector('.dock-apri'); if (b) { b.setAttribute('aria-expanded', String(!si)); b.tabIndex = si ? 0 : -1; } // a barra intera è solo il disegno sopra «Impostazioni»
  };
  const passo = yy => {
    const y = yy - cima;
    if (fissa) metti(false);
    else if (y < 12) { aperta = false; metti(false); }
    else if (aperta) { if (Math.abs(y - y0) > 24) { aperta = false; metti(true); } }
    else if (y > 40) metti(true);
  };
  scorri.segui(passo);
  document.addEventListener('pointerdown', e => { if (aperta && el && !el.contains(e.target)) { aperta = false; metti(window.scrollY - cima > 40); } });
  return { collega: n => { el = n; }, tieni: si => { fissa = si; aperta = false; passo(window.scrollY); }, apri: () => { aperta = true; y0 = window.scrollY - cima; metti(false); }, controlla: () => { const p = document.querySelector('.pagina'); cima = p ? p.offsetTop : 0; passo(window.scrollY); } };
})();
// ---------- cambio di pagina: lo schermo di prima diventa quello nuovo invece di saltare ----------
// La pagina nuova si disegna un attimo dopo il tocco: chi arriva in quell'attimo (un altro tasto, il tasto indietro)
// la fa disegnare subito e agisce su quella.
const passaggio = (() => {
  let attesa = null; const zitto = () => {}; // un passaggio nuovo interrompe quello prima: non è un errore
  const subito = () => { if (attesa) attesa(); };
  const vai = f => {
    subito();
    if (!document.startViewTransition || !fxAcceso() || document.visibilityState !== 'visible') { f(); return; }
    let t = 0; const fai = () => { if (attesa !== fai) return; attesa = null; clearTimeout(t); ReactDOM.flushSync(f); };
    attesa = fai; t = setTimeout(fai, 800); const v = document.startViewTransition(fai); v.ready.catch(zitto); v.finished.catch(zitto);
  };
  return { vai, subito };
})();
// ---------- doppio tocco: se al primo colpo sotto il dito è cambiato qualcosa (pagina nuova, finestra, card, barra
// che si apre), il secondo cadrebbe su un tasto che non hai scelto: non conta. Sullo stesso tasto valgono tutti e due. ----------
(() => {
  let prima = null;
  document.addEventListener('click', e => {
    if (!e.detail) return; // dalla tastiera
    const l = e.target.closest('label'), chi = (l && l.control) || e.target.closest('button, a, input, select, textarea') || e.target; // l'etichetta e il suo campo sono lo stesso tasto
    if (prima && prima.chi !== chi && e.timeStamp - prima.t < 400 && Math.abs(e.clientX - prima.x) < 24 && Math.abs(e.clientY - prima.y) < 24) { e.stopPropagation(); e.preventDefault(); return; }
    prima = { chi, x: e.clientX, y: e.clientY, t: e.timeStamp };
  }, true);
})();

// ---------- azioni della pagina: finiscono nella barra scura in basso ----------
const DockCtx = createContext(null);
function Azioni({ children }) {
  const nodo = useContext(DockCtx);
  return nodo ? ReactDOM.createPortal(children, nodo) : null;
}

// ---------- navigazione tra le pagine ----------
const NavCtx = createContext(null);
const useNav = () => useContext(NavCtx);
// ricarica la schermata quando cambia un dato salvato da un'altra parte
function useRinfresca() {
  const [, set] = useState(0);
  return useCallback(() => set(n => n + 1), []);
}
// quello che dipende dall'ora si ridisegna allo scoccare del minuto e quando l'app torna davanti
function useMinuto() {
  const rinfresca = useRinfresca();
  useEffect(() => {
    let t = 0; const punta = () => { clearTimeout(t); t = setTimeout(batti, 60050 - Date.now() % 60000); }, batti = () => { rinfresca(); punta(); };
    const torna = () => { if (document.visibilityState === 'visible') batti(); };
    punta(); document.addEventListener('visibilitychange', torna);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', torna); };
  }, []);
}
// chi legge l'orologio, la seduta o la finestrella si ridisegna quando cambiano
const usaTempo = () => { React.useSyncExternalStore(tempo.ascolta, tempo.versione); return tempo.leggi(); };
const usaSeduta = pagina => { React.useSyncExternalStore(viva.ascolta, viva.versione); return viva.vista(pagina); };
const usaFinestrella = () => { React.useSyncExternalStore(finestrella.ascolta, finestrella.versione); return finestrella.modo(); };
// schermo sempre acceso finché serve
function useSchermoAcceso(si) {
  useEffect(() => {
    if (!si) return;
    let blocco = null, vivo = true;
    const prendi = async () => { try { if ('wakeLock' in navigator && document.visibilityState === 'visible') { const b = await navigator.wakeLock.request('screen'); if (vivo) blocco = b; else b.release(); } } catch (e) {} };
    prendi();
    const vis = () => { if (vivo && document.visibilityState === 'visible') prendi(); };
    document.addEventListener('visibilitychange', vis);
    return () => { vivo = false; document.removeEventListener('visibilitychange', vis); try { if (blocco) blocco.release(); } catch (e) {} };
  }, [si]);
}
