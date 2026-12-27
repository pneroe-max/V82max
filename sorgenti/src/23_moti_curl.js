// ============================================================
// BICIPITI — curl in piedi, seduti, distesi, sulla panca Scott, ai cavi.
// Il nome di ogni movimento è l'id dell'esercizio nel database.
// ============================================================
function motiCurl(K) {
  const F = K.fa, { C, A, X, SU, GIU, AVANTI, DIETRO, TERRA, inPiedi, seduto, PANCA0, panca, pancia, supino, suPiana, sulFianco, sullaCoscia, prono, pancaProna, gomito, sullAsta, asta, ez, manubrio, barraAlCavo, manoAlCavo, cordaAlCavo, turno, liscia, specchiaBraccio } = F, { tra, curva, manubri, suPanca, inMano, lungo } = K, M = {};
  const T = F.TEMPI, FERME = { tengono: ['spallaA', 'trapezi'], chi: 'chi tiene ferme le spalle' };
  const BIC = Object.assign({ primi: ['bicipiti'], aiuti: ['brachiale', 'avambracci'], tempi: T.curl, vista: { az: 28, el: 9 } }, FERME), MART = Object.assign({}, BIC, { primi: ['brachiale', 'bicipiti'], aiuti: ['avambracci'] }), ROV = Object.assign({}, BIC, { primi: ['brachiale', 'avambracci'], aiuti: ['bicipiti'] });
  const fa = (base, ...altro) => Object.assign({}, base, ...altro);
  // un braccio, due insieme o a turno: braccio(quanto è su) dà il braccio sinistro
  const due = braccio => (p, s) => { p.bra = braccio(s); }, aTurno = braccio => (p, s) => { const [a, b] = turno(s); p.bra = braccio(a); p.braD = specchiaBraccio(braccio(b)); };

  // ---------- in piedi col bilanciere ----------
  const inAsta = (base, o) => fa(base, {
    posa: inPiedi(s => ({ inc: tra(5, 1, s), kg: 20 }), (p, s) => sullAsta(p, { om: o.om ? o.om(s) : [.05, -1, tra(.03, .13, s)], dove: AVANTI, f: tra(o.da || 17, o.a || 138, s), larg: o.larg, supina: o.supina, obliqua: o.obliqua, altro: { avanti: -4 } })),
    cose(s, po, p) { return (o.ez ? ez(p) : asta(p)).concat(o.fa ? o.fa(p) : []); }
  });
  M.Barbell_Curl = inAsta(BIC, { larg: .23 });
  M['Wide-Grip_Standing_Barbell_Curl'] = inAsta(BIC, { larg: .33 });
  M['Close-Grip_Standing_Barbell_Curl'] = inAsta(BIC, { larg: .10, a: 134 });
  M['Close-Grip_EZ_Bar_Curl'] = inAsta(BIC, { larg: .085, ez: 1, obliqua: -24.2, a: 134 });
  M['Close-Grip_EZ-Bar_Curl_with_Band'] = inAsta(BIC, { larg: .085, ez: 1, obliqua: -24.2, a: 134, fa: p => [1, -1].map(l => { const a = [.17 * l, p.bra.g[1], p.bra.g[2]], b = [.14 * l, .02, .03], t = lungo(b, C.meno(a, b)); t.y = C.meno(a, b); return { nome: 'elastico', t }; }) });
  M.Reverse_Barbell_Curl = inAsta(ROV, { larg: .22, supina: -1, a: 128 });
  M.Drag_Curl = fa(inAsta(BIC, { larg: .24, da: 20, a: 122, om: s => [.10, -1, tra(.0, -.85, s)] }), { vista: { az: 62, el: 8 }, tempi: [['Asta alle cosce', 'basso', .3], ['Striscia lungo il busto', 'su', 1.3], ['Gomiti indietro', 'alto', .5], ['Scendi piano', 'giu', 2]] });

  // ---------- in piedi coi manubri ----------
  const braccio = o => q => gomito(o.om ? o.om(q) : [tra(o.presa === 90 ? .22 : .31, .17, q), -1, tra(.03, .13, q)], typeof o.dove === 'function' ? o.dove(q) : o.dove || [tra(.10, -.05, q), 0, 1], tra(o.da || 6, o.a || 132, q), Array.isArray(o.presa) ? curva(q, [[0, o.presa[0]], [.6, o.presa[1]], [1, o.presa[1]]]) : o.presa || 0, { avanti: -4 });
  const inMani = (base, o) => fa(base, o.turno ? { tempi: T.turno } : {}, { posa: inPiedi(s => ({ inc: o.turno ? 2 : tra(4, 1, s), kg: 20 }), (o.turno ? aTurno : due)(braccio(o))), cose(s, po) { return manubri(po); } });
  M.Dumbbell_Bicep_Curl = inMani(BIC, { presa: [80, 0] });
  M.Dumbbell_Alternate_Bicep_Curl = inMani(BIC, { presa: [80, 0], turno: 1 });
  M.Alternate_Hammer_Curl = inMani(MART, { presa: 90, turno: 1 });
  M.Cross_Body_Hammer_Curl = fa(inMani(MART, { presa: 100, turno: 1, a: 108, dove: q => [tra(.5, -.9, q), 0, .95], om: q => [.20, -1, tra(.03, .30, q)] }), { vista: { az: 14, el: 8 } });
  M['Standing_Inner-Biceps_Curl'] = fa(inMani(BIC, { presa: 5, dove: [.62, 0, .8], om: q => [tra(.30, .12, q), -1, tra(.03, .10, q)] }), { vista: { az: 18, el: 9 } });
  M.Standing_Dumbbell_Reverse_Curl = inMani(ROV, { presa: 172, a: 124, om: q => [tra(.35, .20, q), -1, tra(.03, .13, q)] });
  // Zottman: si sale coi palmi in su, in alto si gira, si scende coi palmi in giù
  const ZOT = [['Sali, palmi in su', 'su', 1.2, 0, .3], ['Gira i polsi', 'alto', .6, .3, .5], ['Scendi, palmi in giù', 'giu', 2.2, .5, .8], ['Gira ancora', 'basso', .6, .8, 1]], zot = s => [s < .3 ? liscia(s / .3) : s < .5 ? 1 : s < .8 ? 1 - (s - .5) / .3 : 0, s < .3 ? 0 : s < .5 ? liscia((s - .3) * 5) : s < .8 ? 1 : 1 - liscia((s - .8) * 5)], ZOTTO = { giro: true, passi: 28, tempi: ZOT, forza: { su: 1, giu: .8, alto: .8, basso: .3 }, primi: ['bicipiti', 'avambracci'], aiuti: ['brachiale'] };
  M.Zottman_Curl = fa(BIC, ZOTTO, { posa: inPiedi(s => ({ inc: 3, kg: 16 }), (p, s) => { const [q, g] = zot(s); p.bra = gomito([tra(.33, .2, q), -1, tra(.03, .13, q)], [.06, 0, 1], tra(8, 128, q), g * 172, { avanti: -4 }); }), cose(s, po) { return manubri(po); } });

  // ---------- seduti ----------
  const daSeduto = (base, o) => fa(base, o.turno ? { tempi: T.turno } : {}, { vista: { az: 32, el: 10 }, posa(s) { const p = seduto(); (o.turno ? aTurno : due)(braccio(o))(p, s); return p; }, cose(s, po) { return manubri(po).concat(PANCA0); } });
  M.Seated_Dumbbell_Curl = daSeduto(BIC, { presa: [70, 0], om: q => [tra(.40, .26, q), -1, tra(-.06, .10, q)], dove: q => [curva(q, [[0, .2], [.45, .45], [1, 0]]), 0, 1] });
  M.Seated_Dumbbell_Inner_Biceps_Curl = fa(daSeduto(BIC, { presa: 5, dove: [.66, 0, .75], om: q => [tra(.40, .2, q), -1, tra(-.06, .08, q)] }), { vista: { az: 20, el: 10 } });
  // su panca inclinata, le braccia pendono dietro al busto
  const inclinato = (base, g, o) => fa(base, o.turno ? { tempi: T.turno } : {}, { posa(s) { const p = suPanca(g, { bac: [0, .54, .1], inc: g - 88, col: [-2, -2, 6, 6], gam: { cav: [.17, TERRA, .52], fuori: 10, polo: [.12, 1, .6] }, bra: { om: GIU, av: GIU, u: AVANTI, polo: DIETRO } }, .01); (o.turno ? aTurno : due)(braccio(Object.assign({ om: q => [.30, -1, tra(-.04, .05, q)], dove: q => [curva(q, [[0, .2], [.5, .45], [1, .22]]), 0, 1] }, o)))(p, s); return p; }, cose(s, po) { return manubri(po).concat(panca(g)); } });
  M.Alternate_Incline_Dumbbell_Curl = inclinato(BIC, 52, { presa: [60, 0], turno: 1 });
  M.Flexor_Incline_Dumbbell_Curls = inclinato(BIC, 55, { presa: 0, dove: [.30, 0, 1] });
  M.Incline_Hammer_Curls = inclinato(MART, 52, { presa: 90 });
  M.Incline_Inner_Biceps_Curl = fa(inclinato(BIC, 55, { presa: 0, dove: [.66, 0, .75], om: q => [.30, -1, tra(-.04, .05, q)] }), { vista: { az: 20, el: 10 } });
  // disteso sulla schiena, braccia lungo i fianchi oltre il bordo della panca
  M.Lying_Supine_Dumbbell_Curl = fa(BIC, { vista: { az: 62, el: 16 }, posa(s) { return suPiana({ bra: gomito([.62, -.30, 1], [-.1, 1, .2], tra(4, 128, s), 0) }); }, cose(s, po) { return manubri(po).concat(PANCA0); } });

  // ---------- a pancia in giù ----------
  const aPancia = (base, g, o) => fa(base, { vista: { az: 58, el: 9 }, posa(s) { const p = prono(g, { bra: { om: GIU, av: GIU, u: AVANTI, polo: DIETRO, avanti: 10 } }), om = [.04, -1, tra(.05, .02, s)]; if (o.larg) return sullAsta(p, { om, dove: AVANTI, f: tra(8, 132, s), larg: o.larg, obliqua: o.obliqua, altro: { avanti: 10 } }); p.bra = gomito([.12, -1, om[2]], AVANTI, tra(5, 130, s), 0, { avanti: 10 }); return p; }, cose(s, po, p) { return (o.ez ? ez(p) : o.larg ? asta(p) : manubri(po)).concat(pancaProna(g)); } });
  M.Dumbbell_Prone_Incline_Curl = aPancia(BIC, 48, {});
  M.Barbell_Curls_Lying_Against_An_Incline = aPancia(BIC, 48, { larg: .20 });
  M.Spider_Curl = fa(aPancia(BIC, 58, { larg: .18, ez: 1, obliqua: 24.9 }), { vista: { az: 42, el: 9 } });
  const ALTA = .92, ALTA_T = { nome: 'pancaAlta:' + ALTA + ':1.35', t: C.terna([0, 0, .16]) };
  M.Lying_High_Bench_Barbell_Curl = fa(BIC, { vista: { az: 62, el: 12 }, posa(s) { const p = pancia(ALTA, -.27, { col: [0, 0, -12, -20], gam: { anca: [0, 3, 0], gin: 6, pie: 50 } }); return sullAsta(p, { om: [.03, -1, .08], dove: AVANTI, f: tra(6, 118, s), larg: .2, altro: { avanti: 8 } }); }, cose(s, po, p) { return asta(p).concat(ALTA_T); } });

  // ---------- panca Scott ----------
  // gli omeri appoggiano sul cuscino, che si mette sotto di loro: om dà la pendenza
  const G45 = 47, OM = [0, -Math.sin(G45 * C.RAD), Math.cos(G45 * C.RAD)], NN = [0, Math.cos(G45 * C.RAD), Math.sin(G45 * C.RAD)], daScott = () => ({ bac: [0, .598, -.30], inc: 13, col: [3, 6, 3, -2], gam: { cav: [.24, TERRA, .06], fuori: 16, polo: [.35, 1, .6] } });
  let scottFisso = null; const pancaScott = () => { if (!scottFisso) { const p = daScott(); p.bra = { om: OM, av: OM, u: [1, 0, 0], polo: DIETRO }; const S = F.spalla(p), o = C.piu([0, S[1], S[2]], C.piu(C.per(OM, .185), C.per(NN, -.058))), r = x => x.toFixed(3); scottFisso = [{ nome: 'scott:0.5:' + r(o[1]) + ':' + r(-.30 - o[2]) + ':' + G45, t: C.terna(o) }]; } return scottFisso; };
  const suScott = (base, o) => fa(base, o.turno ? { tempi: T.turno } : {}, { vista: { az: o.az || 52, el: 12 }, posa(s) {
    const p = daScott(), dove = [0, NN[1], NN[2]], b = q => gomito(C.piu(OM, [o.apre || -.02, 0, 0]), dove, tra(8, 122, q), Array.isArray(o.presa) ? curva(q, [[0, o.presa[0]], [.6, o.presa[1]], [1, o.presa[1]]]) : o.presa || 0);
    if (o.larg) return sullAsta(p, { om: OM, dove, f: tra(8, 122, s), larg: o.larg, supina: o.supina, obliqua: o.obliqua });
    if (o.uno) { p.bra = b(s); p.braD = sullaCoscia(p, -1, .55); } else (o.turno ? aTurno : due)(b)(p, s); return p;
  }, cose(s, po, p) { return (o.ez ? ez(p) : o.larg ? (o.cavo ? o.cavo(this, p) : asta(p)) : o.uno ? [manubrio(po, 1)] : manubri(po)).concat(pancaScott()); } });
  M.Preacher_Curl = suScott(BIC, { larg: .18, ez: 1, obliqua: 24.9 });
  M.Reverse_Barbell_Preacher_Curls = suScott(ROV, { larg: .18, ez: 1, obliqua: 24.9, supina: -1 });
  M['Two-Arm_Dumbbell_Preacher_Curl'] = suScott(BIC, { presa: 0 });
  M.Preacher_Hammer_Dumbbell_Curl = suScott(MART, { presa: 90 });
  M.One_Arm_Dumbbell_Preacher_Curl = fa(suScott(BIC, { presa: 0, uno: 1 }), { spento: [0, -1] });
  M.Zottman_Preacher_Curl = fa(BIC, ZOTTO, { vista: { az: 52, el: 12 }, posa(s) { const [q, g] = zot(s), p = daScott(); p.bra = gomito(OM, NN, tra(10, 118, q), g * 172); return p; }, cose(s, po) { return manubri(po).concat(pancaScott()); } });
  M.Cable_Preacher_Curl = suScott(BIC, { larg: .16, cavo: (m, p) => barraAlCavo(m, p, [0, .16, .92], [0, 0, -1], 1.3) });
  const LEVA = .36, macchinaScott = m => fa(m, { cose(s, po) { const g = po.F[C.osso('a', 1)], y = C.per(C.uni(C.meno(inMano(po, 1).o, g.o)), -1); y[0] = 0; const u = C.uni(y); return [{ nome: 'levaBraccia:' + LEVA + ':.34:' + inMano(po, 1).o[0].toFixed(2), t: { o: [0, g.o[1], g.o[2]], x: X, y: u, z: C.cro(X, u) } }, { nome: 'torre:1.5', t: C.terna([0, 0, .95]), davanti: true }].concat(pancaScott()); } });
  M.Machine_Preacher_Curls = macchinaScott(suScott(BIC, { larg: .16 }));
  M.Machine_Bicep_Curl = fa(M.Machine_Preacher_Curls);
  // in piedi dietro una panca inclinata, l'omero sullo schienale
  const G60 = 60, PO = [0, -Math.sin(G60 * C.RAD), Math.cos(G60 * C.RAD)], PN = [0, Math.cos(G60 * C.RAD), Math.sin(G60 * C.RAD)], CIMA = C.piu(A.panca(G60).o, C.per(PO, -.855));
  M['Standing_One-Arm_Dumbbell_Curl_Over_Incline_Bench'] = fa(BIC, { spento: [0, -1], vista: { az: 44, el: 10 }, posa(s) {
    const S = C.piu(CIMA, C.piu(C.per(PO, -.19), C.per(PN, .062))), p = { bac: [0, .93, -.66], inc: 20, col: [2, 5, 0, -4], gam: { cav: [.15, TERRA, -.60], fuori: 12 }, bra: gomito(PO, PN, tra(8, 126, s), 0), braD: { g: [-.10, CIMA[1] + .03, CIMA[2] + .01], u: [1, 0, 0], polo: [-1, -.7, -.4], pugno: .7, molle: true } };
    for (let k = 0; k < 3; k++) { const q = F.spalla(p); p.bac = [0, p.bac[1] + S[1] - q[1], p.bac[2] + S[2] - q[2]]; } p.gam.cav = [.15, TERRA, p.bac[2] + .02]; return p;
  }, cose(s, po) { return [manubrio(po, 1), { nome: 'panca:60', t: C.terna([.19, 0, 0]) }]; } });

  // ---------- di concentrazione ----------
  M.Concentration_Curls = fa(BIC, { spento: [0, -1], vista: { az: 44, el: 11 }, posa(s) {
    const p = seduto({ inc: 50, larg: .40, fuori: 30, av: .40, col: [4, 8, 4, -6] }); p.gam.polo = [.75, 1, .5];
    p.bra = gomito([-.10, -1, -.04], [tra(.1, -.6, s), 0, .9], tra(8, 114, s), 0); p.braD = sullaCoscia(p, -1, .80, { polo: [-1, -.2, -.1] }); return p;
  }, cose(s, po) { return [manubrio(po, 1), PANCA0]; } });
  M.Standing_Concentration_Curl = fa(BIC, { spento: [0, -1], vista: { az: 30, el: 10 }, posa: inPiedi({ inc: 68, larg: .26, fuori: 20, quanto: .95, col: [2, 4, -6, -10], kg: 12 }, (p, s) => { p.bra = gomito([.06, -1, .02], [tra(.1, -.7, s), 0, .8], tra(6, 122, s), 0, { avanti: 8 }); p.braD = sullaCoscia(p, -1, .85); }), cose(s, po) { return [manubrio(po, 1)]; } });
  M['Seated_Close-Grip_Concentration_Barbell_Curl'] = fa(BIC, { vista: { az: 40, el: 11 }, posa(s) { const p = seduto({ inc: 46, larg: .40, fuori: 28, av: .40, col: [4, 8, 2, -4] }); p.gam.polo = [.8, 1, .5]; return sullAsta(p, { om: [-.12, -1, .12], dove: AVANTI, f: tra(12, 120, s), larg: .10 }); }, cose(s, po, p) { return asta(p).concat(PANCA0); } });

  // ---------- ai cavi ----------
  const BASSO = [0, .16, .62], VIENE = [0, 0, -1];
  const cavoBasso = (base, o) => fa(base, { vista: { az: 52, el: 8 }, posa: inPiedi(s => ({ inc: tra(2, -2, s) }), (p, s) => sullAsta(p, { om: [.05, -1, tra(.05, .13, s)], dove: AVANTI, f: tra(22, 132, s), larg: .20, supina: o, altro: { avanti: -4 } })), cose(s, po, p) { return barraAlCavo(this, p, BASSO, VIENE, 1.3); } });
  M.Standing_Biceps_Cable_Curl = cavoBasso(BIC, 1); M.Reverse_Cable_Curl = cavoBasso(ROV, -1);
  M['Cable_Hammer_Curls_-_Rope_Attachment'] = fa(MART, { vista: { az: 52, el: 8 }, posa: inPiedi(s => ({ inc: tra(2, -2, s) }), (p, s) => { p.bra = gomito([.10, -1, tra(.05, .13, s)], [curva(s, [[0, -.6], [1, -.32]]), 0, 1], tra(26, 128, s), 96, { avanti: -4 }); }), cose(s, po) { return cordaAlCavo(this, po, BASSO, VIENE, 1.3); } });
  M['Standing_One-Arm_Cable_Curl'] = fa(BIC, { spento: [0, -1], vista: { az: 70, el: 8 }, posa: inPiedi(s => ({ inc: tra(2, -1, s) }), (p, s) => { p.bra = gomito([.16, -1, tra(.05, .13, s)], AVANTI, tra(18, 130, s), 0, { avanti: -4 }); p.braD = sulFianco(p); }), cose(s, po) { return manoAlCavo(this, po, 1, [.12, .16, .66], VIENE, 1.3); } });
  // fra due pulegge alte, braccia aperte: le mani vengono alle orecchie
  const ALTE = [1, -1].map(l => [1.18 * l, 1.62, .02]), aCroce = o => fa(BIC, { aiuti: ['brachiale', 'avambracci'], tengono: ['spallaL', 'spallaA', 'trapezi'], chi: 'chi tiene su le braccia', vista: { az: 14, el: 8 }, tempi: [['Braccia aperte', 'basso', .3], ['Mani alle orecchie', 'su', 1.3], ['Stringi i bicipiti', 'alto', .6], ['Torna piano', 'giu', 2]], posa: inPiedi({ inc: 0, larg: .15 }, (p, s) => { p.bra = gomito([1, o, .10], [0, 1, .10], tra(6, 124, s), 0); }), cose(s, po) { return [1, -1].flatMap((l, i) => manoAlCavo(this, po, l, ALTE[i], [-l, 0, 0], 1.9)); } });
  M.Overhead_Cable_Curl = aCroce(.03); M.High_Cable_Curls = aCroce(.10);
  // distesi: a terra coi piedi verso la puleggia bassa, o sulla panca sotto a quella alta
  const TAPPETO = z => ({ nome: 'tappeto', t: C.terna([0, 0, z]) });
  M.Lying_Cable_Curl = fa(BIC, { vista: { az: 72, el: 24 }, posa(s) { const p = supino(.012, -.35, { gam: { anca: [2, 5, 6], gin: 4, pie: 18 } }); return sullAsta(p, { om: [.10, -.02, 1], dove: SU, f: tra(16, 126, s), larg: .19 }); }, cose(s, po, p) { return barraAlCavo(this, p, [0, .16, 1.05], VIENE, 1.3).concat(TAPPETO(-.32)); } });
  M['Lying_Close-Grip_Bar_Curl_On_High_Pulley'] = fa(BIC, { vista: { az: 104, el: 7 }, tempi: [['Braccia tese in alto', 'basso', .3], ['Porta la barra al mento', 'su', 1.2], ['Stringi i bicipiti', 'alto', .5], ['Torna su piano', 'giu', 2.1]], posa(s) { return sullAsta(suPiana(), { om: [.02, 1, -.18], dove: DIETRO, f: tra(8, 118, s), larg: .15, supina: 1 }); }, cose(s, po, p) { return barraAlCavo(this, p, [0, 1.98, -1.05], AVANTI, 2.12).concat(PANCA0); } });
  // un disco tenuto coi palmi ai lati
  M.Reverse_Plate_Curls = fa(ROV, { posa: inPiedi(s => ({ inc: tra(4, 0, s), kg: 10 }), (p, s) => { const q = sullAsta(p, { om: [.05, -1, tra(.05, .16, s)], dove: AVANTI, f: tra(24, 118, s), larg: .165, supina: -1 }); p.bra = q.bra; }), cose(s, po, p) { const v = p.su, g = [0, p.bra.g[1], p.bra.g[2]]; return [{ nome: 'discoP:.165', t: { o: g, x: C.cro(v, X), y: v, z: X } }]; } });
  return M;
}
