// ============================================================
// SCHERMO DELLA SEDUTA — il quadro disegnato nella pagina:
// carico o recupero in grande, righello del tempo, bilanciere carico.
// ============================================================
// quanto è larga una cifra grande, in em: serve a farla più grande possibile
const larghezzaCifre = t => String(t).split('').reduce((a, c) => a + (/[,.:]/.test(c) ? .34 : c === '+' ? .5 : .605), 0);

function Bilanciere({ r }) {
  const W = 320, H = 40;
  return <svg className="bilanciere" viewBox={'0 0 ' + W + ' ' + H} preserveAspectRatio="xMidYMid meet" aria-hidden="true">{pianoBilanciere(r, W, H).map((p, i) => <rect key={i} className={'p-' + p.cl} x={p.x} y={p.y} width={p.w} height={p.h} rx="1" />)}</svg>;
}
// "per lato 20 · 20 · 1,25"
const testoDischi = r => !r ? '' : r.err ? r.err : (r.lista.length ? 'per lato ' + r.lista.map(x => (x.n > 1 ? x.n + '×' : '') + kg(x.d.kg)).join(' · ') : 'solo il bilanciere, ' + kg(plateCfg().barra) + ' kg') + (r.resto > 0.01 ? ' · mancano ' + kg(r.resto) + ' kg per lato' : '');
function Dischi({ peso }) {
  const r = scomponi(parseFloat(peso) || 0);
  return <div className="dischi">{!r.err && <Bilanciere r={r} />}<p>{testoDischi(r)}</p></div>;
}
function Righello({ frazione, fermo }) {
  return <div className={cx('righello', fermo && 'fermo')} aria-hidden="true"><i style={{ clipPath: 'inset(0 ' + (100 - Math.ceil(frazione * 48) / 48 * 100).toFixed(2) + '% 0 0)' }} /></div>;
}
// una tacca per serie: piena se fatta
const Tacche = ({ tot, fatte }) => tot > 12 ? null : <span className="tacche" aria-hidden="true">{Array.from({ length: tot }, (_, i) => <i key={i} className={i < fatte ? 'piena' : i === fatte ? 'ora' : undefined} />)}</span>;

// le ultime volte che hai fatto questo esercizio, una colonna per seduta
function storiaBreve(v, e, quante) {
  const out = [];
  for (let w = v.week - 1; w >= 1 && out.length < quante; w--) {
    const r = (((v.log[w] || {})[v.giorno.id] || {}).esercizi || {})[e.i];
    if (!r || (r.ex && r.ex !== idEsercizio(e.ex))) continue;
    const reps = (r.reps || []).filter((x, k) => (r.sets_done || [])[k] && parseInt(x, 10) > 0);
    if (reps.length) out.unshift({ w, kg: numeroIt(r.kg), reps });
  }
  return out;
}
const Storia = ({ voci }) => <div className="storia">{voci.map(x => <div key={x.w}><small>sett. {x.w}</small><b>{x.kg > 0 ? kg(x.kg) : x.reps.reduce((a, r) => a + parseInt(r, 10), 0) + ' rep'}</b><span>{x.reps.join(' ')}</span></div>)}</div>;

