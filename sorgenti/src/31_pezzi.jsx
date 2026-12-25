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
const kg = v => (v == null || v === '' || isNaN(Number(v))) ? '—' : Number(v).toLocaleString('it-IT', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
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

// ---------- schermo: in cima a ogni pagina, prima il numero che conta ----------
const TastiCtx = createContext(null); // i tasti delle sezioni stanno subito sotto lo schermo
function Testa({ etichetta, lato, valore, unita, misura, children }) {
  const tasti = useContext(TastiCtx);
  const lungo = String(valore == null ? '' : valore).length;
  return (
    <React.Fragment>
      <header className="schermo">
        <div className="sch-alto"><span>{etichetta}</span>{lato != null && <span>{lato}</span>}</div>
        {valore != null && (valore === '—' ? <div className="cifra media"><b className="testo">Nessun dato</b></div>
          : <div className={cx('cifra', misura === 'medio' ? 'media' : lungo > 7 ? 'media' : lungo > 5 && 'alta')}><b className={/^[\d.,:%\s−+–/-]+$/.test(String(valore)) ? undefined : 'testo'}><Cifre t={valore} /></b>{unita && <span>{unita}</span>}</div>)}
        {children}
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
// gruppo di celle con la fessura in mezzo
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
function Bottone({ tipo = 'neutro', icona, children, onClick, disabled, largo, alto, sotto, etichetta, cresce }) {
  return (
    <button type="button" className={cx('b', 'b-' + tipo, !children && 'b-icona', largo && 'b-largo', (alto || sotto) && 'b-alto', cresce && 'cresce')} onClick={onClick} disabled={disabled} aria-label={etichetta}>
      {sotto ? <React.Fragment><span>{children}</span><small>{sotto}</small></React.Fragment>
        : <React.Fragment>{icona && <Icona nome={icona} size={18} />}{children}</React.Fragment>}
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
