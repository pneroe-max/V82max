// ============================================================
// MOTI — come si muove ogni esercizio. Ognuno dà la posa a un punto della
// corsa (s da 0, partenza, a 1, arrivo) partendo da ciò che non deve
// muoversi: piedi a terra, mani sull'attrezzo, schiena sulla panca,
// bilanciere sopra il mezzo piede. Gomiti e ginocchia vengono di conseguenza.
// Qui i conti comuni; gli esercizi della scheda stanno nei file gambe, spinte,
// tirate e braccia, gli altri si montano coi mattoni di 23_moti_famiglie.
// ============================================================
function faiMoti3(corpo3, attrezzi3) {
  const C = corpo3, A = attrezzi3, X = [1, 0, 0], RAD = C.RAD;
  // curva morbida che passa dai punti [s, valore] senza superarli
  const curva = (s, p) => {
    if (s <= p[0][0]) return p[0][1]; const n = p.length - 1; if (s >= p[n][0]) return p[n][1];
    let i = 0; while (s > p[i + 1][0]) i++; const m = j => { if (j <= 0 || j >= n) return 0; const a = (p[j][1] - p[j - 1][1]) / (p[j][0] - p[j - 1][0]), b = (p[j + 1][1] - p[j][1]) / (p[j + 1][0] - p[j][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const h = p[i + 1][0] - p[i][0], t = (s - p[i][0]) / h, m0 = i === 0 ? (p[1][1] - p[0][1]) / h : m(i), m1 = i === n - 1 ? (p[n][1] - p[n - 1][1]) / h : m(i + 1), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m1;
  };
  const tra = (a, b, s) => a + (b - a) * s;
  // ---------- corpo ----------
  // sposta tutto il corpo finché il punto p (in mm, figura in piedi) dell'osso va nel punto q del mondo. assi: quali coordinate contano
  const ancora = (po, osso, p, q, assi = [1, 1, 1]) => { const i = C.osso(osso, p[0] < 0 ? -1 : 1), l = C.meno(C.per(p, .001), C.J[i]); for (let k = 0; k < 4; k++) { const w = C.va(C.posa(po).F[i], l); po.bac = po.bac.map((v, a) => assi[a] ? v + q[a] - w[a] : v); } return po; };
  const punto = (F, osso, p) => { const i = C.osso(osso, p[0] < 0 ? -1 : 1); return C.va(F[i], C.meno(C.per(p, .001), C.J[i])); };
  // appoggia il corpo su due piani insieme, muovendolo solo in alto e in profondità. Piano: [osso, punto in mm, origine, normale, distanza]
  const appoggia = (po, piani) => { for (let k = 0; k < 3; k++) { const F = C.posa(po).F, [a, b] = piani.map(([osso, p, o, n, q = 0]) => [n[1], n[2], q - C.sca(C.meno(punto(F, osso, p), o), n)]), D = a[0] * b[1] - a[1] * b[0]; po.bac = C.piu(po.bac, [0, (a[2] * b[1] - a[1] * b[2]) / D, (a[0] * b[2] - a[2] * b[0]) / D]); } return po; };
  // seduto o sdraiato su una panca a g gradi: le scapole sullo schienale, le anche a 10 centimetri dal sedile
  const suPanca = (g, po, dietro = .004) => { const q = A.panca(g); return appoggia(po, [['T', [0, 1395, -88], q.o, q.n, dietro], ['B', [0, 969.3, -3.3], q.o, q.ns, .098]]); };
  // da un verso a un altro lungo l'arco più corto
  const arco = (a, b, t) => { const u = C.uni(a), v = C.uni(b), c = Math.min(1, Math.max(-1, C.sca(u, v))), w = Math.acos(c); return w < 1e-4 ? u : C.uni(C.piu(C.per(u, Math.sin((1 - t) * w)), C.per(v, Math.sin(t * w)))); };
  // da a a b passando dalle parti di m
  const giro3 = (a, m, b, t) => C.uni(C.piu(C.piu(C.per(C.uni(a), (1 - t) * (1 - t)), C.per(C.uni(m), 2 * t * (1 - t))), C.per(C.uni(b), t * t)));
  // dove finisce la caviglia quando il piede sale o scende sull'avampiede; e il contrario: il piede che porta la caviglia in Q
  const caviglia = (g, l = 1) => { const o = l < 0 ? C.LATO3 : 0, y = C.gira(C.terna([0, 0, 0]), [0, 1, 0], (g.fuori || 0) * l), d = C.meno(C.J[12 + o], C.J[11 + o]), pf = C.gira(y, y.x, g.alza || 0); return C.meno(C.piu(g.cav, C.verso(y, d)), C.verso(pf, d)); };
  const piede = (Q, g, l = 1) => Object.assign({}, g, { cav: C.meno(Q, caviglia(Object.assign({}, g, { cav: [0, 0, 0] }), l)) });
  // verso di un braccio che pende, portato avanti e aperto di lato (gradi)
  const braccio = (avanti, apre = 0) => { const a = avanti * RAD, b = apre * RAD; return [Math.sin(b), -Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a)]; };
  // un verso dato rispetto al busto inclinato di inc gradi
  const colBusto = (v, inc) => C.ruota(v, X, inc * RAD);

  // il polso non si piega di lato più di «max» gradi: il pollice si scosta dal verso chiesto quanto basta
  const polsoSano = (p, max = 28) => { for (let k = 0; k < 4; k++) { const F = C.posa(p).F, a = F[7].y, u = F[8].z, c = C.sca(u, a), S = Math.sin(max * RAD); if (Math.abs(c) <= S + .005) break; p.bra.u = C.piu(C.per(C.uni(C.senza(u, a)), Math.cos(max * RAD)), C.per(a, Math.sign(c) * S)); } return p; };

  // ---------- attrezzi: nome della forma, terna, lato dei dischi ----------
  const bilanciere = (p, altro) => { const t = C.terna(p), o = [{ nome: 'asta', t }, { nome: 'dischi', t, lato: 1 }, { nome: 'dischi', t, lato: -1 }]; return altro ? o.concat(altro.map(nome => ({ nome, t }))) : o; };
  // quello che si tiene in una mano: x lungo il pollice, y verso il polso
  const inMano = (po, l) => { const m = po.F[C.osso('m', l)], P = C.PRESA; return { o: C.va(m, [P[0] * l, P[1], P[2]]), x: m.z, y: m.y, z: C.cro(m.z, m.y) }; };
  const manubri = po => [1, -1].map(l => ({ nome: 'manubrio', t: inMano(po, l) }));
  // terna con y lungo un verso e x il più vicino possibile a un altro
  const lungo = (o, y, rif = X) => { const u = C.uni(y), x = C.uni(C.senza(Math.abs(C.sca(u, C.uni(rif))) > .98 ? [0, 0, 1] : rif, u)); return { o, x, y: u, z: C.cro(x, u) }; };
  const cavo = (da, a, rif) => { const y = C.meno(a, da), t = lungo(da, y, rif); t.y = y; return { nome: 'cavo', t }; };
  // la corda a due capi: entra in ogni pugno dalla parte del pollice; l'anello sta in mezzo, tirato verso la carrucola P
  const corda = (po, P) => {
    const m = [1, -1].map(l => inMano(po, l)), E = m.map(t => C.piu(t.o, C.per(t.x, A.ENTRA))), Q = C.fra(E[0], E[1], .5), w = C.lun(C.meno(E[0], E[1])) / 2, u = C.uni(C.meno(P, Q)), R = C.piu(Q, C.per(u, Math.sqrt(Math.max(1e-6, A.CORDA * A.CORDA - w * w)))), n = C.cro(u, X);
    return { R, cose: E.map(e => ({ nome: 'corda', t: lungo(R, C.meno(R, e), n) })).concat(m.map(t => ({ nome: 'capo', t }))) };
  };
  // tutto quello che si muove col cavo: gancio e tratto teso fino alla carrucola P, piastre che salgono di «sale» dentro la colonna t alta H
  const tiro = (P, R, rif) => { const t = lungo(R, C.meno(P, R), rif); return [{ nome: 'gancio', t }, cavo(C.piu(R, C.per(t.y, .07)), P, rif)]; };
  const pesi = (t, H, sale) => { const q = C.va(t, [0, A.PILA_ALTA, A.PILA.z]); return [{ nome: 'pila', t: Object.assign({}, t, { o: C.piu(t.o, [0, sale, 0]) }) }, cavo([q[0], q[1] + sale, q[2]], [q[0], H, q[2]])].map(c => Object.assign(c, { davanti: true })); };
  // di quanto si è allungato il cavo dalla partenza: la pila sale lo stesso. anello: dove sta l'anello in una posa
  const allunga = (m, P, R, anello) => C.lun(C.meno(P, R)) - C.lun(C.meno(P, anello(C.posa(m.posa(0))))) + .02;
  // colonna dei cavi con la carrucola in P, girata verso chi si allena («verso»: dalla colonna a lui)
  const colonna = (P, verso, H = 2.12) => { const z = C.uni([verso[0], 0, verso[2]]), y = [0, 1, 0]; return { nome: 'colonna:' + P[1] + ':' + H, t: { o: [P[0], 0, P[2]], x: C.cro(y, z), y, z }, davanti: true }; };
  // la corda attaccata alla colonna con la carrucola in P: tutto quello che si vede
  const aiCavi = (m, po, P, verso, H = 2.12) => { const q = corda(po, P), c = colonna(P, verso, H); return [...q.cose, ...tiro(P, q.R), c, ...pesi(c.t, H, allunga(m, P, q.R, w => corda(w, P).R))]; };

  // ---------- la corsa ----------
  // posa e attrezzi in un punto della corsa
  function quadro(m, s) { const p = m.posa(s), po = C.posa(p); return { po, p, cose: m.cose ? m.cose(s, po, p) : [] }; }
  // quanto lavora il muscolo in ogni fase, se l'esercizio non dice altro
  const FORZA = { su: 1, giu: .65, alto: .9, basso: .35 };
  // il giro intero: a che punto della corsa siamo dopo t secondi. Una fase può dire da dove a dove va: [nome, tipo, secondi, da, a]; se l'ultima finisce a 1 e la prima parte da 0, le due pose sono la stessa (m.giro)
  const durata = m => m.tempi.reduce((a, x) => a + x[2], 0);
  function fase(m, t) { let r = t % durata(m), i = 0; while (r >= m.tempi[i][2] && i < m.tempi.length - 1) { r -= m.tempi[i][2]; i++; } const [nome, tipo, d, da, a] = m.tempi[i], x = Math.min(1, r / d), e = x * x * (3 - 2 * x); return { s: da != null ? da + (a - da) * e : tipo === 'su' ? e : tipo === 'giu' ? 1 - e : tipo === 'alto' ? 1 : 0, forza: (m.forza || FORZA)[tipo], nome, tipo, x, i }; }

  const K = { C, A, X, curva, tra, arco, giro3, ancora, punto, appoggia, suPanca, caviglia, piede, braccio, colBusto, polsoSano, bilanciere, inMano, manubri, lungo, corda, tiro, pesi, colonna, aiCavi };
  K.fa = motiFamiglie(K);
  const MOTI = Object.assign({}, motiGambe(K), motiSpinte(K), motiTirate(K), motiBraccia(K), motiCurl(K), motiTricipiti(K), motiPetto(K), motiSpalle(K), motiSchiena(K), motiSquat(K), motiAnche(K), motiAddome(K));
  // un muscolo si nomina una volta sola: chi lavora non sta anche fra chi aiuta o chi tiene fermo
  Object.values(MOTI).forEach(m => { const visti = new Set(m.primi); ['aiuti', 'tengono'].forEach(k => { if (m[k]) m[k] = m[k].filter(x => !visti.has(x) && visti.add(x)); }); });

  // il film di un esercizio: tutte le pose calcolate prima, in numeri già pronti per il disegno (PASSI intervalli fra partenza e arrivo)
  function film(nome, PASSI = (MOTI[nome].passi || 16)) {
    const m = MOTI[nome], n = PASSI + 1, NO = C.NOSSA * 12, oss = new Float32Array(n * NO), pose = []; let cose = null;
    for (let k = 0; k < n; k++) {
      const q = quadro(m, k / PASSI); pose.push(q.po);
      q.po.F.forEach((f, i) => oss.set([...f.o, ...f.x, ...f.y, ...f.z], k * NO + i * 12));
      if (!cose) cose = q.cose.map(c => ({ nome: c.nome, lato: c.lato || 0, davanti: !!c.davanti, t: new Float32Array(n * 12) }));
      q.cose.forEach((c, i) => {
        let { x, z } = c.t; // elastici, funi e cavi sono tondi: la terna segue quella della posa prima, se no a metà fra due pose si assottigliano
        if (k && /^(elastico|fune|cavo)$/.test(c.nome)) { const u = C.uni(c.t.y), w = C.senza(Array.from(cose[i].t.subarray(k * 12 - 9, k * 12 - 6)), u); if (C.lun(w) > .1) { x = C.uni(w); z = C.cro(x, u); } }
        cose[i].t.set([...c.t.o, ...x, ...c.t.y, ...z], k * 12);
      });
    }
    // per inquadrarla: i punti più esterni del corpo e degli attrezzi in tutta la corsa, il centro attorno a cui gira, quanto è largo il piano
    // il quarto numero dice cos'è: 0 corpo, 1 attrezzo, 2 quello che conta solo in grande: le punte del bilanciere e la colonna che sta davanti (non fa ombra)
    const punti = [], E = [[4, 0, .155, 0], [4, 0, .06, .13], [4, 0, .05, -.1]]; for (const l of [0, C.LATO3]) E.push([8 + l, 0, -.1, 0], [7 + l, 0, 0, -.04], [10 + l, 0, 0, .06], [12 + l, 0, 0, .07], [11 + l, 0, -.05, -.07], [9 + l, 0, 0, -.13], [6 + l, 0, .05, 0]);
    for (let k = 0; k < n; k += n > 20 ? 3 : n > 6 ? 2 : 1) {
      const f = i => ({ o: Array.from(oss.subarray(k * NO + i * 12, k * NO + i * 12 + 3)), x: Array.from(oss.subarray(k * NO + i * 12 + 3, k * NO + i * 12 + 6)), y: Array.from(oss.subarray(k * NO + i * 12 + 6, k * NO + i * 12 + 9)), z: Array.from(oss.subarray(k * NO + i * 12 + 9, k * NO + i * 12 + 12)) });
      E.forEach(([i, ...q]) => punti.push(...C.va(f(i), q), 0));
      cose.forEach(c => A.ingombro(c.nome).forEach(q => { if (c.lato && q[0] * c.lato < 0) return; const t = c.t.subarray(k * 12, k * 12 + 12); punti.push(t[0] + t[3] * q[0] + t[6] * q[1] + t[9] * q[2], t[1] + t[4] * q[0] + t[7] * q[1] + t[10] * q[2], t[2] + t[5] * q[0] + t[8] * q[1] + t[11] * q[2], c.davanti || c.nome === 'asta' ? 2 : 1); }));
    }
    let z0 = 9, z1 = -9; for (let i = 0; i < punti.length; i += 4) if (!punti[i + 3] || (cose.length && Math.abs(punti[i]) < .65)) { z0 = Math.min(z0, punti[i + 2]); z1 = Math.max(z1, punti[i + 2]); }
    // il piano arriva sotto a tutto quello che appoggia a terra; poi quanto è grande la scena, per l'ombra del faro
    const zc = (z0 + z1) / 2; let raggio = Math.max(.6, (z1 - z0) / 2 + .14), y1 = 0, largo = 0; for (let i = 0; i < punti.length; i += 4) { if (punti[i + 3] < 2) y1 = Math.max(y1, punti[i + 1]); if (punti[i + 3] && Math.abs(punti[i]) >= .65 && punti[i + 1] < .03) raggio = Math.max(raggio, Math.hypot(punti[i], punti[i + 2] - zc) + .05); }
    const mezzo = y1 / 2; for (let i = 0; i < punti.length; i += 4) if (punti[i + 3] < 2) largo = Math.max(largo, Math.hypot(punti[i], punti[i + 1] - mezzo, punti[i + 2] - zc));
    return { nome, passi: PASSI, mezzo, largo: largo + .12, oss, pose, cose, punti: new Float32Array(punti), centro: [0, zc], raggio, spento: m.spento || [0, 0] };
  }
  return Object.assign({ MOTI, quadro, film, durata, fase }, K);
}
// Sono più di cinquecento: si montano la prima volta che uno serve, così l'avvio dell'app non li aspetta. MOTI e moti3 si usano come se ci fossero già
const [moti3, MOTI] = (() => {
  let m = null; const tutti = () => m || (m = faiMoti3(corpo3, attrezzi3)), finto = da => new Proxy({}, { get: (_, k) => da()[k], set: (_, k, v) => { da()[k] = v; return true; }, deleteProperty: (_, k) => delete da()[k], has: (_, k) => k in da(), ownKeys: () => Reflect.ownKeys(da()), getOwnPropertyDescriptor: (_, k) => Object.getOwnPropertyDescriptor(da(), k) });
  return [finto(tutti), finto(() => tutti().MOTI)];
})();
