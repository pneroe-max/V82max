// ============================================================
// MOTI DELLE SPINTE — petto e spalle
// ============================================================
function motiSpinte(K) {
  const { C, curva, tra, arco, giro3, ancora, punto, suPanca, bilanciere, manubri, inMano, lungo, colonna, tiro, pesi } = K, MOTI = {}, TERRA = C.CAV, PANCA0 = { nome: 'panca:0', t: C.terna([0, 0, 0]) };

  // ---------- PANCA PIANA ----------
  // scapole e glutei sulla panca, piedi a terra: il bilanciere va dal petto a sopra le spalle
  const PETTO = [0, 1322, 0];
  MOTI.pancaPiana = {
    primi: ['petto'], aiuti: ['spallaA', 'tricipiti', 'dentato'],
    forza: { su: 1, giu: .7, alto: .4, basso: .9 }, tempi: [['Braccia tese', 'alto', .5], ['Scendi al petto', 'giu', 2], ['Pausa', 'basso', .5], ['Spingi', 'su', 1.2]],
    vista: { az: 146, el: 22 },
    posa(s) {
      const p = { bac: [0, .54, .02], inc: -80, col: [-9, -9, 14, 8], gam: { cav: [.29, TERRA, .30], fuori: 24, polo: [.45, 1, .4] }, bra: { g: [.37, 1, 0], u: [-1, 0, 0], polo: [1, -.55, .55], su: -4, avanti: -9 } };
      ancora(p, 'T', [0, 1395, -88], [0, .444, -.42], [0, 1, 1]); const F = C.posa(p).F, a = punto(F, 'T', PETTO), b = F[C.osso('b', 1)].o;
      p.bra.g = [.37, curva(s, [[0, a[1] + .174], [1, b[1] + .642]]), curva(s, [[0, a[2]], [.35, tra(a[2], b[2], .5)], [1, b[2] + .01]])]; return p;
    },
    cose(s, po, p) { return bilanciere([0, p.bra.g[1], p.bra.g[2]]).concat(PANCA0); }
  };

  // ---------- PANCA INCLINATA COI MANUBRI ----------
  MOTI.pancaInclinata = {
    primi: ['petto', 'spallaA'], aiuti: ['tricipiti', 'dentato', 'spallaL'],
    forza: { su: 1, giu: .7, alto: .6, basso: .85 }, tempi: [['In basso', 'basso', .3], ['Spingi in alto', 'su', 1.2], ['Contrai', 'alto', 1], ['Scendi piano', 'giu', 2.4]],
    vista: { az: 48, el: 12 },
    posa(s) {
      const inc = -60, T = v => K.colBusto(v, inc - 6); return suPanca(30, { bac: [0, .54, .1], inc, col: [-3, -3, 10, 6], gam: { cav: [.24, TERRA, .47], fuori: 18, polo: [.35, 1, .5] }, bra: { om: arco(T([.80, -.52, -.30]), [.03, 1, .04], s * .9), av: arco([.02, 1, 0], [-.05, 1, .02], s * .9), u: [-1, 0, 0], polo: arco(T([.6, -.6, -.5]), T([1, -.6, -.2]), s), su: -4, avanti: tra(-8, 0, s) } });
    },
    cose(s, po) { return manubri(po).concat({ nome: 'panca:30', t: C.terna([0, 0, 0]) }); }
  };

  // ---------- LENTO AVANTI IN PIEDI ----------
  // dalle clavicole a sopra la testa: il capo si fa da parte e poi rientra
  MOTI.lentoPiedi = {
    primi: ['spallaA', 'spallaL'], aiuti: ['tricipiti', 'dentato', 'trapezi'], tengono: ['addome', 'obliqui', 'lombari', 'glutei'],
    tempi: [['Sulle clavicole', 'basso', .4], ['Spingi sopra la testa', 'su', 1.3], ['Braccia tese', 'alto', .5], ['Scendi piano', 'giu', 2]],
    vista: { az: 30, el: 15 },
    posa(s) {
      const inc = curva(s, [[0, -5], [.3, -8], [.65, -2], [1, 2]]), testa = curva(s, [[0, -4], [.25, -9], [.6, 0], [1, 5]]), y = curva(s, [[0, 1.475], [1, 2.168]]), z = curva(s, [[0, .105], [.2, .133], [.45, .11], [1, .015]]);
      return { bac: [0, .966, curva(s, [[0, .005], [.3, .02], [1, -.01]])], inc, col: [-1, 0, testa, testa], gam: { cav: [.14, TERRA, -.035], fuori: 12 }, bra: { g: [.30, y, z], u: [-1, 0, 0], polo: [curva(s, [[0, .5], [1, 1]]), -1, curva(s, [[0, .9], [.6, .2], [1, 0]])], polso: curva(s, [[0, -22], [1, -8]]) } };
    },
    cose(s, po, p) { return bilanciere([0, p.bra.g[1], p.bra.g[2]]); }
  };

  // ---------- LENTO AVANTI SEDUTO COI MANUBRI ----------
  MOTI.lentoManubri = {
    primi: ['spallaA', 'spallaL'], aiuti: ['tricipiti', 'dentato', 'trapezi'],
    tempi: [['Gomiti a 90 gradi', 'basso', .3], ['Spingi in alto', 'su', 1.2], ['Contrai', 'alto', .6], ['Scendi piano', 'giu', 2.1]],
    vista: { az: 28, el: 15 },
    posa(s) {
      return suPanca(78, { bac: [0, .54, .12], inc: -10, col: [-2, -2, 2, 3], gam: { cav: [.21, TERRA, .55], fuori: 14, polo: [.25, 1, .6] }, bra: { om: arco([.90, -.36, .22], [.12, 1, .10], s), av: arco([.03, 1, .02], [-.16, 1, .02], s), u: [-1, 0, 0], polo: arco([.3, -1, .1], [1, -.2, .5], s) } });
    },
    cose(s, po) { return manubri(po).concat({ nome: 'panca:78', t: C.terna([0, 0, 0]) }); }
  };

  // ---------- CROCI AI CAVI BASSI ----------
  // le mani salgono dai fianchi a davanti al mento, i gomiti restano appena piegati
  const BASSI = [1, -1].map(l => [.88 * l, .16, -.14]);
  const maniglie = (po, P) => [1, -1].map((l, i) => { const h = inMano(po, l), t = lungo(h.o, C.senza(C.meno(P[i], h.o), h.x), h.x); return { t, R: C.piu(h.o, C.per(t.y, .148)) }; });
  MOTI.crociCavi = {
    primi: ['petto', 'spallaA'], aiuti: ['bicipiti', 'dentato'], tengono: ['addome', 'obliqui'],
    tempi: [['Braccia ai fianchi', 'basso', .3], ['Porta su e chiudi', 'su', 1.4], ['Stringi', 'alto', .8], ['Torna piano', 'giu', 2.1]],
    vista: { az: 28, el: 8 },
    posa(s) {
      const inc = tra(9, 5, s); return { bac: [0, .945, .02], inc, col: [0, 1, 0, -3], gam: { cav: [.11, TERRA, .17], fuori: 6 }, gamD: { cav: [-.13, TERRA, -.24], fuori: 14, alza: 14 }, bra: { om: arco([.62, -.80, -.16], [-.275, .06, 1], s), av: arco([.50, -.86, .10], [-.09, .32, 1], s), u: [.85, .52, .03], polo: arco([.3, -.1, -1], [1, -.5, 0], s) } };
    },
    cose(s, po) {
      const m = maniglie(po, BASSI), m0 = s ? maniglie(C.posa(this.posa(0)), BASSI) : m, l = q => C.lun(C.meno(BASSI[0], q[0].R)), sale = (l(m) - l(m0)) / 2 + .02; // due rinvii: la pila sale la metà
      return m.flatMap(({ t, R }, i) => { const c = colonna(BASSI[i], [i ? 1 : -1, 0, 0], 1.3); return [{ nome: 'maniglia', t }, ...tiro(BASSI[i], R, [0, 0, 1]), c, ...pesi(c.t, 1.3, sale)]; });
    }
  };

  // ---------- ALZATE LATERALI ----------
  MOTI.alzateLaterali = {
    primi: ['spallaL'], aiuti: ['spallaA', 'spallaP', 'trapezi'],
    tempi: [['Braccia lungo i fianchi', 'basso', .3], ['Alza di lato', 'su', 1.2], ['All\'altezza delle spalle', 'alto', .3], ['Scendi piano', 'giu', 2.2]],
    vista: { az: 35, el: 15 },
    posa(s) {
      const a = tra(14, 87, s), d = 16; return { bac: [0, .967, -.01], inc: 4, col: [0, 1, 1, -4], gam: { cav: [.13, TERRA, -.045], fuori: 10 }, bra: { om: C.ruota([Math.sin(a * C.RAD), -Math.cos(a * C.RAD), 0], [0, 1, 0], -d * C.RAD), av: C.ruota([Math.sin((a - 6 * s) * C.RAD), -Math.cos((a - 6 * s) * C.RAD), 0], [0, 1, 0], -(d + 14) * C.RAD), u: [0, tra(0, -.18, s), 1], polo: [.2, tra(0, .5, s), -1], su: -4 * s } };
    },
    cose(s, po) { return manubri(po); }
  };

  // ---------- ALZATE LATERALI SDRAIATO DI FIANCO ----------
  // la spalla destra appoggiata allo schienale, lavora il braccio sinistro. La panca è messa di traverso
  const DI_FIANCO = { o: [0, 0, 0], x: [0, 0, -1], y: [0, 1, 0], z: [1, 0, 0] };
  MOTI.alzateInclinata = {
    primi: ['spallaL'], aiuti: ['spallaA', 'spallaP', 'trapezi'], spento: [0, -1],
    tempi: [['Braccio davanti a te', 'basso', .3], ['Alza di lato', 'su', 1.3], ['In alto', 'alto', .3], ['Scendi piano', 'giu', 2.3]],
    vista: { az: 155, el: 18 },
    posa(s) {
      return { bac: [.068, .592, 0], lat: 34, inc: 2, lato: [1, 0, -10, -12], col: [2, 3, 2, 4], gam: { cav: [.44, TERRA, .24], fuori: 14, polo: [.35, .5, 1] }, gamD: { cav: [.20, TERRA, .37], fuori: -8, polo: [.25, .5, 1] },
        bra: { om: giro3([.30, -.24, .92], [1, .04, .60], [-.02, 1, .16], s), av: giro3([.30, -.24, .92], [1, .10, .70], [-.08, 1, .24], s), u: [0, 0, 1], polo: [.2, tra(0, .6, s), -1] },
        braD: { g: [-.10, .60, .175], u: [-.7, .7, 0], pal: [-.5, .1, 1], polo: [-.6, -.1, 1], su: 10, avanti: 18, pugno: .55 } };
    },
    cose(s, po) { return [{ nome: 'manubrio', t: inMano(po, 1) }, { nome: 'panca:45', t: DI_FIANCO }]; }
  };
  return MOTI;
}
