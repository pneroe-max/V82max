// ============================================================
// OGGI — sullo schermo il peso medio, poi la settimana, la seduta, i pasti
// ============================================================

// peso medio per settimana, andamento e giudizio rispetto alla fase
function andamentoPeso() {
  const f = faseAttiva();
  const peso = storage.get('peso') || {};
  const sett = Object.keys(peso).map(Number).filter(w => (peso[w] || {}).media > 0).sort((a, b) => a - b);
  const ult = sett.length ? peso[sett[sett.length - 1]].media : null;
  let ritmo = null;
  if (sett.length >= 2) {
    const da = sett[Math.max(0, sett.length - 4)], a = sett[sett.length - 1];
    if (a > da) ritmo = (peso[a].media - peso[da].media) / (a - da);
  }
  const stato = ritmo == null ? null : ritmo < f.min ? 'sotto' : ritmo > f.max ? 'sopra' : 'ok';
  return { f, peso, sett, ult, ritmo, stato, punti: sett.slice(-10).map(w => peso[w].media) };
}
const PAROLA_RITMO = { ok: 'Nel ritmo', sotto: 'Sotto il ritmo', sopra: 'Sopra il ritmo' };
function StatoRitmo({ stato }) {
  if (!stato) return null;
  return <Stato tipo={stato === 'ok' ? 'ok' : 'att'}>{PAROLA_RITMO[stato]}</Stato>;
}

// finestra per segnare il peso di oggi
function FinestraPeso({ onChiudi }) {
  const oggi = GIORNI_SETT[new Date().getDay()];
  const sett = settimanaCorrente();
  const gia = ((storage.get('peso') || {})[sett] || {})[oggi] || '';
  const [v, setV] = useState(gia ? String(gia).replace('.', ',') : '');
  const n = parseFloat(String(v).replace(',', '.'));
  const valido = !isNaN(n) && n > 20 && n < 300;
  const salva = () => {
    if (!valido) return;
    const d = storage.get('peso') || {};
    if (!d[sett]) d[sett] = { media: 0, note: '' };
    d[sett][oggi] = String(Math.round(n * 10) / 10);
    d[sett].media = mediaSett(d[sett]);
    storage.set('peso', d);
    onChiudi();
  };
  return (
    <Finestra titolo="Peso di oggi" onChiudi={onChiudi}>
      <Campo etichetta={'Chili, a digiuno · settimana ' + sett} errore={v && !valido ? 'Scrivi un peso in chili, per esempio 92,4' : null}>
        <input type="text" inputMode="decimal" autoFocus value={v} onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') salva(); }} placeholder="92,4" />
      </Campo>
      <Fila fine>
        <Bottone onClick={onChiudi}>Annulla</Bottone>
        <Bottone tipo="pieno" onClick={salva} disabled={!valido}>{gia ? 'Correggi peso' : 'Salva peso'}</Bottone>
      </Fila>
    </Finestra>
  );
}

// avviso: backup vecchio (e backup automatico ogni tot giorni)
function AvvisoBackup() {
  const [chiuso, setChiuso] = useState(false);
  const giorni = giorniDaBackup();
  const dati = quantiDati();
  const haRoba = dati.sedute > 0 || dati.pesate > 2;
  useEffect(() => { chiediPersistenza(null); }, []);
  useEffect(() => {
    if (!haRoba || storage.get('backup_auto') === false) return;
    const g = giorniDaBackup();
    if (g === null || g >= BACKUP_OGNI_GIORNI) { const t = setTimeout(() => scaricaBackup(true), 2500); return () => clearTimeout(t); }
  }, []);
  if (chiuso || !haRoba || (giorni !== null && giorni < BACKUP_OGNI_GIORNI)) return null;
  return (
    <div className="avviso" role="status">
      <div className="cresce">
        <Stato tipo="att">{giorni === null ? 'Nessun backup' : 'Ultimo backup: ' + giorniFa(giorni).toLowerCase()}</Stato>
        <p>{quanti(dati.sedute, 'seduta', 'sedute')} e {quanti(dati.pesate, 'pesata', 'pesate')} stanno solo su questo telefono.</p>
        <Fila>
          <Bottone tipo="pieno" onClick={() => { if (scaricaBackup(false)) setChiuso(true); }}>Scarica backup</Bottone>
          <Bottone onClick={() => setChiuso(true)}>Dopo</Bottone>
        </Fila>
      </div>
    </div>
  );
}

