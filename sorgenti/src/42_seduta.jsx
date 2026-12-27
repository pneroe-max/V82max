// ============================================================
// SEDUTA — lo schermo in alto, i tasti sotto, un arancio solo in basso.
// I conti e le azioni stanno nel motore (16_seduta_viva): qui si disegna.
// ============================================================

// immagine dell'esercizio: prova gli indirizzi in ordine, se mancano non mostra niente
function Immagine({ ex, classe = 'immagine' }) {
  const urls = useMemo(() => (EXERCISE_IMAGES[ex.id] || []).concat([ex.img, ex.img2].filter(Boolean)), [ex.id]);
  const [i, setI] = useState(0);
  useEffect(() => { setI(0); }, [ex.id]);
  if (!urls[i]) return null;
  return <img className={classe} src={urls[i]} alt="" loading="lazy" onError={() => setI(i + 1)} />;
}

// finestra: come si fa l'esercizio
function FinestraEsercizio({ ex, onChiudi, altri, scelto, onScegli }) {
  const tec = ex.tec && TECNICHE[ex.tec];
  const prof = ex.prof && PROFILI[ex.prof], moto = usaPalco() !== 'no' && motoDi(ex);
  return (
    <Finestra titolo={ex.name} onChiudi={onChiudi} larga>
      {altri && <Scelte etichetta="Esercizio" voci={altri} valore={scelto} onChange={onScegli} />}
      {moto ? <React.Fragment><Figura key={moto} moto={moto} /><LegendaFigura moto={moto} attrezzo={ex.equip} /></React.Fragment>
        : <React.Fragment><Immagine ex={ex} /><div className="etichette">{(ex.tags || []).map(t => <span key={t}>{NOMI_MUSCOLI[t] || t}</span>)}{ex.equip && <span>{ex.equip}</span>}</div></React.Fragment>}
      {ex.shortNote && <p className="testo-lungo">{ex.shortNote}</p>}
      {tec && <div><div className="etichetta">Tecnica · {tec.nome}</div><ol className="passaggi testo-lungo">{tec.passi.map((p, i) => <li key={i}>{p}</li>)}</ol></div>}
      {ex.execution && ex.execution.length > 0 && <div><div className="etichetta">Esecuzione</div><ol className="passaggi testo-lungo">{ex.execution.map((p, i) => <li key={i}>{p}</li>)}</ol></div>}
      {ex.cues && <div><div className="etichetta">Da ricordare</div><p className="testo-lungo">{ex.cues}</p></div>}
      {prof && <div><div className="etichetta">Carico {prof.t}</div><p className="testo-lungo">{prof.n}</p></div>}
      {(ex.badges || []).filter(b => TECH_INFO[b]).map(b => <div key={b}><div className="etichetta">{TECH_INFO[b].name}</div><p className="testo-lungo">{TECH_INFO[b].desc}</p></div>)}
      <Fila fine><Bottone tipo="pieno" onClick={onChiudi}>Chiudi</Bottone></Fila>
    </Finestra>
  );
}

