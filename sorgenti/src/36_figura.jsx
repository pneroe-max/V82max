// ============================================================
// FIGURA — l'esercizio in movimento: si gira col dito, si ferma con un
// tocco. In grande in «Come si fa», in piccolo sullo schermo della seduta.
// ============================================================
function usaPalco() { const [, su] = useState(0), s = palco3.stato(); useEffect(() => { const f = () => su(n => n + 1); if (palco3.stato() !== s) f(); return palco3.segui(f); }, []); return s; }
const secondiFase = s => s >= 1 ? num(s, s % 1 ? 1 : 0) + ' s' : 'un attimo';

function Figura({ moto }) {
  const m = MOTI[moto], stato = usaPalco();
  const posto = useRef(null), p = useRef(null), dito = useRef(null), righe = useRef(null), manopola = useRef(null);
  const [i, setI] = useState(-1), [ferma, setFerma] = useState(!fxAcceso()), [girata, setGirata] = useState(false);
  useLayoutEffect(() => {
    if (palco3.stato() === 'no') return undefined; let gia = -1;
    const suFase = f => { if (f.i !== gia) { gia = f.i; setI(f.i); if (righe.current) Array.from(righe.current.children).forEach((r, k) => { r.firstChild.style.transform = 'scaleX(' + (k < f.i ? 1 : 0) + ')'; }); } const r = righe.current && righe.current.children[f.i]; if (r) r.firstChild.style.transform = 'scaleX(' + f.x.toFixed(3) + ')'; };
    const suGiro = az => { const g = ((Math.round(az) % 360) + 360) % 360; if (manopola.current) { manopola.current.setAttribute('aria-valuenow', g); manopola.current.setAttribute('aria-valuetext', g + ' gradi'); } };
    p.current = palco3.entra(posto.current, { moto, suFase, suGiro }); suGiro(p.current.az); return () => { palco3.esce(p.current); p.current = null; };
  }, [moto]);
  // come per le ruote: un colpetto di lato non è uno scorrimento, se no il telefono ingoia il tocco dopo
  useEffect(() => { const el = manopola.current, f = e => { if (dito.current && dito.current.gira && e.cancelable) e.preventDefault(); }; el.addEventListener('touchmove', f, { passive: false }); return () => el.removeEventListener('touchmove', f); }, []);
  const pausa = () => { const n = !ferma; setFerma(n); if (p.current) palco3.pausa(p.current, n); };
  // il dito di lato gira la figura, in su e in giù scorre la pagina (touch-action: pan-y)
  // un doppio tocco sulla figura piccola la apre soltanto: il secondo colpo, appena aperta, non conta
  const nata = useRef(0); useEffect(() => { nata.current = performance.now(); }, []);
  const giu = e => { if (!p.current || (e.pointerType === 'mouse' && e.button) || e.timeStamp - nata.current < 400) return; const o = p.current; o.v = 0; dito.current = { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, tr: [[e.timeStamp, e.clientX]], gira: false }; };
  const muovi = e => {
    const d = dito.current; if (!d || d.id !== e.pointerId || !p.current) return; const dx = e.clientX - d.x;
    if (!d.gira) { if (Math.abs(e.clientX - d.x0) < 5 || Math.abs(e.clientX - d.x0) <= Math.abs(e.clientY - d.y0)) return; d.gira = true; d.x = e.clientX; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* dito già alzato */ } setGirata(true); return; }
    d.x = e.clientX; d.tr.push([e.timeStamp, e.clientX]); if (d.tr.length > 6) d.tr.shift(); palco3.gira(p.current, dx * 180 / Math.max(240, posto.current.clientWidth));
  };
  const su = e => {
    const d = dito.current; dito.current = null; if (!d || d.id !== e.pointerId || !p.current) return;
    if (d.gira) { const a = d.tr[0], dt = e.timeStamp - a[0], ult = d.tr[d.tr.length - 1]; if (e.type === 'pointerup' && dt > 0 && e.timeStamp - ult[0] < 60) palco3.lancia(p.current, (ult[1] - a[1]) / dt * 1000 * 180 / Math.max(240, posto.current.clientWidth)); return; }
    if (e.type === 'pointerup' && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 10 && e.timeStamp - d.t0 < 500) pausa();
  };
  const tasto = e => { const q = { ArrowLeft: -15, ArrowRight: 15 }[e.key]; if (q && p.current) { e.preventDefault(); palco3.gira(p.current, q); setGirata(true); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pausa(); } };
  const f = i >= 0 ? m.tempi[i] : null;
  return (
    <div className={cx('figura', stato === 'pronto' && 'pronta')}>
      <div ref={posto} className="fig-posto" />
      <div ref={manopola} className="fig-dito" role="slider" tabIndex={0} aria-label="Gira la figura" aria-valuemin={0} aria-valuemax={359} aria-valuenow={0} onPointerDown={giu} onPointerMove={muovi} onPointerUp={su} onPointerCancel={su} onKeyDown={tasto} />
      <div className="fig-alto" aria-hidden="true">{f && stato === 'pronto' ? <b>{f[0]}</b> : <span>Preparo la figura</span>}<span className="mono">{!f || stato !== 'pronto' ? '' : ferma ? 'ferma' : girata ? secondiFase(f[2]) : 'girala col dito'}</span></div>
      <div className="fig-basso">
        <div ref={righe} className="fig-tempi" aria-hidden="true">{m.tempi.map((t, k) => <i key={k} style={{ flexGrow: t[2] }}><b /></i>)}</div>
        <button type="button" className="fig-pausa" onClick={pausa} aria-label={ferma ? 'Fai muovere la figura' : 'Ferma la figura'}><Icona nome={ferma ? 'avvia' : 'pausa'} size={20} /></button>
      </div>
    </div>
  );
}
const LegendaFigura = ({ moto, attrezzo }) => <div className="fig-legenda"><p><i /><span className="cresce">Lavorano {MOTI[moto].lavora || elencoMuscoli(MOTI[moto].primi)}</span>{attrezzo && <span className="fig-attr">{attrezzo}</span>}</p>{MOTI[moto].aiuti.length > 0 && <p className="aiuto"><i /><span className="cresce">Aiutano {chiAiuta(MOTI[moto])}</span></p>}</div>;

// in piccolo, sullo schermo della seduta: si tocca per aprirla in grande. onCambio arriva ogni due ripetizioni: in un superset tocca all'altro
const RIPETE = 2;
function FiguraPiccola({ ex, onApri, onCambio }) {
  const moto = motoDi(ex), posto = useRef(null), cambia = useRef(null); cambia.current = onCambio;
  useLayoutEffect(() => {
    if (palco3.stato() === 'no') return undefined; const sch = posto.current.closest('.schermo'); let giro = 0, i = 0;
    const suFase = f => { if (f.i < i && ++giro >= RIPETE && cambia.current) { giro = 0; cambia.current(); } i = f.i; };
    const p = palco3.entra(posto.current, { moto, piccolo: true, da: 0, suFase, nascosto: () => (!!sch && sch.classList.contains('stretto')) || !!document.querySelector('.tabellone, .velo') }); return () => palco3.esce(p);
  }, [moto]);
  return <button type="button" className="fig-piccola" onClick={onApri} aria-label={'Come si fa: ' + ex.name}><span ref={posto} className="fig-posto" /></button>;
}
