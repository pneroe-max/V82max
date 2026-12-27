// ============================================================
// TRICIPITI — french press, kickback, push-down, sopra la testa. L'omero
// sta fermo e gira l'avambraccio. Il nome è l'id dell'esercizio.
// ============================================================
function motiTricipiti(K) {
  const F = K.fa, { C, A, X, SU, GIU, AVANTI, DIETRO, TERRA, inPiedi, seduto, stare, bilancia, PANCA0, panca, supino, suPiana, suDeclinata, declinata, asse, palmo, sulFianco, sullaCoscia, gomito, sullAsta, asta, ez, manubrio, manubrioInPiedi, elastico, aggira, barraAlCavo, manoAlCavo, cordaAlCavo } = F, { tra, curva, giro3, manubri, suPanca, inMano, punto, lungo, corda } = K, M = {};
  const fa = (base, ...altro) => Object.assign({}, base, ...altro), T = F.TEMPI;
  const TRI = { primi: ['tricipiti'], aiuti: ['avambracci', 'spallaA'], tempi: T.trici, forza: { su: 1, giu: .75, alto: .7, basso: .6 }, vista: { az: 62, el: 14 } };
  const f = (s, a = 114, b = 7) => tra(a, b, s);

  // ---------- distesi: l'omero in verticale, l'avambraccio scende verso la testa ----------
  // sotto: come si sta e su cosa; om: dove guarda l'omero
  const disteso = (o, sotto) => fa(TRI, o.m, { posa(s) {
    const p = sotto[0](), om = typeof o.om === 'function' ? o.om(s) : o.om || [.02, 1, -.14], q = f(s, o.da, o.a); if (o.larg) return sullAsta(p, { om, dove: o.dove || DIETRO, f: q, larg: o.larg, supina: o.supina || -1, obliqua: o.obliqua });
    p.bra = gomito(om, o.dove || DIETRO, q, o.presa == null ? 90 : o.presa); if (o.uno) p.braD = o.uno(p); return p;
  }, cose(s, po, p) { return (o.ez ? ez(p) : o.larg ? (o.cavo ? o.cavo(this, p, po) : asta(p)) : o.cose ? o.cose(this, po, s) : o.uno ? [manubrio(po, 1)] : manubri(po)).concat(sotto[1]); } });
  const PIANA = [suPiana, PANCA0], DECLINATA = [() => suDeclinata(18), declinata(18)], INCLINATA = [() => suPanca(52, { bac: [0, .54, .1], inc: -36, col: [-2, -2, 6, 4], gam: { cav: [.17, TERRA, .52], fuori: 10, polo: [.12, 1, .6] }, bra: F.BRACCIA_GIU }), panca(52)];
  M['EZ-Bar_Skullcrusher'] = disteso({ larg: .18, ez: 1, obliqua: 24.9 }, PIANA);
  M.Lying_Triceps_Press = disteso({ larg: .18, ez: 1, obliqua: 24.9, om: [.02, 1, -.34], da: 108 }, PIANA);
  M['Lying_Close-Grip_Barbell_Triceps_Press_To_Chin'] = disteso({ larg: .085, ez: 1, obliqua: -24.2, om: [-.02, 1, .10], da: 122 }, PIANA);
  M['Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head'] = disteso({ larg: .11, om: [-.02, 1, -.62], da: 100 }, PIANA);
  M.JM_Press = disteso({ larg: .17, om: s => [tra(.16, .02, s), tra(.42, 1, s), tra(.80, -.02, s)], da: 124, m: { primi: ['tricipiti'], aiuti: ['petto', 'spallaA', 'avambracci'], tempi: [['Asta verso il collo', 'basso', .4], ['Spingi coi tricipiti', 'su', 1.2], ['Braccia tese', 'alto', .5], ['Scendi, gomiti raccolti', 'giu', 2]] } }, PIANA);
  M.Lying_Dumbbell_Tricep_Extension = disteso({}, PIANA);
  M['Dumbbell_Tricep_Extension_-Pronated_Grip'] = disteso({ presa: 172, om: [.06, 1, -.14] }, PIANA);
  // a un braccio: la mano libera tiene fermo l'altro sotto il gomito
  const TIENE = p => { const q = C.posa(fa(p, { braD: undefined })).F[C.osso('b', 1)], E = C.va(q, [0, -.19, .02]); return { g: C.piu(E, [-.075, 0, 0]), u: [0, 0, -1], polo: [-1, .2, .5], pugno: .55, molle: true }; };
  M.One_Arm_Pronated_Dumbbell_Triceps_Extension = fa(disteso({ presa: 172, uno: TIENE, om: [-.02, 1, -.10] }, PIANA), { spento: [0, -1] });
  M.One_Arm_Supinated_Dumbbell_Triceps_Extension = fa(disteso({ presa: 6, uno: TIENE, om: [-.02, 1, -.10] }, PIANA), { spento: [0, -1] });
  // Tate press: gomiti larghi, i manubri scendono di taglio sul petto
  M.Tate_Press = fa(TRI, { primi: ['tricipiti'], aiuti: ['petto', 'spallaA', 'avambracci'], vista: { az: 34, el: 24 }, posa(s) { return suPiana({ bra: gomito([tra(1, .16, s), tra(.62, 1, s), tra(.10, 0, s)], [-1, -.25, 0], f(s, 112, 8), 92) }); }, cose(s, po) { return manubri(po).concat(PANCA0); } });
  M.Decline_EZ_Bar_Triceps_Extension = disteso({ larg: .18, ez: 1, obliqua: 24.9, om: [.02, 1, -.05] }, DECLINATA);
  M.Decline_Dumbbell_Triceps_Extension = disteso({ om: [.02, 1, -.05] }, DECLINATA);
  M.Incline_Barbell_Triceps_Extension = disteso({ larg: .13, om: [-.01, 1, -.16], da: 120 }, INCLINATA);
  // prima una spinta stretta, poi il french press: il giro intero
  M['Decline_Close-Grip_Bench_To_Skull_Crusher'] = fa(TRI, { giro: true, passi: 24, primi: ['tricipiti', 'petto'], aiuti: ['spallaA', 'avambracci'], tempi: [['Scendi al petto', 'giu', 1.7, 0, .25], ['Spingi', 'su', 1, .25, .5], ['Piega i gomiti', 'giu', 1.7, .5, .75], ['Distendi', 'su', 1, .75, 1]], posa(s) {
    const a = s < .5 ? 1 - F.liscia(Math.abs(s - .25) * 4) : 0, b = s >= .5 ? 1 - F.liscia(Math.abs(s - .75) * 4) : 0; return sullAsta(suDeclinata(18), { om: C.uni([tra(.03, .28, a), 1 - .98 * a, tra(-.04, .62, a) - .02 * b]), dove: DIETRO, f: 7 + 74 * a + 107 * b, larg: .16, supina: -1 });
  }, cose(s, po, p) { return asta(p).concat(declinata(18)); } });

  // ---------- con cavi, elastici, catene, distesi ----------
  M.Cable_Lying_Triceps_Extension = disteso({ larg: .14, cavo: (m, p) => barraAlCavo(m, p, [0, .16, -1.32], AVANTI, 1.3) }, PIANA);
  M.Cable_Incline_Triceps_Extension = disteso({ larg: .13, om: [-.01, 1, .12], da: 116, m: { vista: { az: 70, el: 10 } }, cavo: (m, p) => barraAlCavo(m, p, [0, 1.90, -1.30], AVANTI, 2.12) }, INCLINATA);
  M.Low_Cable_Triceps_Extension = disteso({ presa: 96, om: [-.04, 1, -.05], da: 100, m: { posaCorda: 1 }, dove: [-.14, 0, -1], cose: (m, po) => cordaAlCavo(m, po, [0, .16, -1.32], AVANTI, 1.3) }, PIANA);
  M.Band_Skull_Crusher = disteso({ presa: 120, om: [.0, 1, -.10], cose: (m, po) => [1, -1].map(l => elastico([.05 * l, .05, -1.02], inMano(po, l).o)) }, PIANA);
  const CATENE = po => [1, -1].flatMap(l => { const h = inMano(po, l), t = lungo(h.o, SU, h.x); return [{ nome: 'maniglia', t: fa(t, { y: C.per(t.y, -1), z: C.per(t.z, -1) }) }, { nome: 'catena', t: C.terna(C.piu(h.o, [0, -.148, 0])) }]; });
  M.Chain_Handle_Extension = disteso({ presa: 172, om: [.06, 1, -.12], cose: (m, po) => CATENE(po) }, PIANA);

  // ---------- sopra la testa ----------
  const SOPRA = fa(TRI, { vista: { az: 52, el: 8 }, aiuti: ['avambracci', 'spallaA', 'spallaL'], tengono: ['addome', 'obliqui'] });
  M.Standing_Overhead_Barbell_Triceps_Extension = fa(SOPRA, { posa: inPiedi(s => ({ inc: 2, kg: 20 }), (p, s) => sullAsta(p, { om: [0, 1, tra(.22, .10, s)], dove: DIETRO, f: f(s, 112, 8), larg: .15, supina: -1 })), cose(s, po, p) { return asta(p); } });
  M.Seated_Triceps_Press = fa(SOPRA, { tengono: undefined, vista: { az: 48, el: 10 }, posa(s) { const q = f(s, 114, 10) * C.RAD; return suPanca(78, { bac: [0, .54, .12], inc: -10, col: [-1, 0, 4, 2], gam: { cav: [.21, TERRA, .55], fuori: 14, polo: [.25, 1, .6] }, bra: { om: [-.10, 1, tra(.24, .10, s)], av: [tra(-.36, -.30, s), Math.cos(q), -Math.sin(q)], u: [-1, 0, 0], pal: [.25, tra(.25, 0, s), 1], polo: [.35, .3, 1], pugno: .2 } }); }, cose(s, po) { return [manubrioInPiedi(po), panca(78)]; } });
  const unoSopra = (sotto, o = {}) => fa(SOPRA, { spento: [0, -1] }, o.m, { posa(s) { const p = sotto(s, q => { q.bra = gomito([o.x || -.08, 1, tra(.16, .06, s)], [-.42, 0, -1], f(s, 116, 8), o.presa || 100); q.braD = sulFianco(q); }); return p; }, cose(s, po) { return o.cose ? o.cose(this, po) : [manubrio(po, 1)]; } });
  const RITTO = (s, br) => { const p = stare({ inc: 1 }); return bilancia(p, { braccia: br, kg: 8 }); };
  M['Standing_One-Arm_Dumbbell_Triceps_Extension'] = unoSopra(RITTO);
  M['Dumbbell_One-Arm_Triceps_Extension'] = fa(unoSopra((s, br) => { const p = seduto({ inc: 1 }); br(p); p.braD = sullaCoscia(p, -1, .5); return p; }, { m: { tengono: undefined }, cose: (m, po) => [manubrio(po, 1), PANCA0] }));
  M['Standing_Low-Pulley_One-Arm_Triceps_Extension'] = unoSopra(RITTO, { cose: (m, po) => manoAlCavo(m, po, 1, [.1, .16, -.62], AVANTI, 1.3) });
  const CORDA_SU = s => ({ om: [tra(-.06, 0, s), 1, tra(.24, .14, s)], av: [curva(s, [[0, -.26], [.7, -.14], [1, -.03]]), Math.cos(f(s, 118, 8) * C.RAD), -Math.sin(f(s, 118, 8) * C.RAD)], u: giro3([-.1, -1, .25], [-.05, -1, -.4], [-.12, -.62, -.8], s), polo: [.35, .3, 1] });
  M.Standing_Towel_Triceps_Extension = fa(SOPRA, { posa: inPiedi({ inc: 2 }, (p, s) => { p.bra = CORDA_SU(s); }), cose(s, po) { const q = corda(po, [0, .7, -.55]); return [...q.cose, { nome: 'telo', t: Object.assign(lungo(q.R, C.meno([0, .55, -.62], q.R)), { y: C.meno([0, .55, -.62], q.R) }) }]; } });
  M.Speed_Band_Overhead_Triceps = fa(SOPRA, { posa: inPiedi({ inc: 4, passo: .14 }, (p, s) => { p.bra = gomito([-.02, 1, tra(.22, .10, s)], DIETRO, f(s, 116, 8), 172); }), cose(s, po) { return [1, -1].flatMap(l => aggira([.06 * l, .03, -.22], inMano(po, l).o, [[punto(po.F, 'B', [70 * l, 930, -128]), DIETRO], [punto(po.F, 'T', [70 * l, 1400, -112]), DIETRO], [punto(po.F, 'H', [62 * l, 1690, -60]), DIETRO]])); } }); // sale dietro la schiena
  M.Sled_Overhead_Triceps_Extension = fa(SOPRA, { vista: { az: 40, el: 8 }, posa: inPiedi({ inc: 14, passo: .18, meta: .13 }, (p, s) => { p.bra = gomito([-.04, 1, tra(.30, .34, s)], [-.12, 0, -1], f(s, 112, 8), 92); }), cose(s, po) { return [1, -1].flatMap(l => { const h = inMano(po, l), P = [.10 * l, .30, -1.42], q = F.maniglia(po, l, P); return [{ nome: 'maniglia', t: q.t }, F.fune(q.R, P)]; }).concat({ nome: 'slitta', t: C.terna([0, 0, -1.40]) }); } });
  M.Triceps_Overhead_Extension_with_Rope = fa(SOPRA, { vista: { az: 54, el: 8 }, posa: inPiedi({ inc: 9, passo: .19, meta: .02 }, (p, s) => { p.bra = CORDA_SU(s); }), cose(s, po) { return cordaAlCavo(this, po, [0, .16, -.70], AVANTI, 1.3); } });

  // ---------- kickback: busto in avanti, l'omero lungo il fianco ----------
  const KICK = fa(TRI, { aiuti: ['spallaP', 'avambracci'], tengono: ['lombari', 'dorsali'], vista: { az: 74, el: 10 }, tempi: [['Gomito a 90 gradi', 'basso', .4], ['Distendi indietro', 'su', 1.1], ['Stringi', 'alto', .8], ['Torna piano', 'giu', 1.9]] });
  const dietro = (s, su = .02) => gomito([.36, su, -1], [0, -1, .1], f(s, 88, 5), 90);
  M['Standing_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension'] = fa(KICK, { posa: inPiedi({ inc: 70, larg: .14, quanto: .97, col: [0, 1, -12, -16] }, (p, s) => { p.bra = dietro(s, .08); }), cose(s, po) { return manubri(po); } }); M.Tricep_Dumbbell_Kickback = fa(M['Standing_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension']);
  M['Standing_Bent-Over_One-Arm_Dumbbell_Triceps_Extension'] = fa(KICK, { spento: [0, -1], posa: inPiedi({ inc: 70, larg: .14, quanto: .97, col: [0, 1, -12, -16] }, (p, s) => { p.bra = dietro(s, .08); p.braD = sullaCoscia(p, -1, .85); }), cose(s, po) { return [manubrio(po, 1)]; } });
  const CHINO = () => seduto({ inc: 62, larg: .13, av: .40, col: [6, 10, -8, -12] });
  M['Seated_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension'] = fa(KICK, { posa(s) { const p = CHINO(); p.bra = gomito([.24, .12, -1], [0, -1, .1], f(s, 86, 5), 90); return p; }, cose(s, po) { return manubri(po).concat(PANCA0); } });
  M['Seated_Bent-Over_One-Arm_Dumbbell_Triceps_Extension'] = fa(KICK, { spento: [0, -1], posa(s) { const p = CHINO(); p.bra = gomito([.24, .12, -1], [0, -1, .1], f(s, 86, 5), 90); p.braD = F.specchiaBraccio(gomito([.26, -1, -.34], AVANTI, 48, 90, { pugno: .35 })); return p; }, cose(s, po) { return [manubrio(po, 1), PANCA0]; } });

  // ---------- push-down ----------
  const PUSH = fa(TRI, { aiuti: ['avambracci'], tengono: ['addome', 'dorsali'], vista: { az: 128, el: 7 }, tempi: [['Gomiti piegati', 'basso', .3], ['Spingi giù', 'su', 1.1], ['Stringi', 'alto', .8], ['Risali piano', 'giu', 1.9]] }), ALTA = [0, 1.86, .50];
  const giuAsta = o => fa(PUSH, { posa: inPiedi({ inc: 9 }, (p, s) => sullAsta(p, { om: [.03, -1, tra(.14, .13, s)], dove: AVANTI, f: f(s, 112, 14), larg: o.larg, supina: o.supina || -1, obliqua: o.obliqua, altro: { avanti: -4 } })), cose(s, po, p) { return barraAlCavo(this, p, ALTA, DIETRO, 2, o.barra, o.giu); } });
  M.Triceps_Pushdown = giuAsta({ larg: .17 }); M.Reverse_Grip_Triceps_Pushdown = giuAsta({ larg: .17, supina: 1 });
  M['Triceps_Pushdown_-_V-Bar_Attachment'] = giuAsta({ larg: .095, obliqua: 42, barra: 'barraV', giu: .105 });
  M.Cable_One_Arm_Tricep_Extension = fa(PUSH, { spento: [0, -1], posa: inPiedi({ inc: 7 }, (p, s) => { p.bra = gomito([.05, -1, tra(.14, .05, s)], [-.15, 0, 1], f(s, 112, 6), 6, { avanti: -4 }); p.braD = sulFianco(p); }), cose(s, po) { return manoAlCavo(this, po, 1, [.17, 1.86, .52], DIETRO, 2); } });

  // ---------- in ginocchio, gomiti sulla panca; macchina; a corpo libero ----------
  M.Kneeling_Cable_Triceps_Extension = fa(TRI, { vista: { az: 68, el: 10 }, tengono: ['addome'], posa(s) {
    const inc = 66, c = 6 * C.RAD, p = { bac: [0, .068 + C.FEMORE * Math.cos(c), -C.FEMORE * Math.sin(c) - .30], inc, col: [6, 10, -15, -13], gam: { anca: [inc + 6, 6, 0], gin: 95, pie: 64, dita: 8 } }; return sullAsta(p, { om: [-.12, -.12, 1], dove: [0, 1, -.1], f: f(s, 118, 12), larg: .10, supina: -1 });
  }, cose(s, po, p) { const b = po.F[C.osso('b', 1)], E = C.va(b, [0, -C.OMERO, 0]); return barraAlCavo(this, p, [0, 1.70, -1.05], AVANTI, 2).concat({ nome: 'pancaLunga', t: C.terna([0, E[1] - .056 - .423, E[2] + .10]) }, { nome: 'tappeto', t: C.terna([0, 0, -.62]) }); } });
  // seduti, i gomiti sul cuscino: la leva gira attorno a loro
  const G27 = 27, OM27 = [0, -Math.sin(G27 * C.RAD), Math.cos(G27 * C.RAD)], N27 = [0, Math.cos(G27 * C.RAD), Math.sin(G27 * C.RAD)], SIEDE = () => ({ bac: [0, .598, -.30], inc: 3, col: [2, 3, 2, -2], gam: { cav: [.24, TERRA, .10], fuori: 14, polo: [.35, 1, .6] } });
  M.Machine_Triceps_Extension = fa(TRI, { vista: { az: 52, el: 11 }, posa(s) { return sullAsta(SIEDE(), { om: OM27, dove: N27, f: f(s, 116, 12), larg: .15, supina: -1 }); }, cose(s, po) {
    const p = SIEDE(); p.bra = { om: OM27, av: OM27, u: [-1, 0, 0], polo: DIETRO }; const S = F.spalla(p), o = C.piu([0, S[1], S[2]], C.piu(C.per(OM27, .20), C.per(N27, -.058))), r = x => x.toFixed(3), g = po.F[C.osso('a', 1)], v = C.uni(C.meno([0, inMano(po, 1).o[1], inMano(po, 1).o[2]], [0, g.o[1], g.o[2]])), u = C.per(v, -1);
    return [{ nome: 'levaBraccia:.36:.34:.15', t: { o: [0, g.o[1], g.o[2]], x: X, y: u, z: C.cro(X, u) } }, { nome: 'scott:0.5:' + r(o[1]) + ':' + r(-.30 - o[2]) + ':' + G27, t: C.terna(o) }, { nome: 'schienale:.52:.62', t: C.terna([0, 0, -.42]) }, { nome: 'torre:1.5', t: C.terna([0, 0, .95]), davanti: true }];
  } });
  // corpo dritto, mani su un'asta ferma: scende la testa verso le mani
  const APPOGGIO = [0, 1.16, 0];
  M.Body_Tricep_Press = fa(TRI, { vista: { az: 124, el: 9 }, tengono: ['addome', 'dentato'], tempi: [['Testa verso la sbarra', 'basso', .4], ['Distendi i gomiti', 'su', 1.2], ['Braccia tese', 'alto', .5], ['Scendi piano', 'giu', 2]], posa(s) {
    const p = asse({ alfa: tra(50, 58, s), z: -1.22, alza: 28 }); p.bra = { g: [.20, APPOGGIO[1], APPOGGIO[2]], u: [-1, 0, 0], polo: [.1, -1, .25] }; return p;
  }, cose() { return [{ nome: 'sbarraBassa:' + APPOGGIO[1], t: C.terna([0, 0, 0]) }]; } });
  M['Body-Up'] = fa(TRI, { primi: ['tricipiti'], aiuti: ['petto', 'spallaA'], tengono: ['addome', 'obliqui', 'dentato'], vista: { az: 72, el: 12 }, tempi: [['Sugli avambracci', 'basso', .4], ['Premi e distendi', 'su', 1.3], ['Braccia tese', 'alto', .5], ['Torna giù piano', 'giu', 2]], posa(s) {
    const p = asse({ spalle: tra(.355, .60, s), z: -1.15 }), z = F.spalla(asse({ spalle: .355, z: -1.15 }))[2] + .285; p.bra = palmo(.19, .012, z, 1, { polo: [.12, tra(-.9, -.3, s), -1], pal: [0, .2, -1] }); return p;
  }, cose() { return [{ nome: 'tappeto', t: C.terna([0, 0, -.45]) }]; } });
  return M;
}