// finestra: cambia l'esercizio con un'alternativa sullo stesso muscolo
function FinestraCambia({ exercise, hasSwap, vale, onPick, onReset, onChiudi, altri, scelto, onScegli }) {
  const [eq, setEq] = useState('');
  const primary = (exercise.tags || [])[0];
  const twinId = BUILTIN_TWIN[exercise.id];
  const twin = twinId ? EXERCISE_DB[twinId] : null;
  const refEquip = exercise.equip || (twin && twin.equip);
  const refTags = twin && twin.tags && twin.tags.length ? twin.tags : exercise.tags || [];
  const refWord = ((twin && twin.name) || exercise.name || '').toLowerCase().split(' ')[0];
  const alts = useMemo(() => Object.values(EXERCISE_DB).filter(e => e.id !== exercise.id && e.id !== twinId && !BUILTIN_TWIN[e.id] && (e.tags || []).indexOf(primary) === 0 && (!eq || e.equip === eq) && SWAP_EQUIP.indexOf(e.equip) >= 0).map(e => {
    let s = 0;
    if (refEquip && e.equip === refEquip) s -= 60;
    if (!!e.isCompound === !!exercise.isCompound) s -= 20;
    const t2 = refTags.slice(1);
    s -= (e.tags || []).slice(1).filter(t => t2.indexOf(t) >= 0).length * 8;
    if (refWord && refWord.length > 3 && e.name.toLowerCase().indexOf(refWord) === 0) s -= 45;
    if (e.lang !== 'it') s += 15;
    return { e, s };
  }).sort((a, b) => a.s - b.s || a.e.name.localeCompare(b.e.name)).map(x => x.e), [exercise.id, eq]);
  return (
    <Finestra titolo={'Cambia ' + exercise.name} onChiudi={onChiudi} larga>
      {altri && <Scelte etichetta="Quale esercizio" voci={altri} valore={scelto} onChange={onScegli} />}
      <p className="testo-lungo">{vale}</p>
      <Scelte etichetta="Attrezzo" voci={[{ id: '', nome: 'Tutti' }].concat(SWAP_EQUIP.map(x => ({ id: x, nome: x })))} valore={eq} onChange={setEq} />
      <p className="sotto">{alts.length} alternative per {(NOMI_MUSCOLI[primary] || primary || 'questo gruppo').toLowerCase()}</p>
      <Celle>
        {alts.slice(0, 60).map(e => <Riga key={e.id} onClick={() => onPick(e)} prima={<Immagine ex={e} classe="miniatura" />} nome={e.name} sotto={e.equip} freccia={false} />)}
      </Celle>
      {alts.length === 0 && <p className="vuoto sotto">Nessuna alternativa con questo attrezzo.</p>}
      <Fila fine>
        {hasSwap && <Bottone onClick={onReset}>Torna all'originale</Bottone>}
        <Bottone tipo="pieno" onClick={onChiudi}>Chiudi</Bottone>
      </Fila>
    </Finestra>
  );
}

// finestra: tutti gli esercizi, per saltare o chiudere prima della fine
function FinestraElenco({ v, onChiudi, onFine }) {
  const mancano = v.seriePreviste - v.serieFatte;
  return (
    <Finestra titolo={v.giorno.label + ' · ' + v.esercizi.length + ' esercizi'} onChiudi={onChiudi} larga>
      <Tab col="c-esercizi" testa={['', 'Esercizio', { n: 'Serie' }, { n: 'Stato' }]}>
        {v.blocchi.map(b => b.es.map(e => (
          <Tr key={e.i} onClick={() => { viva.vai(b.n, true); onChiudi(); }} classe={b.n === v.cur ? 'scelta' : ''}>
            <span className="s mono">{e.i + 1}</span>
            <span className="t">{e.ex.name}</span>
            <span className="n s mono">{e.tot} × {e.logic.reps}</span>
            <span className="n">{e.fatte >= e.tot ? <Stato tipo="ok">Fatto</Stato> : e.fatte ? <Stato tipo="meta">{e.fatte} di {e.tot}</Stato> : <Stato tipo="vuoto">Da fare</Stato>}</span>
          </Tr>
        )))}
      </Tab>
      <Fila fine>
        {v.iniziata && !v.completata && <Bottone onClick={() => { onChiudi(); if (mancano > 0) askConfirm('Chiudere la seduta adesso?', (mancano === 1 ? 'Manca 1 serie: resta segnata come non fatta.' : 'Mancano ' + mancano + ' serie: restano segnate come non fatte.') + ' La riapri dal riepilogo.', onFine, 'Chiudi la seduta'); else onFine(); }}>Chiudi la seduta</Bottone>}
        <Bottone tipo="pieno" onClick={onChiudi}>Torna alla seduta</Bottone>
      </Fila>
    </Finestra>
  );
}

// al posto dei tasti del recupero, quando ne è in corso un'altra
// due sedute con lo stesso nome si distinguono per settimana (o per scheda)
const nomeSeduta = (v, altra) => v.giorno.label + (!altra || altra.giorno.label !== v.giorno.label ? '' : altra.week !== v.week ? ' sett. ' + v.week : ' · ' + v.att.label);
function AltraInCorso({ v, qui, torna }) {
  const t = usaTempo(), attivo = t.stato === 'corre' || t.stato === 'pausa', nome = nomeSeduta(v, qui);
  return (
    <div className="tasti altra">
      <p><b>Stai guardando {nomeSeduta(qui, v)}.</b> In corso c'è {nome}{attivo ? <React.Fragment>, recupero <span className="mono">{mmss(t.secondi)}</span></React.Fragment> : null}.</p>
      <button type="button" className="tasto" onClick={torna}><Icona nome="sinistra" size={20} /><span>Torna a {nome}</span></button>
    </div>
  );
}

// la prima volta che parte un recupero: vuoi l'avviso anche fuori dall'app?
function InvitoAvviso() {
  const t = usaTempo();
  const [esito, setEsito] = useState(null);
  const chiuso = storage.get('avviso_chiesto') === true;
  if (esito === 'no' || (chiuso && !esito)) return null;
  if (!esito && (t.stato !== 'corre' || avvisi.permesso() !== 'default')) return null;
  const rispondi = async si => {
    storage.set('avviso_chiesto', true);
    if (!si) { setEsito('no'); return; }
    setEsito('attesa'); const p = await avvisi.accendi(); setEsito(p === 'granted' ? 'si' : p === 'denied' ? 'negato' : 'rimandato');
  };
  if (esito === 'si') return <div className="avviso" role="status"><Stato tipo="ok">Avviso acceso: arriva quando il recupero finisce e sei su un'altra app</Stato></div>;
  if (esito === 'rimandato') return <div className="avviso" role="status"><Stato tipo="vuoto">Non hai risposto: lo accendi quando vuoi da Impostazioni › Generale</Stato></div>;
  if (esito === 'negato') return <div className="avviso" role="status"><Stato tipo="att">Il telefono ha bloccato gli avvisi: si riaccendono dalle impostazioni del sito</Stato></div>;
  return (
    <div className="avviso">
      <div className="cresce">
        <b>Ti avviso quando il recupero finisce?</b>
        <p>Vibra anche se sei su un'altra app, con «Serie fatta» già lì. Con la finestrella aperta arriva sempre; senza, dopo circa un minuto il telefono può fermare l'app.</p>
        <Fila><Bottone onClick={() => rispondi(true)} disabled={esito === 'attesa'}>Accendi l'avviso</Bottone><Bottone tipo="testo" onClick={() => rispondi(false)}>No, grazie</Bottone></Fila>
      </div>
    </div>
  );
}

// la seduta da mostrare l'ha già aperta la navigazione, nel motore
function Seduta() {
  const nav = useNav();
  const [fin, setFin] = useState(null); // {tipo:'info'|'cambia'|'elenco', idx}
  const tocco = useRef(null);
  const v = usaSeduta(true);
  useSchermoAcceso(true);
  useEffect(() => () => { flushSaves(); viva.lascia(); }, []);
  // le figure degli esercizi che vengono si preparano in disparte quando la pagina è ferma: al recupero sono già pronte
  const daQui = v && v.blocco ? v.blocco.es[0].i : 0;
  useEffect(() => { const nomi = v ? Array.from(new Set(v.esercizi.slice(daQui).map(e => motoDi(e.ex)).filter(Boolean))) : [], t = setTimeout(() => { if (nomi.length) palco3.scalda(nomi); }, 900); return () => clearTimeout(t); }, [daQui]);
  if (!v || !v.blocco) return (
    <div className="pagina">
      <Testa etichetta="Seduta" valore="—" />
      <p className="testo-lungo">Questo giorno non ha esercizi. Aggiungili da Impostazioni › Schede.</p>
      <Azioni><Bottone tipo="pieno" cresce onClick={nav.chiudi}>Torna indietro</Bottone></Azioni>
    </div>
  );
  // ne stai guardando un'altra mentre una è in corso: qui si legge e si corregge, ma per segnare serie si chiede
  const altra = viva.guardata() ? viva.inCorso() : null;
  const b = v.blocco, ultimo = v.cur >= v.blocchi.length - 1;
  const poi = v.prossima ? v.prossima.b : null;
  const restano = v.seriePreviste - v.serieFatte;
  const vaiA = n => viva.vai(n, true);
  const serie = () => {
    if (altra) { askConfirm('Passare a ' + nomeSeduta(v, altra) + '?', nomeSeduta(altra, v) + ' resta salvata e la riprendi quando vuoi, ma il suo recupero si ferma.', () => viva.serieFatta(true), 'Passa a ' + nomeSeduta(v, altra)); return; }
    // la finestrella può aprirsi da sola: serve un tocco, e questo lo è
    if (viva.serieFatta(true) && storage.get('pip_auto') === true && !finestrella.modo() && finestrella.puo()) finestrella.apri();
  };
  const chiudi = () => { viva.completa(true, true); nav.sostituisci({ tipo: 'riepilogo', scheda: v.att.id, giorno: v.giorno.id, week: v.week }); };
  let principale;
  if (v.completata) principale = <Bottone cresce onClick={() => viva.completa(false, true)} sotto="tocca per riaprirla">Seduta chiusa</Bottone>;
  else if (b.libera >= 0) principale = <Bottone tipo="pieno" cresce onClick={serie} sotto={numeriBlocco(b, b.libera)}>{dettoSerie(b, b.libera)}</Bottone>;
  else if (poi && !(ultimo && poi.n < v.cur)) principale = <Bottone tipo="pieno" cresce onClick={() => vaiA(poi.n)} sotto={poi.es.map(e => e.ex.name).join(' + ')}>Esercizio successivo</Bottone>;
  else principale = <Bottone tipo="pieno" cresce onClick={chiudi} sotto={restano > 0 ? quanti(restano, 'serie saltata', 'serie saltate') : 'e vedi il riepilogo'}>Chiudi la seduta</Bottone>;

  return (
    <div className="pagina seduta" onTouchStart={e => { tocco.current = e.target.closest && e.target.closest('.rotella, .scelte, .velo, input') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={e => {
        const da = tocco.current; tocco.current = null; if (!da) return;
        const dx = e.changedTouches[0].clientX - da.x, dy = e.changedTouches[0].clientY - da.y;
        if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * .6) return;
        if (dx < 0 && !ultimo) vaiA(v.cur + 1);
        if (dx > 0 && v.cur > 0) vaiA(v.cur - 1);
      }}>
      <SchermoSeduta v={v} apriInfo={idx => setFin({ tipo: 'info', idx })} />
      {altra ? <AltraInCorso v={altra} qui={v} torna={() => { const c = viva.corrente(); nav.sostituisci({ tipo: 'seduta', scheda: c.scheda, giorno: c.giorno, week: c.week }); }} />
        : <TastiTempo v={v} pagina onTabellone={() => nav.tabellone(true)} />}
      {b.es.map(e => <TastiEsercizio key={e.i} e={e} solo={b.es.length === 1} />)}
      <InvitoAvviso />
      <div className="tasti tasti-altri">
        <Tasto icona="info" onClick={() => setFin({ tipo: 'info', idx: b.es[0].i })}>Come si fa</Tasto>
        <Tasto icona="scambia" onClick={() => setFin({ tipo: 'cambia', idx: b.es[0].i })}>Cambia</Tasto>
        <Tasto icona="elenco" onClick={() => setFin({ tipo: 'elenco' })}>Elenco</Tasto>
        <Tasto icona="esci" onClick={nav.chiudi}>Esci</Tasto>
      </div>

      <Azioni>
        <Bottone alto icona="sinistra" disabled={v.cur === 0} onClick={() => vaiA(v.cur - 1)} etichetta="Esercizio precedente" />
        {principale}
        <Bottone alto icona="destra" disabled={ultimo} onClick={() => vaiA(v.cur + 1)} etichetta="Esercizio successivo" />
      </Azioni>

      {fin && fin.tipo === 'info' && <FinestraEsercizio ex={v.esercizi[fin.idx].ex} onChiudi={() => setFin(null)} altri={b.es.length > 1 && b.es.some(e => e.i === fin.idx) ? b.es.map(e => ({ id: e.i, nome: e.ex.name })) : null} scelto={fin.idx} onScegli={idx => setFin({ tipo: 'info', idx })} />}
      {fin && fin.tipo === 'cambia' && <FinestraCambia key={fin.idx} exercise={v.esercizi[fin.idx].ex} hasSwap={!!v.esercizi[fin.idx].ex._orig} onChiudi={() => setFin(null)}
        vale={viva.soloQui(fin.idx) ? "Corregge solo questa seduta: la scheda resta com'è." : v.esercizi[fin.idx].fatte ? 'Vale da oggi in avanti. Le serie già fatte passano a quello nuovo.' : "Vale da oggi in avanti, finché non torni all'originale."}
        altri={b.es.length > 1 ? b.es.map(e => ({ id: e.i, nome: e.ex.name })) : null} scelto={fin.idx} onScegli={idx => setFin({ tipo: 'cambia', idx })}
        onPick={alt => { viva.cambiaEsercizio(fin.idx, alt.id); setFin(null); }} onReset={() => { viva.cambiaEsercizio(fin.idx, null); setFin(null); }} />}
      {fin && fin.tipo === 'elenco' && <FinestraElenco v={v} onChiudi={() => setFin(null)} onFine={chiudi} />}
    </div>
  );
}

// ---------- riepilogo di fine seduta ----------
function Riepilogo({ scheda, giorno, week }) {
  const nav = useNav();
  React.useSyncExternalStore(viva.ascolta, viva.versione);
  const v = vistaSeduta({ scheda, giorno, week, cur: 0, scelte: null });
  const r = useMemo(() => riepilogoSeduta(v), [v]);
  if (!r) return <div className="pagina"><Testa etichetta="Riepilogo" valore="—" /><Azioni><Bottone tipo="pieno" cresce onClick={nav.chiudi}>Torna indietro</Bottone></Azioni></div>;
  const tonn = r.tonn >= 1000, p = r.prima, dT = p && p.tonn > 0 ? (r.tonn - p.tonn) / p.tonn * 100 : null;
  const carico = x => x.kg > 0 ? kg(x.kg) + ' × ' + x.reps.join(' ') : x.reps.join(' ') + ' rep';
  return (
    <div className="pagina">
      <Testa etichetta={v.giorno.label + ' · settimana ' + v.week} lato={v.completata ? 'chiusa' : 'in corso'} valore={r.tonn > 0 ? tonn ? num(r.tonn / 1000, 2) : intero(r.tonn) : r.serie + ' di ' + r.previste} unita={r.tonn > 0 ? tonn ? 'tonnellate' : 'chili' : 'serie'}>
        <Confronto>{dT != null ? <React.Fragment><Delta v={dT} dec={1} unita="%" /><span>sulla settimana {p.week}: {num(p.tonn / 1000, 2)} t</span></React.Fragment> : <span>{p ? "la volta prima non c'erano carichi" : 'è la prima volta: il confronto arriva dalla prossima'}</span>}</Confronto>
        <Secondari voci={[
          { v: r.serie + '/' + r.previste, e: 'serie' + (p ? ', prima ' + p.serie : ''), c: 'serie' },
          { v: r.minuti != null ? r.minuti + "'" : '—', e: 'minuti' + (p && p.minuti != null ? ', prima ' + p.minuti : ''), c: '' },
          { v: String(r.record.length), e: 'record' }
        ]} />
      </Testa>
      {r.record.length > 0 && <Sezione titolo="Record" lato="massimale stimato">
        <Celle>{r.record.map(x => <Riga key={x.i} nome={x.nome} sotto={kg(x.migliore.kg) + ' kg × ' + x.migliore.rep} val={<span className="mono">{num(x.e1rm, 1)} kg</span>} stato={<Delta v={x.guadagno} dec={1} />} />)}</Celle>
      </Sezione>}
      <Sezione titolo="Esercizio per esercizio" lato={p ? 'sotto, la volta prima' : null}>
        {r.righe.length === 0 ? <p className="vuoto">Nessuna serie segnata.</p> : <Celle>{r.righe.map(x => {
          const d = x.prima && x.kg != null ? x.kg - x.prima.kg : null;
          const rep = x.prima ? x.reps.reduce((a, n) => a + (parseInt(n, 10) || 0), 0) - x.prima.reps.reduce((a, n) => a + n, 0) : null;
          return (
            <div key={x.i} className="riga riga-conf">
              <span className="cresce"><span className="nome">{x.nome}</span><span className="conf mono">{carico(x)}</span>{x.prima && <span className="conf mono sotto">{carico(x.prima)}</span>}</span>
              {x.prima ? d ? <Delta v={d} dec={decKg(d)} unita="kg" /> : rep ? <Delta v={rep} dec={0} unita="rep" /> : <Stato tipo="ok">uguale</Stato> : <span className="sotto">{x.tolto ? 'tolto dalla scheda' : 'prima volta'}</span>}
            </div>
          );
        })}</Celle>}
      </Sezione>
      {r.tonn > 0 && <p className="sotto">Le tonnellate contano solo i chili che hai scritto: a corpo libero valgono zero.</p>}
      <Azioni>
        <Bottone alto onClick={() => { nav.sostituisci({ tipo: 'seduta', scheda, giorno, week }); }}>Rivedi le serie</Bottone>
        <Bottone tipo="pieno" cresce onClick={() => nav.vai('oggi')}>Fine</Bottone>
      </Azioni>
    </div>
  );
}