const TEMPO_FERMO = { stato: 'fermo', secondi: 0, totale: 0, frazione: 0, nome: '', daFine: 0 };
function SchermoSeduta({ v, apriInfo }) {
  const orologio = usaTempo();
  const t = viva.guardata() ? TEMPO_FERMO : orologio;   // guardi un'altra seduta: il recupero non è il suo
  const b = v.blocco, primo = b.es[0], q0 = quadro(v, t);
  const fatto = b.libera < 0 && q0.fase !== 'recupero' && q0.fase !== 'pausa';
  const q = fatto ? Object.assign({}, q0, { fase: 'fatto', grande: 'FATTO', unita: '' }) : q0;
  const tempoGrande = q.fase === 'recupero' || q.fase === 'pausa';
  const p = b.es.length === 1 ? primo.prima : null;
  const d = p && primo.kg != null ? Math.round((primo.kg - p.kg) * 100) / 100 : null;
  const k = Math.max(0, b.libera), x = primo.serie[Math.min(k, primo.tot - 1)];
  const obiettivo = b.es.length === 1 && primo.fatte >= primo.tot && primo.kg > 0 && primo.serie.every(s => parseInt(s.rep, 10) >= (parseRepRange(primo.ex.reps).max || s.max));
  const dischi = !tempoGrande && b.es.length === 1 && primo.kg > 0 && usaBilanciere(primo.ex) ? scomponi(primo.kg) : null;
  const larga = larghezzaCifre(q.grande);
  const schermo = useRef(null); useSchermoVivo(schermo);
  const storia = !tempoGrande && !dischi && b.es.length === 1 && !(primo.ex.tec && TECNICHE[primo.ex.tec]) ? storiaBreve(v, primo, 4) : [];
  return (
    <header ref={schermo} onClick={tornaSu} className={cx('schermo', 'vivo', 'sch-seduta', 'f-' + q.fase, q.quasi && 'quasi')}>
      <div className="sch-alto"><span>{v.giorno.label} · settimana {v.week}</span><span>{v.completata ? 'chiusa' : 'es. ' + (v.cur + 1) + ' di ' + v.blocchi.length}</span></div>
      <div className="passi" role="group" aria-label="Avanzamento della seduta">
        {v.blocchi.map((z, i) => <button type="button" key={i} className={cx(z.stato, i === v.cur && 'ora')} onClick={() => viva.vai(i, true)} aria-label={'Vai all\'esercizio ' + (i + 1) + ', ' + z.es[0].ex.name} aria-current={i === v.cur ? 'step' : undefined}><i /></button>)}
      </div>
      {b.es.map(e => <button type="button" key={e.i} className="sch-nome" onClick={() => apriInfo(e.i)}>{e.ex.name}{e.ex._orig && <small> al posto di {e.ex._orig}</small>}</button>)}
      <div className="sch-centro">
        <div className={cx('cifra', fatto ? 'parola' : larga > 5.5 ? 'piccola' : larga > 3.2 ? 'media' : larga > 2.6 ? 'alta' : 'gigante')} role={tempoGrande ? 'timer' : undefined} aria-live="off"><b><Cifre t={q.grande} /><i className="cif-base" /></b>{q.unita && <span>{q.unita}</span>}</div>
        <div className="sch-lato">
          {fatto ? (q0.fase === 'finita' ? <React.Fragment><span>tutte le serie</span></React.Fragment> : <React.Fragment><span>poi</span><em>{q0.nome}</em></React.Fragment>)
            : tempoGrande || q.fase === 'via' ? <React.Fragment><span>{q.fase === 'via' ? 'adesso' : 'poi'} {(b.libera < 0 ? q.serie : q.quale).toLowerCase()}</span>{b.libera < 0 ? <em>{q.nome}</em> : null}{q.carico.split(' + ').map((c, i) => <b key={i}>{c.replace('× ', '×\u00a0')}</b>)}</React.Fragment>
            : <React.Fragment>{q.unita === 'kg' && <b className="mono">× {q.rep}</b>}<span>RIR {x.rir}</span></React.Fragment>}
        </div>
      </div>
      <div className="sch-fascia">
        {tempoGrande ? <Righello frazione={q.frazione} fermo={q.fase === 'pausa'} />
          : dischi && !dischi.err ? <React.Fragment><Bilanciere r={dischi} /><p>{testoDischi(dischi)}</p></React.Fragment>
          : dischi ? <p>{testoDischi(dischi)}</p>
          : storia.length ? <Storia voci={storia} />
          : <p>{primo.ex.tec && TECNICHE[primo.ex.tec] ? TECNICHE[primo.ex.tec].breve : b.es.length > 2 ? 'Una serie di ognuno, una dopo l\'altra, poi recuperi.' : b.es.length > 1 ? 'Una serie del primo, subito una del secondo, poi recuperi.' : primo.ex.equip || ''}</p>}
      </div>
      <div className="sch-basso">
        <span><Tacche tot={b.tot} fatte={b.libera < 0 ? b.tot : b.libera} />{b.libera < 0 ? b.tot + ' di ' + b.tot : qualeSerie(b, k)}</span>
        <span>{q.fase === 'pausa' ? 'in pausa' : tempoGrande ? 'su ' + mmss(t.totale) : orologio.stato === 'finito' && !fatto && !viva.guardata() && t.daFine >= VIA_SECONDI ? 'recupero finito da ' + mmss(t.daFine) : 'recupero ' + primo.logic.rest}</span>
      </div>
      <div className="sch-basso">
        {obiettivo ? <Stato tipo="ok">Massimo del range in tutte le serie: pronto a salire</Stato>
          : p ? <React.Fragment><span>{storia.length ? 'range ' + primo.ex.reps : 'Sett. ' + p.week + ': ' + (p.kg > 0 ? kg(p.kg) + ' kg × ' : '') + p.reps.join(' ') + (p.kg > 0 ? '' : ' rep')}</span>{d && !p.senza ? <Delta v={d} dec={decKg(d)} unita="kg" /> : <span>{p.kg > 0 ? 'stesso carico' : ''}</span>}</React.Fragment>
          : <span>{b.es.length > 1 ? 'Superset' : 'Prima volta: scegli tu il carico'}</span>}
      </div>
      <div className="sch-corto" aria-hidden="true">
        {tempoGrande ? <div className="sc-righello"><Righello frazione={q.frazione} fermo={q.fase === 'pausa'} /></div> : <span className="sc-lato"><Tacche tot={b.tot} fatte={b.libera < 0 ? b.tot : b.libera} />{b.libera < 0 ? b.tot + ' di ' + b.tot : qualeSerie(b, k)}</span>}
        <div className="sc-sotto"><span><b>{b.es.map(e => e.ex.name).join(' + ')}</b></span><span>{tempoGrande || q.fase === 'via' ? q.carico : q.unita === 'kg' ? '× ' + q.rep : ''}</span></div>
      </div>
    </header>
  );
}

