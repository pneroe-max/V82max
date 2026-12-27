// ============================================================
// APP — pagine, barra scura in basso, schermate sopra, seduta viva
// ============================================================
const PAGINE = [
  { id: 'oggi', nome: 'Oggi', icona: 'sole' },
  { id: 'allenamento', nome: 'Allenamento', icona: 'manubrio' },
  { id: 'corpo', nome: 'Corpo', icona: 'bilancia' },
  { id: 'progressi', nome: 'Progressi', icona: 'grafico' },
  { id: 'impostazioni', nome: 'Impostazioni', icona: 'ingranaggio' }
];
// tema, dimensioni e animazioni: già messi nella testa della pagina, qui si riapplicano quando li cambi
function applicaAspetto() {
  try {
    const d = document.documentElement;
    d.dataset.scala = storage.get('scala') || '';
    d.dataset.tema = storage.get('tema') === 'scura' ? 'scura' : 'crema';
    d.dataset.fx = storage.get('fx') === false ? 'no' : 'si';
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', getComputedStyle(d).getPropertyValue('--corpo').trim());
  } catch (e) {}
}
applicaAspetto();

// una schermata aperta sopra le pagine: il tasto indietro la chiude
function Livello({ onIndietro, children }) {
  useAndroidBack(onIndietro, true);
  return children;
}

function App() {
  const [tab, setTab] = useState('oggi');
  const [sezione, setSezione] = useState(null); // scheda da aprire dentro la pagina (es. impostazioni → schede)
  const [pila, setPila] = useState([]);
  const [tabellone, setTabellone] = useState(false);
  const [nodoAzioni, setNodoAzioni] = useState(null);
  const dock = useRef(null), sopra = useRef(null); sopra.current = pila.length ? pila[pila.length - 1].tipo : null;
  usaSeduta(); // le serie segnate dalla card, dalla finestrella o dall'avviso aggiornano la pagina che c'è sotto
  const chiudi = useCallback(() => passaggio.vai(() => setPila(p => p.slice(0, -1))), []);
  const nav = useMemo(() => {
    // la seduta si apre nel motore prima di disegnare la pagina
    const prepara = s => { if (s.tipo === 'seduta') viva.apri(s.scheda || schedaAttiva().id, s.giorno, s.week); return s; };
    return {
      apri: s => passaggio.vai(() => { if (sopra.current === s.tipo) return; prepara(s); setPila(p => p.concat([s])); }), // già aperta da un tocco di troppo
      sostituisci: s => passaggio.vai(() => { prepara(s); setPila(p => p.slice(0, -1).concat([s])); }),
      chiudi, tabellone: setTabellone,
      vai: (t, sez) => passaggio.vai(() => { setPila([]); setSezione(sez || null); setTab(t); })
    };
  }, [chiudi]);
  useAndroidBack(() => passaggio.vai(() => setTab('oggi')), tab !== 'oggi' && pila.length === 0);
  const cima = pila[pila.length - 1];
  useLayoutEffect(() => { window.scrollTo(0, 0); scorri.adesso(); barra.controlla(); }, [tab, pila.length, cima && cima.tipo]);
  useLayoutEffect(() => { barra.collega(dock.current); return () => barra.collega(null); }, []);
  useEffect(() => nodoAzioni ? fxGuarda(nodoAzioni) : undefined, [nodoAzioni]);
  // l'altezza della barra decide quanto spazio lasciare in fondo alla pagina
  useLayoutEffect(() => {
    const el = dock.current; if (!el) return;
    const misura = () => { document.documentElement.style.setProperty('--dock-h', el.offsetHeight + 'px'); const d = el.querySelector('.dock-in'), g = el.querySelector('.solo-icona'); el.style.setProperty('--barra-h', d.offsetHeight + 'px'); if (g) el.style.setProperty('--largo', (d.offsetWidth - el.querySelector('.dock-apri').offsetWidth) + 'px'); if (g) el.style.setProperty('--corsa', (d.offsetWidth - parseFloat(getComputedStyle(d).paddingRight) - g.offsetWidth / 2 - el.querySelector('.dock-apri').offsetWidth / 2) + 'px'); };
    misura();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(misura); ro.observe(el);
    return () => ro.disconnect();
  }, [!cima]);
  const apriViva = () => {
    const vai = () => { const c = viva.corrente(); if (c) nav.apri({ tipo: 'seduta', scheda: c.scheda, giorno: c.giorno, week: c.week }); };
    if (cima && /^editor/.test(cima.tipo)) askConfirm('Lasciare quello che stai modificando?', 'Le modifiche non salvate si perdono.', vai, 'Apri la seduta'); else vai();
  };

  let corpo;
  if (cima) {
    const k = pila.length + '_' + cima.tipo;
    if (cima.tipo === 'seduta') corpo = <Seduta key={k + cima.scheda + cima.giorno + cima.week} />;
    else if (cima.tipo === 'riepilogo') corpo = <Riepilogo key={k} scheda={cima.scheda} giorno={cima.giorno} week={cima.week} />;
    else if (cima.tipo === 'dieta') corpo = <DietaOggi key={k} />;
    else corpo = <SchermataSopra key={k} cosa={cima} />;
    corpo = <Livello key={'l' + pila.length} onIndietro={chiudi}>{corpo}</Livello>;
  } else if (tab === 'allenamento') corpo = <Allenamento />;
  else if (tab === 'corpo') corpo = <Corpo iniziale={sezione} />;
  else if (tab === 'progressi') corpo = <Progressi iniziale={sezione} />;
  else if (tab === 'impostazioni') corpo = <Impostazioni key={sezione || 'i'} iniziale={sezione} />;
  else corpo = <Oggi />;

  return (
    <NavCtx.Provider value={nav}>
      <DockCtx.Provider value={nodoAzioni}>
        {corpo}
        <div className="dock" ref={dock}>
          {!(cima && cima.tipo === 'seduta') && !tabellone && <SedutaViva apriSeduta={apriViva} onTabellone={() => setTabellone(true)} />}
          <div className="dock-in">
            <div className="dock-fondo" />
            <div className="dock-azioni" ref={setNodoAzioni} />
            {!cima && (
              <nav className="dock-nav" aria-label="Pagine">
                {PAGINE.map((p, i) => <button type="button" key={p.id} className={cx('n' + i, p.id === 'impostazioni' && 'solo-icona')} aria-current={tab === p.id ? 'page' : undefined} onClick={() => { if (tab === p.id) inCima(); else passaggio.vai(() => { setSezione(null); setTab(p.id); }); }}><Icona nome={p.icona} size={20} /><span>{p.nome}</span></button>)}
              </nav>
            )}
            {!cima && <button type="button" className={cx('dock-apri', tab === 'impostazioni' && 'qui')} onClick={barra.apri} aria-label="Apri la barra con tutte le pagine" aria-expanded="true" tabIndex={-1}><Icona nome="ingranaggio" size={20} /></button>}
          </div>
        </div>
        {tabellone && <Tabellone onChiudi={() => setTabellone(false)} />}
        <FinestrellaDocumento />
        <ConfermaHost />
        <AvvisoFinestrella />
        <AvvisoMemoria />
        <AvvisoVersione />
      </DockCtx.Provider>
    </NavCtx.Provider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<ErrorBoundary><BackStackProvider><App /></BackStackProvider></ErrorBoundary>);
// con l'app già in piedi e il telefono libero si montano i movimenti: chi apre la seduta li trova pronti
setTimeout(() => (window.requestIdleCallback || (f => f()))(() => { void MOTI.squat; }, { timeout: 4000 }), 1500);
if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
