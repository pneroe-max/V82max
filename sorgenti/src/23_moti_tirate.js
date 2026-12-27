// ============================================================
// MOTI DELLE TIRATE — schiena e spalla dietro
// ============================================================
function motiTirate(K) {
  const { C, A, X, curva, tra, arco, giro3, ancora, punto, piede, bilanciere, manubri, lungo, tiro, pesi, aiCavi } = K, MOTI = {}, TERRA = C.CAV;
  const DAVANTI = { x: [-1, 0, 0], y: [0, 1, 0], z: [0, 0, -1] }; // un attrezzo che guarda chi si allena

  // ---------- REMATORE COL BILANCIERE ----------
  // il busto sta fermo, quasi parallelo a terra: si muovono solo le braccia
  MOTI.rematoreBilanciere = {
    primi: ['dorsali', 'schiena'], aiuti: ['trapezi', 'spallaP', 'bicipiti', 'brachiale', 'avambracci'], tengono: ['lombari', 'femorali', 'glutei', 'adduttori'],
    tempi: [['Braccia tese', 'basso', .4], ['Tira all\'addome', 'su', 1.1], ['Stringi le scapole', 'alto', .6], ['Scendi piano', 'giu', 1.9]],
    vista: { az: 126, el: 11 },
    posa(s) {
      const p = { bac: [0, .892, -.285], inc: 63, col: [-1, -1, -12, -10], gam: { cav: [.13, TERRA, -.05], fuori: 9 }, bra: { g: [.27, .5, .2], u: [-1, 0, 0], polo: [.12, 1, -.75], avanti: tra(8, -12, s) } };
      const F = C.posa(p).F, S = F[C.osso('b', 1)].o, q = punto(F, 'T', [0, 1165, 150]); p.bra.g = [.27, tra(S[1] - .648, q[1], s), curva(s, [[0, S[2] - .05], [1, q[2]]])]; return p;
    },
    cose(s, po, p) { return bilanciere([0, p.bra.g[1], p.bra.g[2]]); }
  };

  // ---------- LAT MACHINE ----------
  const LAT = A.LAT, COL_LAT = Object.assign({ o: [0, 0, LAT.colonna] }, { x: X, y: [0, 1, 0], z: [0, 0, 1] });
  MOTI.latMachine = {
    primi: ['dorsali'], aiuti: ['schiena', 'spallaP', 'bicipiti', 'brachiale', 'trapezi', 'avambracci'],
    tempi: [['Braccia tese', 'basso', .4], ['Tira al petto', 'su', 1.2], ['Stringi le scapole', 'alto', 1], ['Risali piano', 'giu', 2.2]],
    vista: { az: 152, el: 8 },
    posa(s) {
      const p = { bac: [0, LAT.sedile + .098, -.05], inc: tra(-13, -19, s), col: [-3, tra(-2, -6, s), 2, tra(-4, 2, s)], gam: { cav: [.17, TERRA, .37], fuori: 10 }, bra: { g: [.43, 1.7, .1], u: [-1, 0, 0], polo: [.55, -1, -.25], su: tra(3, -6, s), avanti: tra(2, -12, s) } };
      const F = C.posa(p).F, S = F[C.osso('b', 1)].o, q = punto(F, 'T', [0, 1432, 128]); p.bra.g = [.43, curva(s, [[0, S[1] + .553], [1, q[1]]]), curva(s, [[0, .085], [.5, .115], [1, q[2]]])]; return p;
    },
    cose(s, po, p) {
      const P = LAT.carrucola, G = [0, p.bra.g[1], p.bra.g[2]], anello = q => { const g = [0, q[1], q[2]]; return C.piu(g, C.per(C.uni(C.meno(P, g)), .045)); }, R = anello(G), g0 = this.posa(0).bra.g, sale = C.lun(C.meno(P, R)) - C.lun(C.meno(P, anello(g0))) + .02;
      return [{ nome: 'barraLat', t: lungo(R, C.meno(P, R)) }, ...tiro(P, R), { nome: 'latSedia', t: C.terna([0, 0, 0]) }, { nome: 'latColonna', t: COL_LAT, davanti: true }, ...pesi(Object.assign({}, DAVANTI, { o: [0, 0, LAT.pila + A.PILA.z] }), LAT.alta, sale)];
    }
  };

  // ---------- TRAZIONI ----------
  // le mani non si muovono: sale il corpo, col petto verso la sbarra
  MOTI.trazioni = {
    primi: ['dorsali'], aiuti: ['schiena', 'spallaP', 'bicipiti', 'brachiale', 'trapezi', 'avambracci'], tengono: ['addome', 'obliqui'],
    tempi: [['Appeso, braccia tese', 'basso', .5], ['Tirati su', 'su', 1.3], ['Petto alla sbarra', 'alto', 1], ['Scendi piano', 'giu', 2.2]],
    vista: { az: 150, el: 6 },
    posa(s) {
      const inc = curva(s, [[0, -4], [.5, -15], [1, -24]]), p = { bac: [0, 1, 0], inc, col: [tra(-2, -5, s), tra(-2, -6, s), tra(-2, 9, s), tra(-4, 11, s)], gam: { anca: [tra(4, 2, s), -5, 0], gin: 74, pie: 30, dita: 0 }, gamD: { anca: [tra(0, -2, s), -6, 0], gin: 92, pie: 30 }, bra: { g: [.40, A.SBARRA, 0], u: [-1, 0, 0], polo: [.75, -1, tra(.1, -.15, s)], su: tra(7, -7, s), avanti: tra(0, -13, s) } };
      // da appeso le spalle stanno sotto la sbarra; in cima è il petto a toccarla quasi
      const giu = [0, A.SBARRA - .712, curva(s, [[0, -.02], [1, -.05]])], su = [0, A.SBARRA - .035, -.03]; const a = ancora(Object.assign({}, p), 'T', [0, 1444.7, 22], giu, [0, 1, 1]).bac, b = ancora(Object.assign({}, p), 'T', [0, 1425, 112], su, [0, 1, 1]).bac;
      p.bac = [0, tra(a[1], b[1], s), curva(s, [[0, a[2]], [.55, tra(a[2], b[2], .5) - .025], [1, b[2]]])]; return p;
    },
    cose() { return [{ nome: 'sbarra', t: C.terna([0, 0, 0]) }]; }
  };

  // ---------- REMATORE COI MANUBRI SULLA PANCA INCLINATA ----------
  // il petto resta incollato alla panca
  const G40 = 40, PRONA = Object.assign({ o: [0, 0, 0] }, DAVANTI), SU40 = [0, Math.sin(G40 * C.RAD), Math.cos(G40 * C.RAD)], N40 = [0, Math.cos(G40 * C.RAD), -Math.sin(G40 * C.RAD)];
  MOTI.rematoreInclinata = {
    primi: ['dorsali', 'schiena'], aiuti: ['trapezi', 'spallaP', 'bicipiti', 'brachiale', 'avambracci'],
    tempi: [['Braccia tese', 'basso', .4], ['Tira ai fianchi', 'su', 1.1], ['Stringi le scapole', 'alto', .8], ['Scendi piano', 'giu', 2]],
    vista: { az: 118, el: 14 },
    posa(s) {
      const p = { bac: [0, .7, .1], inc: 90 - G40 - 5, col: [3, 1, -9, -11], gam: { cav: [.40, TERRA, -.52], fuori: 8, alza: 42, polo: [.1, -.4, 1] }, bra: { om: arco([.14, -1, .02], K.colBusto([.47, -.63, -.62], 50), s), av: arco([.04, -1, .06], [.08, -1, .14], s), u: arco([0, 0, 1], [0, .25, 1], s), polo: [.3, .6, -1], avanti: tra(12, -14, s) } };
      return ancora(p, 'T', [0, 1330, 122], C.piu([0, A.panca(G40).o[1], 0], C.piu(C.per(SU40, .66), C.per(N40, .043))), [0, 1, 1]);
    },
    cose(s, po) { return manubri(po).concat({ nome: 'panca:' + G40, t: PRONA }); }
  };

  // ---------- REMATORE AI CAVI SEDUTO ----------
  const PUL = A.PULLEY, COL_PUL = { o: [0, 0, PUL.carrucola[2]], x: X, y: [0, 1, 0], z: [0, 0, 1] };
  const manV = M => { const u = C.uni(C.meno(PUL.carrucola, M)); return { R: C.piu(M, C.per(u, .15)), u }; };
  MOTI.rematoreCavi = {
    primi: ['dorsali', 'schiena'], aiuti: ['trapezi', 'spallaP', 'bicipiti', 'brachiale', 'avambracci'], tengono: ['lombari'],
    tempi: [['Braccia tese', 'basso', .4], ['Tira all\'addome', 'su', 1.1], ['Stringi le scapole', 'alto', .8], ['Torna piano', 'giu', 2]],
    vista: { az: 122, el: 10 },
    posa(s) {
      const t = C.gira(C.terna([0, 0, 0]), X, PUL.inc), Q = C.piu(C.piu([.17, PUL.pedana[1], PUL.pedana[2]], C.per(t.y, -.05)), C.per(t.z, -(.019 + C.CAV)));
      const p = { bac: [0, PUL.sedile + .098, -.235], inc: tra(5, -5, s), col: [tra(3, -2, s), tra(4, -4, s), 0, 0], gam: Object.assign(piede(Q, { alza: PUL.inc - 90, fuori: 0 }), { polo: [.15, 1, .1] }), bra: { g: [.054, .8, .3], u: [0, 1, 0], polo: [.35, -.75, -1], avanti: tra(16, -13, s) } };
      const F = C.posa(p).F, S = F[C.osso('b', 1)].o, q = punto(F, 'L', [0, 1120, 160]); p.bra.g = [.054, tra(S[1] - .16, q[1], s), tra(S[2] + .632, q[2], s)]; p.bra.u = C.senza([0, 1, 0], manV([0, p.bra.g[1], p.bra.g[2]]).u); return p;
    },
    cose(s, po, p) {
      const M = [0, p.bra.g[1], p.bra.g[2]], { R } = manV(M), P = PUL.carrucola, g0 = this.posa(0).bra.g, R0 = manV([0, g0[1], g0[2]]).R, sale = C.lun(C.meno(P, R)) - C.lun(C.meno(P, R0)) + .02;
      return [{ nome: 'manigliaV', t: lungo(R, C.meno(P, R)) }, ...tiro(P, R), { nome: 'pulleyPanca', t: C.terna([0, 0, 0]) }, { nome: 'pulleyColonna', t: COL_PUL, davanti: true }, ...pesi(Object.assign({}, DAVANTI, { o: [0, 0, PUL.pila + A.PILA.z] }), PUL.alta, sale)];
    }
  };

  // ---------- PULLDOWN A BRACCIA TESE ----------
  const P_TESE = [0, 2.03, .94];
  MOTI.pulldownTese = {
    primi: ['dorsali'], aiuti: ['spallaP', 'tricipiti', 'schiena', 'petto'], tengono: ['addome', 'obliqui', 'avambracci'],
    tempi: [['Braccia tese davanti', 'basso', .4], ['Porta giù alle cosce', 'su', 1.3], ['Stringi i dorsali', 'alto', .8], ['Risali piano', 'giu', 2.1]],
    vista: { az: 112, el: 7 },
    posa(s) {
      const inc = tra(27, 15, s); return { bac: [0, .935, -.11], inc, col: [0, tra(1, 0, s), tra(-8, -2, s), tra(-10, -2, s)], gam: { cav: [.14, TERRA, -.05], fuori: 10 },
        bra: { om: giro3([-.16, .58, 1], [-.02, -.25, 1], [.02, -1, .10], s), av: giro3([-.24, .72, 1], [-.12, -.18, 1], [-.02, -1, .30], s), u: giro3([.1, 1, .25], [.05, 1, .75], [-.15, .55, 1], s), polo: [1, -.3, -.4] } };
    },
    cose(s, po) { return aiCavi(this, po, P_TESE, [0, 0, -1]); }
  };

  // ---------- FACE PULL ----------
  // le mani si separano mentre arrivano al viso, i gomiti restano alti
  const P_VISO = [0, 1.82, 1.0];
  MOTI.facePull = {
    primi: ['spallaP', 'schiena'], aiuti: ['trapezi', 'spallaL', 'bicipiti', 'brachiale', 'avambracci'], tengono: ['addome'],
    tempi: [['Braccia tese', 'basso', .4], ['Tira al viso', 'su', 1.1], ['Gomiti alti, stringi', 'alto', 1], ['Torna piano', 'giu', 1.8]],
    vista: { az: 138, el: 9 },
    posa(s) {
      const p = { bac: [0, .945, tra(-.05, -.07, s)], inc: tra(3, -4, s), col: [0, tra(1, -3, s), 0, 0], gam: { cav: [.12, TERRA, .10], fuori: 8 }, gamD: { cav: [-.14, TERRA, -.26], fuori: 16, alza: 12 },
        bra: { g: [tra(.075, 0.25, s), curva(s, [[0, 1.60], [1, 1.58]]), .3], u: giro3([-0.55, 1.42, 0.47], [-1.57, 1.34, 0.46], [-0.55, 0.51, 0.16], s), polo: giro3([1, -.2, 0], [0.87, 0.31, -0.77], [1.03, 0.72, 0.14], s), avanti: tra(10, -14, s), su: tra(0, 2, s) } };
      const S = C.posa(p).F[C.osso('b', 1)].o; p.bra.g[2] = curva(s, [[0, S[2] + .628], [1, S[2] + 0.24]]); return p;
    },
    cose(s, po) { return aiCavi(this, po, P_VISO, [0, 0, -1], 1.96); }
  };
  return MOTI;
}
