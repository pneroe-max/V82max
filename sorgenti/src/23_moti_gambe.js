// ============================================================
// MOTI DELLE GAMBE — squat, stacchi, affondi, polpacci, macchine
// ============================================================
function motiGambe(K) {
  const { C, curva, tra, ancora, punto, caviglia, piede, bilanciere, manubri } = K, MOTI = {}, TERRA = C.CAV;

  // ---------- STACCO ----------
  // braccia tese come corde: le anche stanno dove le mettono spalle e bilanciere
  MOTI.stacco = {
    primi: ['glutei', 'femorali', 'lombari'], aiuti: ['quadricipiti', 'adduttori', 'trapezi', 'dorsali', 'avambracci'], tengono: ['schiena', 'spallaP', 'addome', 'obliqui', 'medio'],
    tempi: [['Fermo a terra', 'basso', .7], ['Spingi e sali', 'su', 1.5], ['Tieni', 'alto', .5], ['Scendi', 'giu', 1.8]],
    vista: { az: 118, el: 9 },
    // corsa, busto in avanti, anche (altezza e profondità), bilanciere: calcolati fuori dall'app perché valgano insieme braccia tese, ferro contro le gambe ed equilibrio a mezzo piede
    T: [[0, 62.2, .699, -.3, .042], [.12, 59.2, .748, -.312, .057], [.24, 58.1, .806, -.305, .056], [.36, 56.4, .858, -.285, .047], [.47, 54.1, .898, -.254, .037], [.58, 48.6, .923, -.231, .035], [.69, 42.3, .942, -.202, .031], [.8, 32.9, .956, -.177, .037], [.9, 22.3, .968, -.142, .044], [1, 4.9, .974, -.097, .065]],
    c(s, k) { return curva(s, this.T.map(r => [r[0], r[k]])); }, y: s => tra(.225, .783, s),
    posa(s) {
      const g = 1 - s; return { bac: [0, this.c(s, 2), this.c(s, 3)], inc: this.c(s, 1), col: [0, 1, -14 * g, -12 * g], gam: { cav: [.125, C.CAV, -.06], fuori: 9 }, bra: { g: [.235, this.y(s), this.c(s, 4)], u: [-1, 0, 0], polo: [.6, 0, -1], su: -3 } };
    },
    cose(s) { return bilanciere([0, this.y(s), this.c(s, 4)]); }
  };

  // ---------- SQUAT ----------
  // il bilanciere sta sui trapezi e scende dritto sopra il mezzo piede
  const DIETRO = [0, 1499, -82];
  MOTI.squat = {
    primi: ['quadricipiti', 'glutei'], aiuti: ['adduttori', 'femorali', 'lombari'], tengono: ['obliqui', 'addome', 'dentato', 'dorsali', 'trapezi', 'schiena', 'medio', 'tensore', 'sartorio', 'polpacci', 'soleo'],
    forza: { su: 1, giu: .7, alto: .35, basso: .85 }, tempi: [['In piedi', 'alto', .5], ['Scendi', 'giu', 2], ['Fermo', 'basso', .25], ['Spingi e sali', 'su', 1.4]],
    vista: { az: 62, el: 8 },
    posa(s) {
      const g = 1 - s, inc = curva(g, [[0, 10], [.35, 23], [.7, 34], [1, 37]]), y = curva(g, [[0, .966], [1, .458]]);
      const p = { bac: [0, y, -.1], inc, col: [curva(g, [[0, -1], [.75, 0], [1, 3]]), 1, -6 * g, -10 * g], gam: { cav: [.17, TERRA, -.05], fuori: 22, gin: 3 }, bra: { g: [.40, 1.5, 0], u: [-1, 0, 0], polo: [.05, -1, -.5] } };
      ancora(p, 'T', DIETRO, [0, 0, .03], [0, 0, 1]); const b = punto(C.posa(p).F, 'T', DIETRO); p.bra.g = [.40, b[1], b[2]]; return p;
    },
    cose(s, po) { return bilanciere(punto(po.F, 'T', DIETRO)); }
  };

  // ---------- FRONT SQUAT ----------
  // il bilanciere sta sui deltoidi e sale dritto sopra il mezzo piede
  const FRONTE = [0, 1517, 102], BUSTO = ['obliqui', 'dentato', 'lombari', 'dorsali', 'trapezi', 'schiena', 'spallaA', 'spallaL', 'spallaP', 'medio', 'tensore', 'sartorio'];
  MOTI.frontSquat = {
    primi: ['quadricipiti'], aiuti: ['glutei', 'adduttori', 'femorali', 'addome'], tengono: BUSTO,
    forza: { su: 1, giu: .7, alto: .35, basso: .85 }, tempi: [['In piedi', 'alto', .5], ['Scendi', 'giu', 2], ['Fermo', 'basso', .25], ['Spingi e sali', 'su', 1.3]],
    vista: { az: 42, el: 9 },
    posa(s) {
      const g = 1 - s, inc = curva(g, [[0, 1], [.5, 13], [1, 18]]), y = curva(g, [[0, .966], [1, .452]]);
      const p = { bac: [0, y, -.1], inc, col: [curva(g, [[0, -1], [.75, 0], [1, 5]]), 1, -2 - 5 * g, -2 - 7 * g], gam: { cav: [.165, C.CAV, -.055], fuori: 20, gin: 4 }, bra: { g: [.31, 1.4, 0], u: [-1, 0, 0], polo: [-.05, .1 - .26 * g, 1], su: -14, avanti: 8, polso: -55 } };
      const B = [0, 0, .028]; ancora(p, 'T', FRONTE, B, [0, 0, 1]); const f = C.posa(p).F, b = punto(f, 'T', FRONTE); p.bra.g = [.31, b[1], b[2]]; return p;
    },
    cose(s, po) { return bilanciere(punto(po.F, 'T', FRONTE)); }
  };

  // ---------- STACCO RUMENO ----------
  // le anche vanno indietro, le tibie restano dritte, il bilanciere striscia sulle cosce
  MOTI.staccoRumeno = {
    primi: ['femorali', 'glutei'], aiuti: ['lombari', 'adduttori'], tengono: ['schiena', 'dorsali', 'trapezi', 'spallaP', 'avambracci', 'addome', 'obliqui', 'medio'],
    forza: { su: 1, giu: .8, alto: .3, basso: 1 }, tempi: [['In piedi', 'alto', .5], ['Anche indietro', 'giu', 2.2], ['Senti tirare', 'basso', .3], ['Risali con le anche', 'su', 1.4]],
    vista: { az: 98, el: 7 },
    T: [[0, 72.2, .938, -.227, .003], [.15, 64.8, .941, -.221, .005], [.3, 57.7, .946, -.209, .011], [.45, 49.7, .951, -.197, .018], [.6, 41.4, .959, -.176, .023], [.75, 30.8, .965, -.155, .038], [.88, 19.7, .971, -.124, .051], [1, 5, .974, -.085, .073]],
    c(s, k) { return curva(s, this.T.map(r => [r[0], r[k]])); }, y: s => tra(.42, .783, s),
    posa(s) { const g = 1 - s; return { bac: [0, this.c(s, 2), this.c(s, 3)], inc: this.c(s, 1), col: [0, 1, -12 * g, -10 * g], gam: { cav: [.115, TERRA, -.06], fuori: 7 }, bra: { g: [.235, this.y(s), this.c(s, 4)], u: [-1, 0, 0], polo: [.6, 0, -1], su: -3 } }; },
    cose(s) { return bilanciere([0, this.y(s), this.c(s, 4)]); }
  };

  // ---------- AFFONDO BULGARO ----------
  // lavora la gamba davanti; il collo del piede dietro sta sulla panca
  const PANCA_DIETRO = -.60;
  MOTI.affondoBulgaro = {
    primi: ['quadricipiti', 'glutei'], aiuti: ['adduttori', 'femorali', 'medio'], tengono: ['obliqui', 'addome', 'lombari', 'trapezi', 'avambracci', 'soleo'], spento: [-1, 0],
    forza: { su: 1, giu: .75, alto: .4, basso: .9 }, tempi: [['In alto', 'alto', .4], ['Scendi dritto', 'giu', 2], ['Fermo', 'basso', .25], ['Spingi col tallone', 'su', 1.2]],
    vista: { az: 58, el: 8 },
    posa(s) {
      const g = 1 - s, inc = curva(g, [[0, 7], [1, 15]]), y = curva(g, [[0, .935], [1, .52]]), z = curva(g, [[0, -.02], [1, -.115]]);
      const p = { bac: [0, y, z], inc, col: [-2, 0, -2, -4], gam: { cav: [.10, TERRA, .19], fuori: 5 }, gamD: piede([-.105, .475, PANCA_DIETRO], { alza: 172, fuori: 0, polo: [-.1, -.5, 1] }, -1), bra: { om: K.braccio(inc * .2, 13), av: K.braccio(inc * .2 + 6, 11), u: [0, 0, 1], polo: [.3, 0, -1] } };
      return p;
    },
    cose(s, po) { return manubri(po).concat({ nome: 'pancaLunga', t: C.terna([0, 0, PANCA_DIETRO]) }); }
  };

  // ---------- HIP THRUST ----------
  // le scapole girano sul bordo della panca, i piedi non si muovono
  const BORDO = [0, .425, -.44], ANCA = s => [0, curva(s, [[0, 1083], [.25, 1046], [.5, 1018], [1, 971]]), curva(s, [[0, 197], [.25, 178], [.5, 172], [1, 165]])]; // il cuscinetto resta nella piega fra pancia e cosce
  MOTI.hipThrust = {
    primi: ['glutei'], aiuti: ['medio', 'femorali', 'quadricipiti', 'adduttori'],
    tempi: [['In basso', 'basso', .35], ['Spingi in alto', 'su', 1.1], ['Stringi', 'alto', 1], ['Scendi', 'giu', 1.9]],
    vista: { az: 63, el: 7 },
    posa(s) {
      const inc = curva(s, [[0, -52], [.5, -71], [1, -91]]);
      const p = { bac: [0, .4, 0], inc, col: [curva(s, [[0, 6], [1, 0]]), 1, curva(s, [[0, 16], [1, 26]]), curva(s, [[0, 14], [1, 22]])], gam: { cav: [.16, C.CAV, .355], fuori: 14, polo: [.16, 1, .25] }, bra: { g: [.34, .4, 0], u: [-1, 0, 0], polo: [1, -.5, -.3] } };
      ancora(p, 'T', [0, 1335, -87], BORDO, [0, 1, 1]); const b = punto(C.posa(p).F, 'B', ANCA(s)); p.bra.g = [.36, b[1], b[2]]; return p;
    },
    cose(s, po) { return bilanciere(punto(po.F, 'B', ANCA(s)), ['cuscinetto']).concat({ nome: 'pancaLunga', t: C.terna([0, 0, BORDO[2]]) }); }
  };

  // ---------- CALF IN PIEDI ----------
  const RIALZO = .1;
  MOTI.calfBilanciere = {
    primi: ['polpacci'], aiuti: ['soleo'],
    forza: { su: 1, giu: .7, alto: 1, basso: .6 }, tempi: [['Allungati', 'basso', .8], ['Sali sulle punte', 'su', .9], ['Tieni', 'alto', .5], ['Scendi piano', 'giu', 2]],
    vista: { az: 140, el: 6 },
    posa(s) {
      const g = { cav: [.115, C.CAV + RIALZO, -.165], fuori: 6, alza: curva(s, [[0, -15], [1, 40]]) }, A = caviglia(g), z = curva(s, [[0, -.02], [1, -.005]]), L = .899;
      const p = { bac: [0, A[1] + Math.sqrt(L * L - (A[2] - z) * (A[2] - z)), z], inc: curva(s, [[0, 3], [1, 1]]), col: [0, 0, 4, -4], gam: g, bra: { g: [.42, 1.5, -.1], u: [-1, 0, 0], polo: [.05, -1, -.5] } };
      const b = punto(C.posa(p).F, 'T', DIETRO); p.bra.g = [.43, b[1], b[2]]; return p;
    },
    cose(s, po) { return bilanciere(punto(po.F, 'T', DIETRO)).concat({ nome: 'rialzo', t: C.terna([0, 0, 0]) }); }
  };
  // gli stessi piedi, ma coi manubri in mano
  MOTI.calfManubri = Object.assign({}, MOTI.calfBilanciere, {
    tengono: ['avambracci', 'trapezi'], chi: 'chi tiene i manubri', vista: { az: 128, el: 6 },
    tempi: [['Allungati', 'basso', 1], ['Sali sulle punte', 'su', .9], ['Tieni', 'alto', 1], ['Scendi piano', 'giu', 2]],
    posa(s) { const p = MOTI.calfBilanciere.posa(s); p.bra = { om: K.braccio(-8, 13), av: K.braccio(-1, 10), u: [0, 0, 1], polo: [.3, 0, -1] }; return p; },
    cose(s, po) { return manubri(po).concat({ nome: 'rialzo', t: C.terna([0, 0, 0]) }); }
  });

  // ---------- LEG CURL SEDUTO ----------
  const SEDILE = .52, INCL = -14;
  MOTI.legCurlSeduto = {
    primi: ['femorali'], aiuti: ['polpacci'],
    forza: { su: .65, giu: 1, alto: .35, basso: .95 }, tempi: [['Gambe avanti', 'alto', .3], ['Piega e tira giù', 'giu', 1.2], ['Stringi', 'basso', 1], ['Torna piano', 'su', 2]],
    vista: { az: 98, el: 4 },
    posa(s) {
      const gin = tra(108, 12, s);
      const p = { bac: [0, SEDILE + .1, -.24], inc: INCL, col: [2, 4, 4, 2], gam: { anca: [90 + INCL + 2, 3, 0], gin, pie: -12 }, bra: { g: [.17, SEDILE + .3, .2], u: [-.96, .15, .2], polo: [1, -.7, -.3] } };
      return p;
    },
    cose(s, po) {
      const G = po.F[C.osso('g', 1)], t = { o: [0, G.o[1], G.o[2]], x: [1, 0, 0], y: G.y, z: G.z };
      return [{ nome: 'macchinaCurl', t: C.terna([0, 0, 0]) }, { nome: 'levaCurl', t }];
    }
  };
  return MOTI;
}
