// ============================================================
// FORNITORI — tasto indietro, conferme, avvisi in alto, errori
// ============================================================

// ---------- tasto indietro (Android): pila di gestori ----------
function BackStackProvider({ children }) {
  const pila = useRef([]);
  useEffect(() => {
    try { if (!window.history.state || !window.history.state.vbBase) window.history.replaceState({ vbBase: true }, ''); } catch (e) {}
    // niente da chiudere ma restano passi di finestre già chiuse col tocco: si saltano tutti in una volta
    const onPop = e => { passaggio.subito(); const cima = pila.current[pila.current.length - 1]; if (cima) cima.handler(); else if (e.state && e.state.vbStackId) window.history.back(); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const pushHandler = useCallback(handler => {
    const id = Math.random().toString(36).slice(2);
    pila.current.push({ id, handler });
    try { window.history.pushState({ vbStackId: id }, ''); } catch (e) {}
    return id;
  }, []);
  const popHandler = useCallback(id => {
    const i = pila.current.findIndex(h => h.id === id);
    if (i !== -1) pila.current.splice(i, 1);
  }, []);
  const valore = useMemo(() => ({ pushHandler, popHandler }), [pushHandler, popHandler]);
  return <BackStackContext.Provider value={valore}>{children}</BackStackContext.Provider>;
}

// ---------- conferme: finestra piccola al centro, il bottone dice cosa fa ----------
function ConfermaHost() {
  const [c, setC] = useState(null);
  useEffect(() => { _confirmSetter = setC; return () => { _confirmSetter = null; }; }, []);
  const chiudi = useCallback(() => setC(null), []);
  if (!c) return null;
  const { verbo, rosso } = verboConferma(c.titolo);
  return (
    <Finestra titolo={c.titolo} onChiudi={chiudi}>
      {c.dettaglio && <p className="testo-lungo">{c.dettaglio}</p>}
      <Fila fine>
        <Bottone onClick={chiudi}>Annulla</Bottone>
        <Bottone tipo={rosso ? 'pericolo' : 'pieno'} onClick={() => { const f = c.onOk; setC(null); f && f(); }}>{c.verbo || verbo}</Bottone>
      </Fila>
    </Finestra>
  );
}

// ---------- strisce in alto: memoria piena, nuova versione ----------
function AvvisoMemoria() {
  const [quando, setQuando] = useState(0);
  useEffect(() => { _storageErrSetter = setQuando; return () => { _storageErrSetter = null; }; }, []);
  useEffect(() => { if (!quando) return; const id = setTimeout(() => setQuando(0), 8000); return () => clearTimeout(id); }, [quando]);
  if (!quando) return null;
  return <div className="striscia errore" role="alert"><button className="b" onClick={() => setQuando(0)}>Memoria piena: l'ultimo dato non è stato salvato. Scarica un backup.</button></div>;
}
function AvvisoVersione() {
  const [pronta, setPronta] = useState(false);
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const senti = e => {
      if (!e.data) return;
      if (e.data.tipo === 'NUOVA_VERSIONE') setPronta(true);
      if (e.data.tipo === 'VERSIONE' && e.data.v && e.data.v !== APP_VERSION) setPronta(true);
    };
    navigator.serviceWorker.addEventListener('message', senti);
    // l'aggiornamento può finire prima che l'app ascolti: lo chiedo io
    const chiedi = () => { try { const c = navigator.serviceWorker.controller; if (c) c.postMessage({ tipo: 'VERSIONE?' }); } catch (e) {} };
    const t1 = setTimeout(chiedi, 1500), t2 = setTimeout(chiedi, 8000);
    const vis = () => { if (document.visibilityState === 'visible') chiedi(); };
    document.addEventListener('visibilitychange', vis);
    return () => { clearTimeout(t1); clearTimeout(t2); navigator.serviceWorker.removeEventListener('message', senti); document.removeEventListener('visibilitychange', vis); };
  }, []);
  if (!pronta) return null;
  return <div className="striscia"><button className="b b-pieno" onClick={() => { try { flushSaves(); } catch (e) {} window.location.reload(); }}>Nuova versione pronta: aggiorna ora</button></div>;
}

// ---------- errore imprevisto: mai schermo bianco ----------
class ErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { try { console.error('V8 Tracker error:', error, info); } catch (e) {} }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="pagina">
        <Testa etichetta="Errore" valore="Ops" />
        <p className="testo-lungo"><b>Qualcosa è andato storto.</b> I tuoi dati sono al sicuro sul telefono. Ricarica per continuare.</p>
        <Bottone tipo="pieno" onClick={() => window.location.reload()}>Ricarica l'app</Bottone>
      </div>
    );
  }
}