// avviso: verifica calorie dal peso medio (solo quando è ora e sei fuori ritmo)
function AvvisoCalorie({ sempre, onFatto }) {
  const rinfresca = useRinfresca();
  const [esito, setEsito] = useState(null);
  const v = verificaCalorie();
  if (esito) return <div className="avviso" role="status"><div className="cresce"><Stato tipo="ok">Calorie aggiornate</Stato>{esito.map((t, i) => <p key={i}>{t}</p>)}</div></div>;
  if (v.stato === 'pochi') {
    if (!sempre) return null;
    return <p className="testo-lungo">Servono 3 settimane complete con almeno 3 pesate ciascuna: ne hai <b>{v.piene}</b>. Poi ogni 2 settimane ti propongo se alzare o abbassare le calorie.</p>;
  }
  const fuori = v.stato !== 'ok';
  if (!sempre && !(v.dovuta && fuori)) return null;
  const segno = v.stato === 'sotto' ? 1 : -1;
  const prev = fuori ? anteprimaVerifica(segno) : [];
  return (
    <div className="avviso">
      <div className="cresce">
        <StatoRitmo stato={v.stato} />
        <p><b>{kgSett(v.rate)}</b> tra le settimane {v.da} e {v.a}. Atteso in {v.fase.label.toLowerCase()}: {v.fase.testo}.</p>
        {fuori && [...new Set(prev.map(x => x.p.nome + ' ' + (x.p.dg > 0 ? '+' : '') + x.p.dg + ' g'))].map((t, i) => <p key={i}>{t}{prev.length > 1 ? ' nelle diete in uso' : ''}</p>)}
        {fuori && prev.length === 0 && <p>Nessun carboidrato base nelle diete in uso: correggi a mano di {segno > 0 ? '+' : '−'}40 g di carboidrati.</p>}
        {!v.dovuta && <p>Prossima verifica tra {Math.max(1, 14 - v.giorni)} giorni.</p>}
        {v.dovuta && <Fila>
          {fuori && prev.length > 0 && <Bottone tipo="pieno" onClick={() => { setEsito(applicaVerifica(segno)); onFatto && onFatto(); }}>{segno > 0 ? 'Aggiungi 150 kcal' : 'Togli 150 kcal'}</Bottone>}
          <Bottone tipo={fuori && prev.length > 0 ? 'neutro' : 'pieno'} onClick={() => { registraVerifica(fuori ? 'rinviata' : 'confermata'); rinfresca(); onFatto && onFatto(); }}>{fuori ? 'Rimanda di 2 settimane' : 'Va bene così'}</Bottone>
        </Fila>}
      </div>
    </div>
  );
}

// ---------- stato di una seduta: una sola regola per mappa, settimana e righe ----------
function statoGiorno(cfg, log, week, d, prossima) {
  const dl = (log[week] || {})[d.id] || {}, fatte = serieDi(dl);
  if (dl.completato) return 'fatta';
  if (fatte > 0) return 'corso';
  return prossima && prossima.week === week && prossima.giorno && prossima.giorno.id === d.id ? 'prossima' : 'dafare';
}
const PAROLA_GIORNO = { fatta: 'Fatta', corso: 'In corso', prossima: 'Prossima', dafare: 'Da fare' };
const StatoGiorno = ({ stato }) => <Stato tipo={{ fatta: 'ok', corso: 'meta', prossima: 'ora', dafare: 'vuoto' }[stato]}>{PAROLA_GIORNO[stato]}</Stato>;
const serieGiorno = (cfg, week, d) => (cfg.exercises[d.id] || []).reduce((a, e) => a + (parseInt((cfg.applyLogic(e, week) || {}).sets, 10) || 0), 0);

