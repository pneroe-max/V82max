// ============================================================
// ALLENAMENTO — la mappa del blocco: ogni cella è una seduta.
// Si tocca una cella e sotto c'è cosa si fa, o cosa hai fatto.
// ============================================================
function MappaBlocco({ cfg, log, sel, prossima, onSel }) {
  const giorni = cfg.days || [];
  return (
    <div className="mappa" style={{ '--col': giorni.length }} role="group" aria-label="Mappa del blocco">
      <span className="mp-t">sett.</span>
      {giorni.map(d => <span key={d.id} className="mp-t">{(d.dayName || d.label).toLowerCase()}</span>)}
      {cfg.weeks.map(w => {
        const scarico = ((cfg.phase || {})[w] || {}).load === 'deload';
        return (
          <React.Fragment key={w}>
            <span className={cx('mp-s', w === sel.week && 'ora')}>{w}</span>
            {giorni.map(d => {
              const st = statoGiorno(cfg, log, w, d, prossima), dl = (log[w] || {})[d.id], t = st === 'fatta' ? tonnellaggio(dl) : 0;
              return (
                <button type="button" key={d.id} className={cx('mp-c', st, scarico && 'scarico')} aria-pressed={sel.week === w && sel.giorno === d.id} onClick={() => onSel({ week: w, giorno: d.id })}
                  aria-label={'Settimana ' + w + ', ' + d.label + ', ' + PAROLA_GIORNO[st].toLowerCase() + (scarico ? ', scarico' : '')}>
                  {st === 'fatta' ? (t > 0 ? num(t / 1000, 1) : <Icona nome="spunta" size={14} />) : st === 'corso' ? serieDi(dl) + '/' + serieGiorno(cfg, w, d) : serieGiorno(cfg, w, d)}
                </button>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function Allenamento() {
  const nav = useNav();
  const att = schedaAttiva(), s = sedutaDiOggi();
  const [sel, setSel] = useState(() => s && s.giorno ? { week: s.week, giorno: s.giorno.id } : null);
  if (!att || !s || !s.giorno) return <div className="pagina"><Testa etichetta="Allenamento" valore="—" /><p className="testo-lungo">Nessuna scheda in uso.</p><Azioni><Bottone tipo="pieno" cresce onClick={() => nav.vai('impostazioni', 'schede')}>Scegli una scheda</Bottone></Azioni></div>;
  const cfg = att.config, log = logDi(cfg.storageKey), giorni = cfg.days || [];
  const prossima = s.completata ? null : s;
  const qui = sel && giorni.some(d => d.id === sel.giorno) && cfg.weeks.includes(sel.week) ? sel : { week: s.week, giorno: s.giorno.id };
  const v = vistaSeduta({ scheda: att.id, giorno: qui.giorno, week: qui.week, cur: 0, scelte: null });
  const st = statoGiorno(cfg, log, qui.week, v.giorno, prossima);
  const w = qui.week, prec = cfg.weeks[cfg.weeks.indexOf(w) - 1];
  const somma = (sett, f) => giorni.reduce((a, d) => a + f((log[sett] || {})[d.id]), 0);
  const tonn = somma(w, tonnellaggio) / 1000, tonnPrima = prec != null ? somma(prec, tonnellaggio) / 1000 : null;
  const fatte = giorni.filter(d => ((log[w] || {})[d.id] || {}).completato).length;
  const fase = (cfg.phase || {})[w] || {};
  const apri = () => nav.apri({ tipo: 'seduta', scheda: att.id, giorno: qui.giorno, week: w });
  return (
    <div className="pagina">
      <Testa etichetta={'Settimana ' + w + ' di ' + cfg.weeks.length} lato={att.label} valore={fatte + '/' + giorni.length} unita="sedute">
        <Confronto>{fase.variable ? <span>{fase.variable}</span> : fase.name ? <span>{fase.name}</span> : null}</Confronto>
        <Secondari voci={[
          { v: intero(somma(w, serieDi)), e: 'serie fatte', c: 'serie' },
          { v: num(tonn, 1), e: 'tonnellate', c: 't' },
          tonnPrima != null && { v: num(tonnPrima, 1), e: 'la settimana prima', c: 't prima' }
        ]} />
      </Testa>

      <Sezione titolo="Il blocco" lato="tocca una seduta">
        <MappaBlocco cfg={cfg} log={log} sel={qui} prossima={prossima} onSel={setSel} />
        <div className="legenda"><Stato tipo="ok">fatta, tonnellate</Stato><Stato tipo="meta">in corso</Stato><Stato tipo="ora">prossima</Stato><Stato tipo="vuoto">da fare, serie</Stato></div>
      </Sezione>

      <Sezione titolo={v.giorno.label + ' · settimana ' + w} lato={<StatoGiorno stato={st} />}>
        <Celle>
          {v.esercizi.map(e => (
            <div key={e.i} className="riga">
              <span className="cresce"><span className="nome">{e.ex.name}</span><span className="sotto">{e.tot} × {e.logic.reps} · RIR {e.logic.rir}{e.ex.sup ? ' · superset ' + e.ex.sup : ''}{e.ex.tec && TECNICHE[e.ex.tec] ? ' · ' + TECNICHE[e.ex.tec].nome.toLowerCase() : ''}</span></span>
              <span className="val mono">{e.fatte ? (e.kg > 0 ? kg(e.kg) + ' × ' : '') + e.serie.filter(x => x.fatta).map(x => x.rep || '—').join(' ') : e.kg > 0 ? kg(e.kg) + ' kg' : ''}</span>
            </div>
          ))}
        </Celle>
      </Sezione>

      <Azioni>
        <Bottone tipo="pieno" cresce corto={st === 'fatta' ? 'Vedi' : null} onClick={() => st === 'fatta' ? nav.apri({ tipo: 'riepilogo', scheda: att.id, giorno: qui.giorno, week: w }) : apri()} sotto={'settimana ' + w + (v.giorno.dayName ? ' · ' + v.giorno.dayName.toLowerCase() : '')}>
          {(st === 'fatta' ? 'Riepilogo ' : st === 'corso' ? 'Riprendi ' : 'Inizia ') + v.giorno.label}</Bottone>
        <Bottone alto onClick={() => nav.vai('impostazioni', 'schede')}>Cambia scheda</Bottone>
      </Azioni>
    </div>
  );
}
