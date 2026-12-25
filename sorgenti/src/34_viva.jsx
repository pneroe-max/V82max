// ============================================================
// SEDUTA SEMPRE CON TE — pillola su tutte le pagine, card coi tasti,
// tabellone a schermo intero, finestrella del computer.
// ============================================================

// il quadro in piccolo: lo stesso numero dello schermo grande
function QuadroPiccolo({ q, v }) {
  const tempoGrande = q.fase === 'recupero' || q.fase === 'pausa';
  return (
    <div className={cx('quadro', 'f-' + q.fase, q.quasi && 'quasi')}>
      <div className="sch-alto"><span>{q.fase === 'pausa' ? 'in pausa' : tempoGrande ? 'recupero' : q.fase === 'via' ? 'recupero finito' : v ? v.giorno.label : ''}</span><span>{q.fase === 'finita' ? '' : q.quale}</span></div>
      <div className={cx('cifra', larghezzaCifre(q.grande) > 3.2 ? 'media' : 'alta')} role={tempoGrande ? 'timer' : undefined}><b><Cifre t={q.grande} /></b>{q.unita && <span>{q.unita} × {q.rep}</span>}</div>
      {tempoGrande ? <Righello frazione={q.frazione} fermo={q.fase === 'pausa'} /> : <div className="righello-posto"><Tacche tot={q.tot} fatte={q.fatte} /></div>}
      <div className="quadro-nome">{q.nome}{tempoGrande || q.fase === 'via' ? <span className="mono"> {q.carico}</span> : null}</div>
    </div>
  );
}
// il tasto arancio: dice sempre quale serie segna e con che numeri
function TastoSerie({ v, pagina, grande }) {
  const p = v && v.prossima;
  if (!p) return <button type="button" className={cx('b', 'b-neutro', 'b-largo', grande && 'b-alto')} disabled>Tutte le serie fatte</button>;
  return (
    <button type="button" className="b b-pieno b-largo b-alto" onClick={() => viva.serieFatta(pagina)}>
      <span>{dettoSerie(p.b, p.k)}</span>
      <small>{numeriBlocco(p.b, p.k)}</small>
    </button>
  );
}

// ---------- pillola e card: la stessa forma che si allarga ----------
function SedutaViva({ apriSeduta, onTabellone }) {
  usaSeduta(); const t = usaTempo();
  const v = viva.inCorso();
  const [aperta, setAperta] = useState(false);
  const forma = useRef(null), prima = useRef(null);
  const muta = si => { prima.current = forma.current ? forma.current.getBoundingClientRect() : null; setAperta(si); };
  const chiudi = useCallback(() => muta(false), []);
  useEffect(() => { if (!v && aperta) setAperta(false); }, [!v]);
  // con la card aperta l'arancio è il suo (quello della barra si spegne) e la barra resta intera
  useLayoutEffect(() => { if (!aperta || !v) return undefined; const d = document.documentElement; d.dataset.card = 'si'; barra.tieni(true); return () => { delete d.dataset.card; barra.tieni(false); }; }, [aperta, !v]);
  // posto e misura scorrono dalla pillola alla card, le scritte si mettono a fuoco
  useLayoutEffect(() => {
    const el = forma.current, r0 = prima.current; prima.current = null;
    if (!el || !r0 || !fxAcceso() || !el.animate) return;
    // si misura dove arriva, senza aspettare che la barra finisca di aprirsi o di raccogliersi
    const posto = el.parentElement, dentro = el.firstElementChild; el.getAnimations().forEach(a => a.cancel()); posto.style.transition = 'none';
    const r1 = el.getBoundingClientRect(), dx = r0.left + r0.width / 2 - r1.left - r1.width / 2; dentro.style.width = r1.width + 'px';
    const an = el.animate([{ width: r0.width + 'px', height: r0.height + 'px', transform: 'translate(calc(-50% + ' + dx + 'px), ' + (r0.bottom - r1.bottom) + 'px)' }, { width: r1.width + 'px', height: r1.height + 'px', transform: 'translate(-50%, 0)' }], { duration: FX_MS, easing: FX_EASE });
    fxFuoco([dentro]);
    const fine = () => { dentro.style.width = ''; posto.style.transition = ''; }; an.onfinish = fine; an.oncancel = fine;
  }, [aperta]);
  if (!v) return null;
  const q = quadro(v, t);
  return (
    <React.Fragment>
      {aperta && <ChiudiFuori onChiudi={chiudi} />}
      <div className="viva-posto"><div ref={forma} className={cx('viva', aperta ? 'viva-card' : 'viva-pillola', 'f-' + q.fase, q.quasi && 'quasi')}>
        {aperta ? (
          <div className="viva-dentro" role="dialog" aria-label="Seduta in corso">
            <button type="button" className="viva-tocca" onClick={chiudi} aria-label="Riduci a pillola"><QuadroPiccolo q={q} v={v} /></button>
            <TastiTempo v={v} onTabellone={onTabellone} onFuori={chiudi} />
            <TastoSerie v={v} grande />
            <div className="tasti viva-altri">
              <button type="button" className="tasto" disabled={!viva.annullabile()} onClick={viva.annulla}><span>Annulla ultima</span></button>
              <button type="button" className="tasto" onClick={() => { setAperta(false); apriSeduta(); }}><span>Apri la seduta</span></button>
            </div>
          </div>
        ) : (
          <button type="button" className="viva-dentro viva-riga" onClick={() => muta(true)} aria-label={'Seduta in corso: ' + q.nome + (q.quale ? ', ' + q.quale : '') + '. Tocca per i tasti'}>
            <i className="spia" />
            <b className="mono"><Cifre t={q.grande} />{q.unita ? <small> {q.unita}</small> : null}</b>
            <span className="cresce">{q.nome}</span>
            {q.fase !== 'finita' && <span className="mono">{q.k + 1}/{q.tot}</span>}
          </button>
        )}
      </div></div>
    </React.Fragment>
  );
}
function ChiudiFuori({ onChiudi }) {
  useAndroidBack(onChiudi, true);
  return <div className="viva-fuori" onClick={onChiudi} aria-hidden="true" />;
}