// ---------- la settimana: un tasto per giorno, giù e scuro quando è fatta; il riposo è un posto vuoto ----------
function Settimana({ s, apri }) {
  const cfg = s.cfg, log = logDi(cfg.storageKey), oggi = nomeOggi(), pros = s.completata ? null : s;
  const col = ORDINE_GIORNI.map(g => ({ g: NOMI_GIORNI[g], d: (cfg.days || []).find(x => String(x.dayName || '').toUpperCase().slice(0, 3) === NOMI_GIORNI[g]) }));
  // schede senza giorni della settimana: un tasto per seduta
  const voci = col.filter(x => x.d).length >= (cfg.days || []).length ? col : (cfg.days || []).map(d => ({ g: d.dayName || '', d }));
  return (
    <div className="settimana" role="group" aria-label={'Settimana ' + s.week}>
      {voci.map((x, i) => {
        const qui = !!x.g && x.g === oggi, nome = <small>{qui ? 'OGGI' : x.g}</small>;
        if (!x.d) return <div key={i} className={cx('giorno riposo', qui && 'oggi')}>{nome}<b>riposo</b></div>;
        const st = statoGiorno(cfg, log, s.week, x.d, pros);
        return <button type="button" key={i} className={cx('giorno', st, qui && 'oggi', /\S{6}/.test(x.d.label) && 'fitto')} onClick={() => apri(x.d.id, s.week)} aria-label={[x.g, qui && 'oggi', x.d.label, PAROLA_GIORNO[st].toLowerCase()].filter(Boolean).join(', ')}>{nome}<b>{x.d.label}</b><i className="led" /></button>;
      })}
    </div>
  );
}
// la seduta che viene, sotto la settimana: nome, muscoli e quanto è lunga
function TastoSeduta({ s, stato, apri }) {
  const d = s.giorno, n = s.lista.length, serie = serieGiorno(s.cfg, s.week, d), dur = String(d.dur || '').trim();
  const min = dur.match(/^(~?)\s*(\d+(?:\s*[-–]\s*\d+)?)\s*(?:min\w*\.?|')?$/i);
  return (
    <button type="button" className="tasto-seduta" onClick={apri}>
      <span className="ts-alto"><b>{d.label}</b><StatoGiorno stato={stato} /><Icona nome="destra" size={18} /></span>
      {d.subtitle && <span className="ts-nota">{d.subtitle}</span>}
      <span className="ts-numeri">
        <span><b>{n}</b> {n === 1 ? 'esercizio' : 'esercizi'}</span><span><b>{serie}</b> serie</span>
        {min ? <span><b>{min[1] + min[2]}</b> min</span> : dur ? <span className={dur.length > 12 ? 'larga' : undefined}>{dur}</span> : null}
      </span>
    </button>
  );
}
// i pasti di oggi: quelli passati sono tasti già giù, il prossimo ha la lucina e dice fra quanto
function PastiOggi({ o, tot, apri, cambia }) {
  const adesso = new Date(), ora = adesso.getHours() * 60 + adesso.getMinutes();
  const pasti = o.dieta.meals || [], prossimo = prossimoPasto(pasti, ora);
  return (
    <div className="tab pasti" role="group" aria-label="Pasti di oggi">
      {pasti.map((m, i) => {
        const t = minutiDi(m.time), viene = m === prossimo, via = !viene && t < ora, k = intero(sumMacros(m.items || []).kcal), manca = viene && (t === ora ? 'adesso' : 'tra ' + oreMinuti(t - ora));
        return (
          <button type="button" key={m.id || i} className={cx('tr c-pasti', viene ? 'ora' : via && 'via')} onClick={apri} aria-label={[m.name, m.time, k + ' chilocalorie', viene ? 'prossimo, ' + manca : via && 'passato'].filter(Boolean).join(', ')}>
            <i className="led" /><span className="mono s">{m.time || ''}</span>
            <span className="t">{m.name}{manca && <span className="sotto">{manca}</span>}</span>
            <span className="n">{k}</span>
          </button>
        );
      })}
      <div className="tr totale"><span>P<b>{intero(tot.p)}</b></span><span>C<b>{intero(tot.c)}</b></span><span>G<b>{intero(tot.f)}</b></span><strong>{intero(tot.kcal)}<small>kcal</small></strong></div>
      {cambia && <button type="button" className="tr azione" onClick={cambia.fai}>{cambia.nome}</button>}
    </div>
  );
}

const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
function Oggi() {
  const nav = useNav();
  const rinfresca = useRinfresca();
  useMinuto();
  const [pesa, setPesa] = useState(false);
  const inCorso = viva.inCorso();
  const a = andamentoPeso(), s = sedutaDiOggi(), o = dietaDiOggi();
  const adesso = new Date(), oggi = GIORNI_SETT[adesso.getDay()];
  const pesoOggi = ((a.peso[settimanaCorrente()] || {})[oggi]) || '';
  const tot = o.dieta ? dietTotals(o.dieta) : null;
  const altro = o.tipo === 'allenamento' ? 'riposo' : 'allenamento';
  const apri = (giorno, week, scheda) => nav.apri({ tipo: 'seduta', scheda: scheda || s.att.id, giorno, week });
  const apriSeduta = () => s && s.giorno && apri(s.giorno.id, s.week);
  const stato = s && s.giorno ? statoGiorno(s.cfg, logDi(s.cfg.storageKey), s.week, s.giorno, s) : null;
  return (
    <div className="pagina">
      <Testa etichetta={'Peso medio · settimana ' + settimanaCorrente()} lato={NOMI_GIORNI[oggi].toLowerCase() + ' ' + adesso.getDate() + ' ' + MESI[adesso.getMonth()]} valore={a.ult ? num(a.ult, 1) : '—'} unita="kg">
        <Confronto>
          {a.ritmo != null ? <React.Fragment><Delta v={a.ritmo} dec={2} unita="kg a settimana" /><StatoRitmo stato={a.stato} /></React.Fragment>
            : <span>Segna il peso per qualche settimana e vedrai il ritmo.</span>}
        </Confronto>
        {a.punti.length > 1 && <Linea punti={a.punti} altezza={48} />}
        <Secondari voci={[
          { v: a.f.label, e: 'fase', c: '' },
          s && { v: (s.totGiorni - s.restaSett) + '/' + s.totGiorni, e: 'sedute, sett. ' + s.week },
          tot && { v: intero(tot.kcal), e: 'kcal oggi', c: 'kcal' }
        ]} />
      </Testa>

      <AvvisoBackup />
      <AvvisoCalorie onFatto={rinfresca} />

      <Sezione titolo={s ? 'Settimana ' + s.week + ' di ' + s.cfg.weeks.length : 'Allenamento'} lato={s ? s.att.label : null}>
        {s && s.giorno ? <div className="vasca"><Settimana s={s} apri={apri} /><TastoSeduta s={s} stato={stato} apri={apriSeduta} /></div> : <p className="vuoto">Nessuna scheda in uso. Importala o creala da Impostazioni.</p>}
      </Sezione>

      <Sezione titolo={'Pasti · giorno di ' + (o.tipo || '—')} lato={o.manuale ? 'scelta fissa' : o.forzata ? 'scelta da te' : 'automatica'}>
        {o.dieta ? (
          <PastiOggi o={o} tot={tot} apri={() => nav.apri({ tipo: 'dieta' })}
            cambia={o.manuale ? null : { nome: o.forzata ? 'Torna alla dieta automatica' : 'Oggi è ' + altro + ': cambia i pasti', fai: () => { storage.set('dieta_oggi', o.forzata ? null : { data: dataOggi(), tipo: altro }); rinfresca(); } }} />
        ) : <p className="vuoto">Nessuna dieta. Importala o creala da Impostazioni.</p>}
      </Sezione>

      <p className="sotto centro">V8 Tracker {APP_VERSION} · dati salvati sul telefono</p>

      <Azioni>
        {inCorso || (s && s.giorno && !s.completata)
          ? <React.Fragment>
              {inCorso ? <Bottone tipo="pieno" cresce onClick={() => apri(inCorso.giorno.id, inCorso.week, inCorso.att.id)} sotto={inCorso.serieFatte + ' di ' + inCorso.seriePreviste + ' serie'}>{'Riprendi ' + inCorso.giorno.label}</Bottone>
                : <Bottone tipo="pieno" cresce onClick={apriSeduta} sotto={'settimana ' + s.week + ' · ' + s.lista.length + ' esercizi'}>{(s.iniziata ? 'Riprendi ' : 'Inizia ') + s.giorno.label}</Bottone>}
              <Bottone alto onClick={() => setPesa(true)}>{pesoOggi ? 'Correggi peso' : 'Segna peso'}</Bottone>
            </React.Fragment>
          : <Bottone tipo="pieno" cresce onClick={() => setPesa(true)}>{pesoOggi ? 'Correggi il peso di oggi' : 'Segna il peso di oggi'}</Bottone>}
      </Azioni>
      {pesa && <FinestraPeso onChiudi={() => setPesa(false)} />}
    </div>
  );
}
