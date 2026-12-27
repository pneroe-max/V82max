// ============================================================
// FAMIGLIE DI MOVIMENTI — i mattoni con cui si costruiscono gli esercizi
// fuori dalla scheda: come si sta (in piedi, seduti, distesi, in
// ginocchio), come piega un gomito, dove finiscono le mani su un'asta,
// cosa c'è fra la mano e la colonna dei cavi. Ogni esercizio, nei file che
// seguono, è una riga che li mette insieme.
// ============================================================
function motiFamiglie(K) {
  const { C, A, X, tra, curva, arco, ancora, punto, appoggia, caviglia, inMano, lungo, tiro, pesi, colonna, corda } = K, RAD = C.RAD, TERRA = C.CAV, GAMBA = C.FEMORE + C.TIBIA, SU = [0, 1, 0], GIU = [0, -1, 0], AVANTI = [0, 0, 1], DIETRO = [0, 0, -1];
  const spalla = (p, l = 1) => C.posa(p).F[C.osso('b', l)].o;

  // sbarra alta: chi si appende a gambe tese non tocca terra
  const SB = 2.26, NSB = 'sbarra:' + SB;
  // il pollice si scosta quanto basta perché il polso non pieghi di lato più di «max» gradi: per maniglie, corde e anelli, che girano con la mano
  const sano = (p, max = 30) => { [['bra', 0], ['braD', C.LATO3]].forEach(([k, o]) => { if (!p[k]) return; for (let j = 0; j < 5; j++) { const F = C.posa(p).F, a = F[7 + o].y, u = F[8 + o].z, c = C.sca(u, a), S = Math.sin(max * RAD); if (Math.abs(c) <= S + .005) break; p[k] = Object.assign({}, p[k], { u: C.piu(C.per(C.uni(C.senza(u, a)), Math.cos(max * RAD)), C.per(a, Math.sign(c) * S)) }); } }); return p; };

  // come mettere il bacino perché la testa guardi verso y e il petto verso z: i tre angoli della posa
  const orienta = (p, y, z) => { const Y = C.uni(y), Z = C.uni(C.senza(z, Y)), x = C.cro(Y, Z); p.inc = Math.asin(Math.max(-1, Math.min(1, -Z[1]))) / RAD; p.gir = Math.atan2(Z[0], Z[2]) / RAD; p.lat = Math.atan2(x[1], Y[1]) / RAD; return p; };

  // ---------- come si sta ----------
  // dove cade il peso, col bilanciere o i manubri: [x, z]
  const MASSE = [['H', [0, 1715, 40], .081], ['T', [0, 1345, 5], .3], ['B', [0, 1010, 0], .197]]; for (const l of [1, -1]) MASSE.push(['b', [195 * l, 1310, 22], .028], ['a', [195 * l, 1030, 22], .016], ['m', [195 * l, 800, 22], .006], ['c', [112 * l, 780, -3], .1], ['g', [112 * l, 330, -8], .0465], ['p', [110 * l, 40, 40], .0145]);
  const baricentro = (F, carichi = []) => { let W = 0, x = 0, z = 0; MASSE.forEach(([o, p, w]) => { const q = punto(F, o, p); W += w; x += q[0] * w; z += q[2] * w; }); carichi.forEach(([q, kg]) => { const w = kg / 88; W += w; x += q[0] * w; z += q[2] * w; }); return [x / W, z / W]; };
  // le anche stanno all'altezza che danno le gambe (tese: quanto = 1), il peso a mezzo piede. braccia(p) rimette le mani al loro posto ogni volta che il corpo si sposta
  const bilancia = (p, { quanto = .994, kg = 0, meta, braccia, solo = 0 } = {}) => {
    if (!p.bra) p.bra = BRACCIA_GIU; const piedi = [[p.gam, 1], [p.gamD || p.gam, p.gamD ? -1 : 1]].map(([g, l]) => caviglia(g, l)), z0 = meta != null ? meta : (solo > 0 ? piedi[0][2] : solo < 0 ? piedi[1][2] : (piedi[0][2] + piedi[1][2]) / 2) + .045;
    for (let k = 0; k < 4; k++) {
      if (braccia) braccia(p); const F = C.posa(p).F, mani = kg ? [1, -1].map(l => [inMano({ F }, l).o, kg / 2]) : [], c = baricentro(F, mani); p.bac[2] += (z0 - c[1]) * 1.05; if (solo) p.bac[0] += (piedi[solo > 0 ? 0 : 1][0] - c[0]) * .9;
      let y = 9; piedi.forEach((q, i) => { if (solo && (solo > 0) !== (i === 0)) return; const H = C.posa(p).F[C.osso('c', i && p.gamD ? -1 : 1)].o, dx = q[0] - H[0], dz = q[2] - H[2], r = quanto * GAMBA; y = Math.min(y, q[1] + Math.sqrt(Math.max(.01, r * r - dx * dx - dz * dz)) + p.bac[1] - H[1]); }); p.bac[1] = y;
    }
    if (braccia) braccia(p); return p;
  };
  // se le gambe non arrivano ai piedi, il bacino scende quanto basta
  const cala = (p, quanto = .994) => { if (!p.bra) p.bra = BRACCIA_GIU; const F = C.posa(p).F; let y = p.bac[1]; [[p.gam, 1], [p.gamD || p.gam, p.gamD ? -1 : 1]].forEach(([g, l]) => { if (!g.cav) return; const q = caviglia(g, l), H = F[C.osso('c', l)].o, r = quanto * GAMBA, dx = q[0] - H[0], dz = q[2] - H[2]; y = Math.min(y, q[1] + Math.sqrt(Math.max(.01, r * r - dx * dx - dz * dz)) + p.bac[1] - H[1]); }); p.bac = [p.bac[0], y, p.bac[2]]; return p; };
  // in piedi, busto in avanti di inc gradi, piedi larghi due volte «larg»
  const stare = ({ inc = 3, larg = .125, fuori = 9, z = -.045, col = [0, 0, 0, -3], passo = 0 } = {}) => {
    const p = { bac: [0, .967, -.015], inc, col: col.slice(), gam: { cav: [larg, TERRA, z + passo], fuori } }; if (passo) { p.gam.fuori = 5; p.gamD = { cav: [-larg - .01, TERRA, z - passo], fuori: 14, alza: 13 }; } return p;
  };
  const inPiedi = (o, braccia) => s => { const v = typeof o === 'function' ? o(s) : o, p = stare(v); return bilancia(p, Object.assign({ braccia: q => braccia(q, s) }, v)); };
  // seduto in punta a una panca piana, senza schienale
  const seduto = ({ inc = 4, h = .44, z = .17, larg = .17, fuori = 12, av = .435, col = [0, 1, 1, -2] } = {}) => ({ bac: [0, h + .098, z], inc, col: col.slice(), gam: { cav: [larg, TERRA, z + av], fuori, polo: [larg * 1.2, 1, .5] } });
  const PANCA0 = { nome: 'panca:0', t: C.terna([0, 0, 0]) }, panca = g => ({ nome: 'panca:' + g, t: C.terna([0, 0, 0]) });
  // disteso sopra un piano (alto h, oppure { o, su, n }: un punto, il verso della testa, la perpendicolare): si cercano altezza e inclinazione con cui
  // appoggiano tutti e due i punti [osso, punto in mm, quanto sta sopra il piano]. lungo: a che distanza da o, verso la testa, stanno le anche
  const BRACCIA_GIU = { om: GIU, av: GIU, u: AVANTI, polo: DIETRO };
  const disteso = (p, piano, [a, b], lungo) => {
    const { o, su, n } = typeof piano === 'number' ? { o: [0, piano, 0], su: DIETRO, n: SU } : piano;
    p.bac = p.bac.slice(); if (!p.bra) p.bra = BRACCIA_GIU; const q = () => { const F = C.posa(p).F; return [a, b].map(([os, x, d = 0]) => C.sca(C.meno(punto(F, os, x), o), n) - d); }, sposta = v => { p.bac = C.piu(p.bac, v); };
    for (let k = 0; k < 4; k++) { const u = q(); p.inc += .5; const v = q(); p.inc -= .5; const D = ((v[0] - v[1]) - (u[0] - u[1])) / .5; p.inc -= (u[0] - u[1]) / D; sposta(C.per(n, -q()[1])); }
    if (lungo != null) sposta(C.per(su, lungo - C.sca(C.meno(p.bac, o), su))); return p;
  };
  const SCHIENA = ['T', [0, 1395, -88]], ANCHE = ['B', [0, 969.3, -3.3], .098];
  const supino = (h, z, o) => disteso(Object.assign({ bac: [0, h + .1, z], inc: -88, col: [0, 0, 6, 2] }, o), h, [SCHIENA, ANCHE]);
  const pancia = (h, z, o) => disteso(Object.assign({ bac: [0, h + .13, z], inc: 88, col: [0, 0, -6, -10] }, o), h, [['T', [0, 1350, 163]], ['B', [110, 850, 123]]]);
  // su una panca declinata di g gradi: ginocchia sullo spigolo, piedi sotto il rullo, testa in basso
  const DECL = g => 1.28 * Math.sin(g * RAD) + .30, suDeclinata = (g, o) => { const a = g * RAD, H = DECL(g); return disteso(Object.assign({ bac: [0, H, -.42], inc: -90 - g, col: [0, 0, 4, 2], gam: { cav: [.115, H - .335, .252], fuori: 4, alza: -8, polo: [.12, 1, .3] } }, o), { o: [0, H, 0], su: [0, -Math.sin(a), -Math.cos(a)], n: [0, Math.cos(a), -Math.sin(a)] }, [SCHIENA, ANCHE], .388); };
  const declinata = g => ({ nome: 'declinata:' + g, t: C.terna([0, DECL(g), 0]) });
  // disteso su una panca piana, piedi a terra
  const suPiana = (o = {}) => { const p = { bac: [0, .54, .02], inc: -84, col: [-5, -5, 10, 5], gam: { cav: [.26, TERRA, .32], fuori: 20, polo: [.4, 1, .4] }, bra: { om: GIU, av: GIU, u: AVANTI, polo: DIETRO } }; Object.assign(p, o); return ancora(p, 'T', [0, 1395, -88], [0, .444, -.42], [0, 1, 1]); };
  // a pancia in giù su una panca inclinata di g gradi, il petto in alto sullo schienale, i piedi sulle punte dietro
  const PRONA = { o: [0, 0, 0], x: [-1, 0, 0], y: [0, 1, 0], z: [0, 0, -1] };
  const prono = (g, o = {}) => {
    const p = Object.assign({ bac: [0, .7, .1], inc: 85 - g, col: [3, 1, -9, -11], gam: { cav: [.34, TERRA, -.52], fuori: 8, alza: 42, polo: [.1, -.4, 1] }, bra: { om: GIU, av: GIU, u: AVANTI, polo: DIETRO } }, o), a = g * RAD, su = [0, Math.sin(a), Math.cos(a)], n = [0, Math.cos(a), -Math.sin(a)];
    ancora(p, 'T', [0, 1330, 122], C.piu([0, A.panca(g).o[1], 0], C.piu(C.per(su, o.dove || .66), C.per(n, .043))), [0, 1, 1]);
    // i piedi vanno indietro quanto servono a tenere le gambe quasi tese
    const x = p.gam.cav[0], Q = q => caviglia(Object.assign({}, p.gam, { cav: [x, TERRA, q] })); let z = p.bac[2] - .3; for (let k = 0; k < 12; k++) { const H = [.1127, p.bac[1], p.bac[2]], d = C.lun(C.meno(Q(z), H)); z -= (.98 * GAMBA - d) * 1.1; } p.gam = Object.assign({}, p.gam, { cav: [x, TERRA, Math.min(z, p.bac[2] - .1)] }); return p;
  };
  const pancaProna = g => ({ nome: 'panca:' + g, t: PRONA });

  // mano aperta appoggiata su un piano alto y, dita in avanti. ruo: gradi verso l'altra mano (per le mani strette, se no il polso si piega di lato)
  const palmo = (x, y, z, l = 1, altro) => { const a = (altro && altro.ruo || 0) * RAD, c = Math.cos(a), s = Math.sin(a); return Object.assign({ g: [x * l, y + .036, z], u: [-l * c, 0, -s], pal: [s * l, .28, -c], polo: [l * .5, .1, -1], pugno: 0 }, altro); };
  // un ginocchio e una mano (destri) sulla panca, l'altro piede a terra, busto quasi orizzontale: per rematori e kickback a un braccio
  const PANCA_LATO = { nome: 'panca:0', t: C.terna([-.115, 0, .26]) }, aCavallo = (o = {}) => { const inc = o.inc || 78, p = { bac: [0, .952, -.20], inc, col: [2, 3, -10, -14], gam: { cav: [.24, TERRA, -.24], fuori: 12 }, gamD: { anca: [inc + 1, 0, 0], gin: 91, pie: 62 }, bra: BRACCIA_GIU }; if (o.gir) p.gir = o.gir; p.braD = palmo(.18, .44, .33, -1, { polo: [-.35, .1, -1] }); return p; };
  // disteso sul fianco destro, di traverso su una panca, la testa verso destra: il gomito sinistro sta a 90 gradi contro il fianco. q: gradi dell'avambraccio, 0 in orizzontale davanti a sé, più è verso l'alto
  const suFianco = q => {
    const p = { bac: [.25, .44 + .193, 0], lat: 90, inc: 0, lato: [-6, -5, 10, 13], col: [0, 2, 0, 0], gam: { anca: [38, 0, 0], gin: 62, pie: 20 }, gamD: { anca: [22, 0, 0], gin: 40, pie: 20 } }, v = nelBusto(p), a = q * RAD;
    p.bra = { om: v([.02, -1, .02]), av: v([Math.sin(a), 0, Math.cos(a)]), u: v([0, 1, 0]), polo: v([0, -1, -.4]) }; p.braD = { om: v([.16, .62, .80]), av: v([.10, .95, -.20]), u: v([0, .3, 1]), polo: v([-1, 0, .4]), pugno: .3 }; return p;
  };
  // corpo dritto come un'asse, in appoggio sulle punte dei piedi (in alto y, avampiede in z). Si dice quanto stanno in alto le spalle, oppure i gradi sopra l'orizzontale (alfa)
  const asse = ({ alfa, spalle, y = 0, z = -1.1, larg = .10, col = [0, 0, -8, -10], piega = 0, alza = 72, bra = BRACCIA_GIU }) => {
    const g = { cav: [larg, TERRA + y, z], alza, fuori: 0, polo: [0, -1, .2] }, A = caviglia(g), LG = Math.sqrt(Math.pow(GAMBA * .998, 2) - Math.pow(larg - .1127, 2)), fa = q => { const a = q * RAD; return { bac: C.piu([0, A[1], A[2]], C.per([0, Math.sin(a), Math.cos(a)], LG)), inc: 90 - q + piega, col: col.slice(), gam: g, bra }; }; if (spalle == null) return fa(alfa);
    let q = Math.asin(Math.max(-.9, Math.min(.9, (spalle - A[1]) / 1.376))) / RAD; for (let k = 0; k < 4; k++) q -= (spalla(fa(q))[1] - spalle) / (1.376 * Math.cos(q * RAD) * RAD); return fa(q);
  };
  // ---------- braccia ----------
  // il gomito piega di f gradi, dall'omero (verso om) verso «dove». presa: 0 palmo che guarda la spalla, 90 a martello, 180 dorso della mano in su
  const gomito = (om, dove, f, presa = 0, altro) => { const o = C.uni(om), d = C.uni(C.senza(dove, o)), k = C.cro(d, o), a = f * RAD, g = presa * RAD, av = C.piu(C.per(o, Math.cos(a)), C.per(d, Math.sin(a))), w = C.cro(av, k); return Object.assign({ om: o, av, u: C.piu(C.per(k, Math.cos(g)), C.per(w, Math.sin(g))), polo: C.per(d, -1) }, altro); };
  // la mano sta in x e z (una guida, un'asta ferma): si accosta alla spalla in altezza finché il braccio ci arriva
  const arrivaY = (p, r = .652) => { const S = spalla(p), g = p.bra.g, m = Math.sqrt(Math.max(1e-4, r * r - Math.pow(g[0] - S[0], 2) - Math.pow(g[2] - S[2], 2))); p.bra = Object.assign({}, p.bra, { g: [g[0], Math.max(S[1] - m, Math.min(S[1] + m, g[1])), g[2]] }); return p; };
  // braccia tese sul serio: alzandosi la spalla si sposta verso la mano e il gomito si piegherebbe. Le mani si allontanano nel piano di fianco (la larghezza della presa resta) finché distano r dalla spalla vera
  const distendi = (p, r = .652) => { for (let k = 0; k < 4; k++) [['bra', 1], ['braD', -1]].forEach(([w, l]) => { if (!p[w] || !p[w].g) return; const S = spalla(p, l), g = p[w].g, dy = g[1] - S[1], dz = g[2] - S[2], q = Math.sqrt(Math.max(.01, r * r - Math.pow(g[0] - S[0], 2))) / (Math.hypot(dy, dz) || 1); p[w] = Object.assign({}, p[w], { g: [g[0], S[1] + dy * q, S[2] + dz * q] }); }); return p; };
  // le mani su un'asta dritta: il gomito sta dove lo porta l'omero (di profilo), l'asta gira attorno a lui. larg: mezza presa; supina 1 o -1; obliqua: gradi delle maniglie EZ
  const LEVA = Math.hypot(C.RADIO - C.PRESA[1], C.PRESA[0]), SPORGE = Math.atan2(-C.PRESA[0], C.RADIO - C.PRESA[1]) / RAD;
  const sullAsta = (p, { om, dove, f, larg, supina = 1, obliqua = 0, altro }) => {
    p.bra = Object.assign({ om, av: om, u: [supina, 0, 0], polo: DIETRO }, altro); const S = spalla(p), O = C.uni(om), E = C.piu(S, C.per(O, C.OMERO)), o = C.uni([0, O[1], O[2]]), d = C.uni(C.senza([0, dove[1], dove[2]], o)), a = (f + supina * SPORGE) * RAD, dx = larg - E[0], l = Math.sqrt(LEVA * LEVA - dx * dx), v = C.piu(C.per(o, Math.cos(a)), C.per(d, Math.sin(a))), b = f * RAD, su = C.per(C.cro(C.piu(C.per(o, Math.cos(b)), C.per(d, Math.sin(b))), X), C.sca(C.cro(d, o), X) < 0 ? -1 : 1), q = obliqua * RAD;
    p.bra = Object.assign({ g: [larg, E[1] + v[1] * l, E[2] + v[2] * l], u: [Math.cos(q) * supina, su[1] * Math.sin(q), su[2] * Math.sin(q)], polo: C.meno(E, S) }, altro); p.su = supina < 0 ? C.per(su, -1) : su; return p;
  };
  // il braccio che non lavora: lungo il fianco, o con la mano sull'anca (in piedi, bacino in p)
  const APPESO = gomito([.30, -1, .02], [.1, 0, 1], 12, 90, { pugno: .35 });
  // mano aperta appoggiata sul corpo: q è un punto della pelle, n il verso che ne esce, dita dove puntano. Con la posa p le dita seguono l'avambraccio, se no il polso si piegherebbe di lato
  const posata = (q, n, dita, l, altro, p) => {
    const N = C.uni(n), k = l > 0 ? 'bra' : 'braD', o = l > 0 ? 0 : C.LATO3; let d = C.uni(C.senza(dita, N)), b = null;
    for (let g = 0; g < (p ? 5 : 1); g++) {
      const y = C.uni(C.piu(C.per(d, -1), C.per(N, .22))); b = Object.assign({ g: C.piu(q, C.per(N, .032)), u: C.cro(C.per(N, l), y), pal: y, polo: [l, -.4, -.5], pugno: .12 }, altro);
      if (p) { const f = C.posa(Object.assign({}, p, { bra: BRACCIA_GIU, braD: undefined, [k]: b })).F, v = C.senza(C.uni(C.meno(f[8 + o].o, f[7 + o].o)), N), m = C.lun(v); if (m > .2) d = C.uni(C.piu(C.per(d, .25), C.per(v, .75 / m))); }
    }
    return b;
  };
  const senzaBraccia = p => C.posa(Object.assign({}, p, { bra: BRACCIA_GIU, braD: undefined })).F;
  const sulFianco = (p, l = -1, alto = 0) => { const f = senzaBraccia(p)[0]; return posata(C.va(f, alto ? [.144 * l, .14, .03] : [.160 * l, .065, .025]), C.verso(f, [l, .12, 0]), C.verso(f, [-.1 * l, -.35, 1]), l, { polo: C.verso(f, [l, -.15, -.7]), pugno: .2 }, p); };
  // dove: a che punto della coscia, dall'anca (0) al ginocchio (1). I muscoli davanti stanno a 13 centimetri dall'osso e calano verso il ginocchio
  const sullaCoscia = (p, l = -1, dove = .75, altro = null) => { const f = senzaBraccia(p), c = f[C.osso('c', l)]; return posata(C.piu(C.va(c, [0, -C.FEMORE * dove, 0]), C.per(c.z, dove < .62 ? .130 : tra(.130, .076, (dove - .62) / .28))), c.z, C.per(c.y, -1), l, altro, p); };
  const sullaPancia = (p, l = -1) => { const f = senzaBraccia(p); return posata(punto(f, 'L', [95 * l, 1110, 122]), C.verso(f[1], [.2 * l, 0, 1]), C.verso(f[1], [-l, -.3, 0]), l, { polo: [l, -.5, .1] }, p); };
  // dal torace al mondo: per dire dove vanno le braccia rispetto al petto (x di lato, y verso la testa, z davanti)
  const nelBusto = p => { const T = C.posa(p.bra ? p : Object.assign({}, p, { bra: BRACCIA_GIU })).F[2]; return v => C.verso(T, v); };
  // braccia incrociate sul petto, qualunque sia la posizione del busto
  const incrocio = p => { const v = nelBusto(Object.assign({}, p, { bra: BRACCIA_GIU, braD: undefined })); p.bra = { om: v([.20, -.70, .75]), av: v([-.84, .50, -.11]), u: v([.5, .84, 0]), polo: v([.6, -1, .2]), pugno: .15 }; p.braD = { om: v([-.24, -.80, .62]), av: v([.93, .34, -.01]), u: v([-.34, .93, 0]), polo: v([-.6, -1, .2]), pugno: .15 }; };
  // braccio quasi teso, col gomito che cede di f gradi verso «dove» e il pollice verso u
  const teseAppena = (om, dove, f, u, altro) => { const o = C.uni(om), d = C.uni(C.senza(dove, o)), a = f * RAD; return Object.assign({ om: o, av: C.piu(C.per(o, Math.cos(a)), C.per(d, Math.sin(a))), u, polo: C.per(d, -1) }, altro); };

  // ---------- spinte ----------
  // col bilanciere: da un punto del petto (mm, nel torace) a braccia tese sopra le spalle. sotto(): come si sta
  const spintaAsta = (p, s, { larg = .37, petto = [0, 1322, 174], fondo = 0, gomiti = [1, -.55, -.55], supina = -1, alto = 1, su = -4, avanti = -9 }) => {
    if (!p.bra) p.bra = BRACCIA_GIU; const F0 = C.posa(p).F, a = punto(F0, 'T', petto), S = F0[C.osso('b', 1)].o, dx = larg - S[0], b = [0, S[1] + Math.sqrt(.655 * .655 - dx * dx) * alto, S[2] + .01], q = curva(s, [[0, 0], [.35, .5], [1, 1]]);
    p.bra = { g: [larg, tra(a[1] + fondo, b[1], s), tra(a[2], b[2], q)], u: [supina, 0, 0], polo: gomiti, busto: true, su, avanti }; return p;
  };
  // coi manubri: i gomiti scendono di fianco («da», nel torace), gli avambracci restano verticali
  const spintaMani = (p, s, { da = [.80, -.52, -.30], neutra = 0, chiude = .92, giu = 0 }) => {
    const v = nelBusto(p), q = tra(giu, 1, s); p.bra = { om: arco(v(da), [.03, 1, .04], q * chiude), av: arco([.02, 1, 0], [-.05, 1, .02], q), u: neutra ? v([0, 1, 0]) : [-1, 0, 0], polo: v([.7, -.6, -.4]), su: -4, avanti: tra(-9, 0, q) }; return p;
  };
  // croci: le braccia si aprono di fianco e si chiudono sopra al petto, gomiti appena piegati. pende: di quanti gradi il piano va verso la testa (la panca inclinata)
  const croce = (p, s, { da = -8, a = 82, f = [28, 16], pende = 0, presa = 0 }) => {
    const v = nelBusto(p), q = tra(da, a, s) * RAD, t = pende * RAD, S = Math.sin(q), c = Math.cos(q); p.bra = gomito(v([c, S * Math.sin(t), S * Math.cos(t)]), v([-S, c * Math.sin(t), c * Math.cos(t)]), tra(f[0], f[1], s), typeof presa === 'function' ? presa(s) : presa); return p;
  };
  // ---------- pesi e attrezzi in mano ----------
  const asta = (p, dischi = 'dischiM') => { const t = C.terna([0, p.bra.g[1], p.bra.g[2]]); return [{ nome: 'asta', t }].concat(dischi ? [1, -1].map(lato => ({ nome: dischi, t, lato })) : []); };
  const ez = p => { const giu = p.bra.g[0] < .13 ? .008 : 0, t = { o: C.piu([0, p.bra.g[1], p.bra.g[2]], C.per(p.su, giu)), x: X, y: p.su, z: C.cro(X, p.su) }; // dentro si impugna l'altro tratto obliquo
    return [{ nome: 'astaEZ', t }, { nome: 'dischiEZ', t, lato: 1 }, { nome: 'dischiEZ', t, lato: -1 }]; };
  // un manubrio solo in verticale, coi palmi sotto il disco di sopra (le due mani vicine)
  const manubrioInPiedi = po => { const M = C.fra(inMano(po, 1).o, inMano(po, -1).o, .5); return { nome: 'manubrio', t: { o: [0, M[1] - .0665, M[2]], x: SU, y: AVANTI, z: X } }; };
  const teso = nome => (a, b) => { const y = C.meno(b, a), t = lungo(a, y); t.y = y; return { nome, t }; }, elastico = teso('elastico'), fune = teso('fune');
  // un elastico (o una cinghia) da a a b che passa fuori dal corpo. soste: [punto della pelle, verso che ne esce, fermo, quanto]: dove la linea diritta entrerebbe ci si appoggia, se no resta diritta. «fermo»: ci si appoggia proprio lì (petto, spalla), se no scivola sul piano di quel punto. «quanto»: funzione del punto, da 0 (non serve) a 1. I pezzi sono sempre gli stessi
  const aggira = (a, b, soste, tende = elastico) => { const P = [a]; soste.forEach(([q, n, fermo, quanto]) => { const da = P[P.length - 1], ab = C.meno(b, da), t = Math.min(.97, Math.max(.03, C.sca(C.meno(q, da), ab) / C.sca(ab, ab))), w = C.piu(da, C.per(ab, t)), m = C.sca(C.meno(q, w), C.uni(n)) * (quanto ? quanto(w) : 1), r = m > 0 ? C.piu(w, C.per(C.uni(n), m)) : w; P.push(fermo && m > 0 ? C.fra(r, q, Math.min(1, m / .03)) : r); }); P.push(b); return P.slice(1).map((p, i) => tende(P[i], p)); };
  const manubrio = (po, l) => ({ nome: 'manubrio', t: inMano(po, l) });
  // camminare sul posto, un giro ogni due passi: nella prima metà va il piede sinistro (alzato di alz) mentre l'altro resta a terra e scorre, poi si danno il cambio. L da -1 a 1: dov'è il sinistro, il destro è all'opposto
  const passo = s => { const va = s < .5 ? 1 : -1, u = s < .5 ? s * 2 : s * 2 - 1; return { va, L: (u * 2 - 1) * va, alz: Math.sin(u * Math.PI) }; };
  // ---------- cavi ----------
  // la barretta impugnata in p.bra.g, tirata dalla carrucola P: dove sta l'anello
  const anelloBarra = (P, giu = .045) => p => { const g = [0, p.bra.g[1], p.bra.g[2]]; return C.piu(g, C.per(C.uni(C.meno(P, g)), giu)); };
  // la maniglia nella mano l: dove sta e dove ha l'anello
  const maniglia = (po, l, P) => { const h = inMano(po, l), t = lungo(h.o, C.senza(C.meno(P, h.o), h.x), h.x); return { t, R: C.piu(h.o, C.per(t.y, .148)) }; };
  // gancio, cavo e colonna con la pila che sale. anello(po, p): dove sta l'anello in una posa; il cavo più corto della corsa vale zero
  const stazione = (m, P, verso, H, R, anello, rif) => {
    if (!m._corto) m._corto = {}; const chi = P.join(); if (m._corto[chi] == null) m._corto[chi] = Math.min(...[0, .25, .5, .75, 1].map(s => { const p = m.posa(s); return C.lun(C.meno(P, anello(C.posa(p), p))); }));
    // carrucola doppia: la pila fa metà della strada della mano
    const c = colonna(P, verso, H); return [...tiro(P, R, rif), c, ...pesi(c.t, H, Math.max(0, C.lun(C.meno(P, R)) - m._corto[chi]) * .5 + .02)];
  };
  const barraAlCavo = (m, p, P, verso, H, nome = 'barretta', giu = .045) => { const a = anelloBarra(P, giu), R = a(p); return [{ nome, t: lungo(R, C.meno(P, R)) }, ...stazione(m, P, verso, H, R, (po, q) => a(q))]; };
  const manoAlCavo = (m, po, l, P, verso, H) => { const q = maniglia(po, l, P); return [{ nome: 'maniglia', t: q.t }, ...stazione(m, P, verso, H, q.R, w => maniglia(w, l, P).R, [0, 0, 1])]; };
  const cordaAlCavo = (m, po, P, verso, H) => { const q = corda(po, P); return [...q.cose, ...stazione(m, P, verso, H, q.R, w => corda(w, P).R)]; };

  // seduti al pulley basso, piedi sulla pedana. o: { alto, z } dove arrivano le mani (mm nel torace davanti), largo, gomiti; attrezzo: corda, manigliaV, barretta, una maniglia sola
  const PUL = A.PULLEY, COL_PUL = { nome: 'pulleyColonna', t: { o: [0, 0, PUL.carrucola[2]], x: X, y: SU, z: AVANTI }, davanti: true }, DI_FRONTE = { x: [-1, 0, 0], y: SU, z: DIETRO };
  const siedePulley = (s, alza = 0) => {
    const t = C.gira(C.terna([0, 0, 0]), X, PUL.inc), Q = C.piu(C.piu([.17, PUL.pedana[1], PUL.pedana[2]], C.per(t.y, -.05)), C.per(t.z, -(.019 + C.CAV)));
    return { bac: [0, PUL.sedile + .098 + alza, -.235], inc: tra(5, -5, s), col: [tra(3, -2, s), tra(4, -4, s), 0, 0], gam: Object.assign(K.piede(Q, { alza: PUL.inc - 90, fuori: 0 }), { polo: [.15, 1, .1] }) };
  };
  const stazionePulley = (m, po, p, R, anello) => { const P = PUL.carrucola; if (!m._pul) m._pul = Math.min(...[0, .5, 1].map(s => { const q = m.posa(s); return C.lun(C.meno(P, anello(C.posa(q), q))); })); return [...tiro(P, R), { nome: 'pulleyPanca', t: C.terna([0, 0, 0]) }, COL_PUL, ...pesi(Object.assign({}, DI_FRONTE, { o: [0, 0, PUL.pila + A.PILA.z] }), PUL.alta, Math.max(0, C.lun(C.meno(P, R)) - m._pul) + .02)]; };
  const alPulley = (muscoli, o) => Object.assign({ tempi: [['Braccia tese', 'basso', .4], ['Tira, gomiti in fuori', 'su', 1.1], ['Stringi le scapole', 'alto', .7], ['Torna piano', 'giu', 2]], vista: { az: 122, el: 12 }, tengono: ['lombari'] }, muscoli, {
    posa(s) {
      const p = siedePulley(s, o.rialzo || 0), x = tra(o.largo0 == null ? .055 : o.largo0, o.largo, s); p.bra = BRACCIA_GIU; const F = C.posa(p).F, S = F[C.osso('b', 1)].o, q = punto(F, 'T', [0, o.alto * 1000, o.z * 1000]), dx = x - S[0];
      p.bra = { g: [x, curva(s, [[0, S[1] - .06], [1, q[1]]]), tra(S[2] + Math.sqrt(.635 * .635 - .06 * .06 - dx * dx), q[2], s)], u: [-1, .25, 0], polo: o.gomiti, avanti: tra(14, -12, s) }; if (o.corda) { p.bra.u = K.giro3([-.35, 1, 0], [-.8, .9, -.1], [-.9, .75, -.3], s); K.polsoSano(p); } return p;
    }, cose(s, po, p) { if (o.corda) { const q = corda(po, PUL.carrucola); return [...q.cose, ...stazionePulley(this, po, p, q.R, w => corda(w, PUL.carrucola).R)]; } const a = anelloBarra(PUL.carrucola), R = a(p); return [{ nome: 'barretta', t: lungo(R, C.meno(PUL.carrucola, R)) }, ...stazionePulley(this, po, p, R, (w, q) => a(q))]; }
  });
  // ---------- macchine, landmine, anelli ----------
  // due bracci che girano su un perno (per lato) e portano l'impugnatura
  const leve = (po, perno, lati = [1, -1]) => lati.flatMap(l => { const h = inMano(po, l), P = [perno[0] * l, perno[1], perno[2]], v = C.piu(h.o, C.per(h.x, .07 * (h.x[0] * l < 0 ? -1 : 1))), y = C.meno(v, P); return [{ nome: 'impugnatura', t: h }, { nome: 'braccioLeva', t: Object.assign(lungo(P, y, X), { y }) }]; });
  // il bilanciere con un capo fermo a terra in P, che passa da «dove»
  const landmine = (P, dove, dischi = 'dischiM') => { const x = C.uni(C.meno(dove, P)), y = C.uni(C.senza(SU, x)), t = { o: C.piu(P, C.per(x, 1.09)), x, y, z: C.cro(x, y) }; return [{ nome: 'asta', t }, { nome: dischi, t, lato: 1 }, { nome: 'perno', t: C.terna([P[0], 0, P[2]]) }]; };
  // anello in mano e cinghia fino al punto P
  const anello = (po, l, P) => { const h = inMano(po, l), y = C.uni(C.senza(C.meno(P, h.o), h.x)), t = { o: h.o, x: h.x, y, z: C.cro(h.x, y) }, a = C.piu(h.o, C.per(y, .232)), v = C.meno(P, a), q = lungo(a, v, h.x); q.y = v; return [{ nome: 'anello', t }, { nome: 'cinghia', t: q }]; };
  // corpo dritto a pancia in su, coi talloni a terra in z: si dice quanto stanno in alto le spalle
  const asseSu = ({ spalle, z, larg = 3, col = [0, 0, 2, 0], piega = 0 }) => { const fa = q => { const a = q * RAD; return { bac: [0, .082 + Math.sin(a) * GAMBA, z - Math.cos(a) * GAMBA], inc: q - 90 + piega, col: col.slice(), gam: { anca: [piega, larg, 0], gin: 0, pie: 4 }, bra: BRACCIA_GIU }; }; let q = Math.asin(Math.max(-.9, Math.min(.95, (spalle - .082) / 1.376))) / RAD; for (let k = 0; k < 4; k++) q -= (spalla(fa(q))[1] - spalle) / (1.376 * Math.cos(q * RAD) * RAD); return fa(q); };

  // ---------- la corsa ----------
  // a turno: nella prima metà scende il sinistro, nella seconda sale il destro. Rende quanto è su ognuno
  const liscia = x => x * x * (3 - 2 * x), turno = s => [s < .5 ? liscia(1 - s * 2) : 0, s > .5 ? liscia(s * 2 - 1) : 0];
  const TEMPI = {
    curl: [['Braccia distese', 'basso', .3], ['Piega i gomiti', 'su', 1.2], ['Stringi i bicipiti', 'alto', .5], ['Scendi piano', 'giu', 2.1]],
    turno: [['Tocca al destro', 'su', 2.6], ['Cambia', 'alto', .25], ['Tocca al sinistro', 'giu', 2.6], ['Cambia', 'basso', .25]],
    trici: [['Gomiti piegati', 'basso', .4], ['Distendi le braccia', 'su', 1.2], ['Braccia tese', 'alto', .5], ['Torna piano', 'giu', 2.1]]
  };
  const specchio = v => v && [-v[0], v[1], v[2]], specchiaBraccio = w => { const r = Object.assign({}, w); for (const k of ['om', 'av', 'u', 'polo', 'g', 'pal']) if (r[k]) r[k] = specchio(r[k]); return r; };
  return { C, A, X, SU, GIU, AVANTI, DIETRO, RAD, TERRA, GAMBA, SB, NSB, sano, orienta, spalla, baricentro, bilancia, cala, stare, inPiedi, seduto, PANCA0, panca, supino, pancia, disteso, suDeclinata, declinata, palmo, PANCA_LATO, aCavallo, suFianco, asse, suPiana, prono, pancaProna, PRONA, gomito, arrivaY, distendi, sullAsta, nelBusto, incrocio, teseAppena, spintaAsta, spintaMani, croce, asta, ez, manubrio, manubrioInPiedi, elastico, fune, teso, anelloBarra, maniglia, stazione, barraAlCavo, manoAlCavo, cordaAlCavo, siedePulley, stazionePulley, alPulley, leve, landmine, anello, asseSu, turno, liscia, TEMPI, specchio, specchiaBraccio, BRACCIA_GIU, APPESO, sulFianco, sullaCoscia, sullaPancia, posata, senzaBraccia, aggira, passo };
}
