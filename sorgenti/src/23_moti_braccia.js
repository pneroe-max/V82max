// ============================================================
// MOTI DELLE BRACCIA E DELL'ADDOME
// ============================================================
function motiBraccia(K) {
  const { C, X, curva, tra, arco, giro3, ancora, punto, suPanca, polsoSano, inMano, manubri, aiCavi } = K, MOTI = {}, TERRA = C.CAV, PIEDI = { cav: [.125, TERRA, -.045], fuori: 9 };

  // ---------- CURL COL BILANCIERE EZ ----------
  // i gomiti stanno fermi ai fianchi: la barra gira attorno a loro
  const LEVA = Math.hypot(C.RADIO - C.PRESA[1], C.PRESA[0]), SPORGE = Math.atan2(-C.PRESA[0], C.RADIO - C.PRESA[1]) / C.RAD, MANI_EZ = .18, OBLIQUA = 24.9 * C.RAD;
  MOTI.curlEZ = {
    primi: ['bicipiti'], aiuti: ['brachiale', 'avambracci'], tengono: ['spallaA', 'trapezi'], chi: 'chi tiene ferme le spalle',
    tempi: [['Braccia distese', 'basso', .3], ['Piega i gomiti', 'su', 1.2], ['Stringi i bicipiti', 'alto', .6], ['Scendi piano', 'giu', 2.2]],
    vista: { az: 26, el: 9 },
    posa(s) {
      const p = { bac: [0, .967, -.02], inc: tra(5, 2, s), col: [0, 0, 0, -3], gam: PIEDI, bra: { g: [MANI_EZ, .8, .1], u: [1, 0, 0], polo: [.3, 0, -1], avanti: -4 } }, S = C.posa(p).F[C.osso('b', 1)].o;
      const f = tra(17, 138, s), a = (f + SPORGE) * C.RAD, E = C.piu(S, C.per(C.uni([.05, -1, tra(.03, .13, s)]), C.OMERO)), v = [0, -Math.cos(a), Math.sin(a)], su = [0, Math.sin(f * C.RAD), Math.cos(f * C.RAD)];
      p.bra.g = [MANI_EZ, E[1] + v[1] * LEVA, E[2] + v[2] * LEVA]; p.bra.polo = C.meno(E, S); p.bra.u = [Math.cos(OBLIQUA), su[1] * Math.sin(OBLIQUA), su[2] * Math.sin(OBLIQUA)]; p.su = su; return p;
    },
    cose(s, po, p) { const t = { o: [0, p.bra.g[1], p.bra.g[2]], x: X, y: p.su, z: C.cro(X, p.su) }; return [{ nome: 'astaEZ', t }, { nome: 'dischiEZ', t, lato: 1 }, { nome: 'dischiEZ', t, lato: -1 }]; }
  };

  // ---------- CURL A MARTELLO ----------
  // i pollici restano in su per tutta la corsa
  MOTI.martello = {
    primi: ['brachiale', 'bicipiti'], aiuti: ['avambracci'], tengono: ['spallaA', 'trapezi'], chi: 'chi tiene ferme le spalle',
    tempi: [['Braccia distese', 'basso', .3], ['Piega i gomiti', 'su', 1.2], ['Pausa', 'alto', .5], ['Scendi piano', 'giu', 2.1]],
    vista: { az: 36, el: 8 },
    posa(s) { const f = tra(6, 132, s) * C.RAD, av = [tra(.22, .02, s), -Math.cos(f), Math.sin(f)]; return { bac: [0, .967, curva(s, [[0, -.02], [.55, -.035], [1, -.03]])], inc: curva(s, [[0, 5], [.55, 0], [1, 1]]), col: [0, 0, 0, -3], gam: PIEDI, bra: { om: [.23, -1, tra(.03, .14, s)], av, u: [0, Math.sin(f), Math.cos(f)], polo: [.25, 0, -1], avanti: -4 } }; },
    cose(s, po) { return manubri(po); }
  };

  // ---------- CURL SU PANCA INCLINATA ----------
  // le braccia pendono dietro al busto e restano lì
  MOTI.curlInclinata = {
    primi: ['bicipiti'], aiuti: ['brachiale', 'avambracci'], tengono: ['spallaA'], chi: 'chi tiene ferme le spalle',
    forza: { su: 1, giu: .75, alto: .7, basso: .6 }, tempi: [['Braccia appese', 'basso', .6], ['Piega i gomiti', 'su', 1.2], ['Contrai', 'alto', .5], ['Scendi fino in fondo', 'giu', 2.3]],
    vista: { az: 28, el: 9 },
    posa(s) { const f = tra(4, 128, s) * C.RAD; return suPanca(55, { bac: [0, .54, .1], inc: -32, col: [-2, -2, 6, 6], gam: { cav: [.17, TERRA, .52], fuori: 10, polo: [.12, 1, .6] }, bra: { om: [.27, -1, tra(-.04, .05, s)], av: [curva(s, [[0, .20], [.5, .275], [1, .12]]), -Math.cos(f), Math.sin(f)], u: giro3([1, 0, .1], [.80, -.34, .50], [.96, 0, .28], s), polo: [.2, 0, -1], avanti: -8 } }, .01); },
    cose(s, po) { return manubri(po).concat({ nome: 'panca:55', t: C.terna([0, 0, 0]) }); }
  };

  // ---------- PUSH-DOWN CON LA CORDA ----------
  // gomiti fermi ai fianchi, in fondo la corda si apre ai lati delle cosce
  const P_ALTA = [0, 1.86, .50];
  MOTI.pushDown = {
    primi: ['tricipiti'], aiuti: ['avambracci'], tengono: ['addome', 'dorsali'],
    tempi: [['Gomiti piegati', 'basso', .3], ['Spingi giù e apri', 'su', 1.1], ['Stringi', 'alto', 1], ['Risali piano', 'giu', 1.9]],
    vista: { az: 140, el: 7 },
    posa(s) {
      const f = tra(112, 6, s) * C.RAD; return { bac: [0, .955, -.045], inc: 11, col: [0, 0, 2, -2], gam: { cav: [.12, TERRA, -.045], fuori: 9 }, bra: { om: [tra(.03, .06, s), -1, tra(.14, .06, s)], av: [curva(s, [[0, -.40], [.5, -.30], [1, -.05]]), -Math.cos(f), Math.sin(f)], u: giro3([-.05, 1, -.1], [-.1, .9, .5], [-.2, .62, .8], s), polo: [.3, 0, -1], avanti: -4 } };
    },
    cose(s, po) { return aiCavi(this, po, P_ALTA, [0, 0, -1], 2); }
  };

  // ---------- FRENCH PRESS AI CAVI, CORDA SOPRA LA TESTA ----------
  // di spalle alla colonna: gli omeri restano accanto alla testa
  const P_BASSA = [0, .16, -.66];
  MOTI.frenchCavi = {
    primi: ['tricipiti'], aiuti: ['avambracci', 'spallaA', 'spallaL'], tengono: ['addome', 'obliqui', 'dentato'],
    forza: { su: 1, giu: .75, alto: .8, basso: .6 }, tempi: [['Corda dietro la testa', 'basso', .4], ['Distendi le braccia', 'su', 1.2], ['Apri la corda', 'alto', .7], ['Scendi piano', 'giu', 2.1]],
    vista: { az: 54, el: 8 },
    posa(s) {
      const f = tra(118, 8, s) * C.RAD; return { bac: [0, .94, .02], inc: 9, col: [1, 1, 4, 2], gam: { cav: [.12, TERRA, .17], fuori: 6 }, gamD: { cav: [-.13, TERRA, -.22], fuori: 14, alza: 12 },
        bra: { om: [tra(-.06, 0, s), 1, tra(.24, .16, s)], av: [curva(s, [[0, -.26], [.7, -.14], [1, -.03]]), Math.cos(f), -Math.sin(f)], u: giro3([-.1, -1, .25], [-.05, -1, -.4], [-.12, -.62, -.8], s), polo: [.35, .3, 1] } };
    },
    cose(s, po) { return aiCavi(this, po, P_BASSA, [0, 0, 1], 1.3); }
  };

  // ---------- FRENCH PRESS IN PIEDI COL MANUBRIO ----------
  // un manubrio solo: i palmi reggono il disco di sopra
  MOTI.frenchManubrio = {
    primi: ['tricipiti'], aiuti: ['avambracci', 'spallaA', 'spallaL'], tengono: ['addome', 'obliqui', 'glutei'],
    forza: { su: 1, giu: .75, alto: .7, basso: .65 }, tempi: [['Dietro la testa', 'basso', .4], ['Distendi le braccia', 'su', 1.2], ['In alto', 'alto', .4], ['Scendi piano', 'giu', 2.2]],
    vista: { az: 48, el: 8 },
    posa(s) {
      const f = tra(116, 10, s) * C.RAD; return { bac: [0, .967, -.01], inc: 3, col: [-1, 0, 4, 2], gam: PIEDI,
        bra: { om: [-.10, 1, tra(.24, .10, s)], av: [tra(-.36, -.30, s), Math.cos(f), -Math.sin(f)], u: [-1, 0, 0], pal: [.25, tra(.25, 0, s), 1], polo: [.35, .3, 1], pugno: .2 } };
    },
    cose(s, po) { const a = inMano(po, 1), b = inMano(po, -1), M = C.fra(a.o, b.o, .5); return [{ nome: 'manubrio', t: { o: [0, M[1] - .0785 + .012, M[2]], x: [0, 1, 0], y: [0, 0, 1], z: [1, 0, 0] } }]; }
  };

  // ---------- CRUNCH INVERSO ----------
  // il torace resta a terra, è il bacino che si arrotola
  MOTI.crunchInverso = {
    primi: ['addome'], aiuti: ['obliqui'],
    tempi: [['Cosce dritte in su', 'basso', .4], ['Arrotola il bacino', 'su', 1.2], ['Stringi', 'alto', 1], ['Torna piano', 'giu', 1.9]],
    vista: { az: 122, el: 29 },
    posa(s) {
      const l = curva(s, [[0, 2], [1, 27]]), t = curva(s, [[0, 2], [1, 21]]);
      const p = { bac: [0, .12, 0], inc: -90 - l - t, col: [l, t, 6, 6], gam: { anca: [curva(s, [[0, 88], [1, 104]]), -4, 0], gin: curva(s, [[0, 88], [1, 104]]), pie: 12 }, bra: { g: [.36, .05, .07], u: [-1, 0, 0], polo: [1, .1, 0], pugno: 0 } };
      return ancora(p, 'T', [0, 1392, -88], [0, .012, -.46], [0, 1, 1]);
    },
    cose() { return [{ nome: 'tappeto', t: C.terna([0, 0, -.1]) }]; }
  };

  // ---------- CRUNCH AI CAVI IN GINOCCHIO ----------
  // il bacino non si muove: si arrotola il busto, le mani restano accanto alla testa
  const P_CRUNCH = [0, 1.6, .54], GINOCCHIO = [0, .068, .02], COSCIA = 17;
  MOTI.crunchCavi = {
    primi: ['addome'], aiuti: ['obliqui'], tengono: ['avambracci'], chi: 'chi tiene la corda',
    tempi: [['Busto lungo', 'basso', .4], ['Arrotola il busto', 'su', 1.4], ['Gomiti alle cosce', 'alto', .8], ['Torna piano', 'giu', 2.2]],
    vista: { az: 52, el: 5 },
    posa(s) {
      const inc = 30, c = COSCIA * C.RAD, p = { bac: [0, GINOCCHIO[1] + C.FEMORE * Math.cos(c), GINOCCHIO[2] - C.FEMORE * Math.sin(c)], inc, col: [curva(s, [[0, -5], [1, 27]]), curva(s, [[0, 2], [1, 30]]), tra(4, 20, s), tra(4, 16, s)], gam: { anca: [inc + COSCIA, 4, 0], gin: 90 + COSCIA - 1, pie: 64, dita: 8 }, bra: { g: [.152, 1.2, .3], u: [0, 1, 0], polo: arco([.45, -1, .55], [.5, -.5, -.6], s) } };
      const F = C.posa(p).F, q = punto(F, 'H', [0, 1735, tra(135, 92, s)]), su = F[C.osso('H', 1)].y; p.bra.g = [.152, q[1], q[2]]; p.bra.u = C.piu(C.uni(C.meno(P_CRUNCH, q)), C.per(su, .5)); return polsoSano(p);
    },
    cose(s, po) { return aiCavi(this, po, P_CRUNCH, [0, 0, -1], 1.74).concat({ nome: 'tappeto', t: C.terna([0, 0, -.34]) }); }
  };
  return MOTI;
}
const moti3 = faiMoti3(corpo3, attrezzi3), MOTI = moti3.MOTI;