// ---------- i tasti del recupero, sempre nello stesso posto ----------
function TastiTempo({ v, pagina, onTabellone, onFuori }) {
  const t = usaTempo(), modo = usaFinestrella();
  const corre = t.stato === 'corre', pausa = t.stato === 'pausa', attivo = corre || pausa, chiusa = !!v && v.completata;
  const b = (v && (pagina ? v.blocco : (v.prossima || {}).b || v.blocco)) || null;
  const prendi = () => { if (pagina) viva.tieni(true); }; // agire qui vuol dire farla: diventa quella in corso
  const avvia = () => { prendi(); const s = b ? recuperoSerie(b.es[0].ex.tec, Math.max(0, b.libera), parseRestSeconds(b.es[0].logic.rest)) : 90; tempo.avvia(s || 90, b ? b.es[0].ex.name : ''); };
  return (
    <Fuoco className="tasti tasti-tempo" role="group" aria-label="Recupero">
      <button type="button" className="tasto" disabled={chiusa && !attivo} onClick={() => { prendi(); tempo.aggiungi(30); }} aria-label="Aggiungi 30 secondi"><b className="mono">+30</b><span>secondi</span></button>
      {corre ? <Tasto icona="pausa" onClick={tempo.pausa}>Pausa</Tasto> : pausa ? <Tasto icona="avvia" onClick={tempo.riprendi}>Riprendi</Tasto> : <Tasto icona="avvia" disabled={chiusa} onClick={avvia} etichetta="Avvia il recupero senza segnare la serie">Avvia</Tasto>}
      <Tasto icona="salta" onClick={tempo.ferma} disabled={!attivo}>Salta</Tasto>
      {onTabellone && <Tasto icona="tabellone" disabled={chiusa} onClick={() => { prendi(); onTabellone(); }} etichetta="Tabellone a schermo intero">Tabellone</Tasto>}
      {finestrella.puo() && (modo === 'video' || modo === 'documento' ? <Tasto icona="stacca" acceso onClick={finestrella.chiudi} etichetta="Chiudi la finestrella">Rientra</Tasto>
        : <Tasto icona="stacca" disabled={modo === 'apre' || chiusa} onClick={() => { prendi(); finestrella.apri().then(ok => { if (ok && onFuori) onFuori(); }); }} etichetta="Stacca lo schermo in una finestrella">Stacca</Tasto>)}
    </Fuoco>
  );
}