// ---------- tabellone: si legge dalla panca ----------
function Tabellone({ onChiudi }) {
  usaSeduta(); const v = viva.vista(), t = usaTempo(), q = quadro(v, t);
  const chiudi = useRef(onChiudi); chiudi.current = onChiudi;
  useAndroidBack(onChiudi, true);
  useSchermoAcceso(true);
  useEffect(() => {
    const el = document.documentElement; let mio = false, vivo = true;
    (async () => {
      try { if (!document.fullscreenElement && el.requestFullscreen) { await el.requestFullscreen({ navigationUI: 'hide' }); mio = true; } } catch (e) {}
      if (!vivo) { try { if (mio && document.fullscreenElement) await document.exitFullscreen(); } catch (e) {} return; } // già chiuso
      try { if (vivo && document.fullscreenElement && screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) {}
    })();
    const cambia = () => { if (mio && vivo && !document.fullscreenElement) chiudi.current(); };
    const giu = e => { if (e.key === 'Escape') chiudi.current(); };
    document.addEventListener('fullscreenchange', cambia); document.addEventListener('keydown', giu);
    return () => {
      vivo = false; document.removeEventListener('fullscreenchange', cambia); document.removeEventListener('keydown', giu);
      try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
      try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
    };
  }, []);
  const tempoGrande = q.fase === 'recupero' || q.fase === 'pausa';
  const corre = t.stato === 'corre', pausa = t.stato === 'pausa', sotto = q.unita === 'kg' ? '× ' + q.rep + ' rip.' : q.carico;
  return (
    <div className={cx('tabellone', 'f-' + q.fase, q.quasi && 'quasi')} role="dialog" aria-modal="true" aria-label="Tabellone">
      <div className="tb-alto"><b className="mono">{q.fase === 'pausa' ? 'in pausa' : q.quale || q.serie}</b><span>{q.nome}</span></div>
      <div className="tb-centro" style={{ '--n': larghezzaCifre(q.grande) + (q.unita ? .7 : 0) }}><b className="mono" role={tempoGrande ? 'timer' : undefined}><Cifre t={q.grande} />{q.unita && <small>{q.unita}</small>}</b></div>
      {tempoGrande ? <Righello frazione={q.frazione} fermo={pausa} /> : <div className="righello-posto" />}
      <div className="tb-basso mono" style={{ '--n': sotto.length * .6 }}>{sotto}</div>
      <div className="tb-tasti">
        <Fuoco className="tasti">
          <button type="button" className="tasto" onClick={() => tempo.aggiungi(30)} aria-label="Aggiungi 30 secondi"><b className="mono">+30</b><span>secondi</span></button>
          {corre ? <Tasto icona="pausa" onClick={tempo.pausa}>Pausa</Tasto> : pausa ? <Tasto icona="avvia" onClick={tempo.riprendi}>Riprendi</Tasto> : <Tasto icona="salta" disabled>Pausa</Tasto>}
          <Tasto icona="chiudi" onClick={onChiudi}>Chiudi</Tasto>
        </Fuoco>
        <TastoSerie v={v} grande />
      </div>
    </div>
  );
}

// ---------- finestrella del computer: una finestra vera, con tutti i tasti ----------
function FinestrellaDocumento() {
  const modo = usaFinestrella(), v = usaSeduta(), t = usaTempo();
  const d = finestrella.doc(), senza = !v || v.completata;
  useEffect(() => { if (modo === 'documento' && senza) finestrella.chiudi(); }, [modo, senza]);
  if (modo !== 'documento' || !d) return null;
  const q = quadro(v, t);
  return ReactDOM.createPortal(<div className={cx('fin-doc', 'f-' + q.fase)}><QuadroPiccolo q={q} v={v} /><TastiTempo v={v} /><TastoSerie v={v} grande /></div>, d.document.body);
}
// se la finestrella non si apre lo dice qui, in alto
function AvvisoFinestrella() {
  usaFinestrella(); const e = finestrella.errore();
  useEffect(() => { if (!e) return; const id = setTimeout(finestrella.scordaErrore, 6000); return () => clearTimeout(id); }, [e]);
  return e ? <div className="striscia errore" role="alert"><button className="b" onClick={finestrella.scordaErrore}>{e}</button></div> : null;
}