// ---------- i tasti di un esercizio: carico, serie, ripetizioni, RIR ----------
function TastiEsercizio({ e, solo, apriInfo }) {
  const [errore, setErrore] = useState(null);
  const fila = useRef(null), mossa = useRef(false);
  const x = e.serie[e.attiva], scelto = parseInt(x.rep, 10) || x.max;
  const quante = Math.min(REP_MASSIME, Math.max(30, (x.max || 0) + 5, scelto + 2));
  // tasti chiari = il range dell'esercizio (o della fase, se la tecnica ne chiede un altro)
  const fascia = x.testo === String(e.logic.reps) ? parseRepRange(e.ex.reps) : x;
  // i tasti delle ripetizioni si aprono già sul numero previsto
  useLayoutEffect(() => {
    const f = fila.current, b = f && f.querySelector('[aria-pressed="true"]');
    if (b) f.scrollTo({ left: b.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: mossa.current && fxAcceso() ? 'smooth' : 'auto' });
    mossa.current = true;
  }, [e.i, e.attiva, e.ex.id]);
  useEffect(() => { if (!errore) return; const id = setTimeout(() => setErrore(null), 3500); return () => clearTimeout(id); }, [errore]);
  const correggi = e.scelta != null && x.fatta;
  return (
    <section className="es-tasti">
      {!solo && <div className="sez-t"><h3>{e.ex.name}</h3><span>{e.prima ? 'sett. ' + e.prima.week + ': ' + (e.prima.kg > 0 ? kg(e.prima.kg) + ' kg × ' : '') + e.prima.reps.join(' ') : ''}</span></div>}
      <div className="tasti tasti-carico">
        <button type="button" className="tasto" onClick={() => viva.passoKg(e.i, -2.5, true)} aria-label={'Togli 2,5 chili a ' + e.ex.name}><b className="mono">−2,5</b></button>
        <label className="tasto-campo">
          <input type="text" inputMode="decimal" enterKeyHint="done" value={String(e.rec.kg || '').replace('.', ',')} placeholder={e.proposto != null ? kg(e.proposto) : '0'}
            onChange={ev => setErrore(viva.scriviKg(e.i, ev.target.value))} onKeyDown={ev => { if (ev.key === 'Enter') ev.target.blur(); }} aria-label={'Chili di ' + e.ex.name} />
          <span>{e.kg === 0 ? 'corpo libero' : e.scritto == null && e.proposto != null ? 'kg proposti' : 'kg'}</span>
        </label>
        <button type="button" className="tasto" onClick={() => viva.passoKg(e.i, 2.5, true)} aria-label={'Aggiungi 2,5 chili a ' + e.ex.name}><b className="mono">+2,5</b></button>
      </div>
      {errore && <p className="msg-errore" role="alert">{errore}</p>}
      <div className="tasti tasti-serie" role="group" aria-label="Serie">
        {e.serie.map(s => (
          <button type="button" key={s.k} className={cx('serie', s.fatta && 'fatta', s.k === e.attiva && 'ora')} aria-pressed={e.scelta === s.k} onClick={() => viva.scegliSerie(e.i, e.scelta === s.k ? null : s.k)}
            aria-label={'Serie ' + s.nome + (s.fatta ? ', fatta, ' + (s.rep || 'senza') + ' ripetizioni' : ', prevista da ' + s.testo)}>
            <small>{s.fatta ? <Icona nome="spunta" size={12} /> : null}{s.nome}</small><b className="mono">{s.rep || s.testo}</b>
          </button>
        ))}
      </div>
      <div className="tasti tasti-rep" role="group" aria-label={'Ripetizioni della serie ' + x.nome}>
        <span className="tasto-nome">Rip.</span>
        <div className="striscia-tasti" ref={fila}>
          {Array.from({ length: quante }, (_, i) => i + 1).map(n => <button type="button" key={n} className={cx('mono', n >= fascia.min && n <= Math.max(fascia.max, x.max) && 'bersaglio')} aria-pressed={n === scelto} onClick={() => viva.scriviRep(e.i, e.attiva, n)}>{n}</button>)}
        </div>
      </div>
      {correggi ? (
        <div className="tasti tasti-aiuto"><span>Serie {x.nome} già fatta: tocca le ripetizioni per correggerla</span><button type="button" className="tasto" onClick={() => viva.togliSerie(e.i, e.attiva)}><span>Non fatta</span></button></div>
      ) : (
        <div className="tasti tasti-rir" role="group" aria-label="RIR della prima serie">
          <span className="tasto-nome">RIR</span>
          {[0, 1, 2, 3, 4, 5].map(n => <button type="button" key={n} className="mono" aria-pressed={String(e.rec.rir) === String(n)} onClick={() => viva.scriviRir(e.i, n)}>{n}</button>)}
        </div>
      )}
    </section>
  );
}
