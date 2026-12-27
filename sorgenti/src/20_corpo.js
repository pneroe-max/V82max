// ============================================================
// CORPO — lo scheletro delle figure in movimento: ossa, articolazioni e
// pose. Qui niente disegno. Tabelle in millimetri, conti in metri.
// Figura in piedi: x a sinistra di chi si allena, y in alto, z davanti.
// Le misure sono quelle del corpo in 19_modello.js.
// ============================================================
function faiCorpo3() {
  const RAD = Math.PI / 180;
  // ---------- vettori e terne (origine e tre assi) ----------
  const piu = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], per = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const sca = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lun = a => Math.hypot(a[0], a[1], a[2]), uni = a => per(a, 1 / (lun(a) || 1)), fra = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const terna = o => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
  const verso = (f, v) => [f.x[0] * v[0] + f.y[0] * v[1] + f.z[0] * v[2], f.x[1] * v[0] + f.y[1] * v[1] + f.z[1] * v[2], f.x[2] * v[0] + f.y[2] * v[1] + f.z[2] * v[2]];
  const va = (f, p) => piu(f.o, verso(f, p)), torna = (f, p) => { const d = meno(p, f.o); return [sca(d, f.x), sca(d, f.y), sca(d, f.z)]; };
  const ruota = (v, u, a) => { const c = Math.cos(a), s = Math.sin(a), d = sca(u, v) * (1 - c), w = cro(u, v); return [v[0] * c + w[0] * s + u[0] * d, v[1] * c + w[1] * s + u[1] * d, v[2] * c + w[2] * s + u[2] * d]; };
  const gira = (f, u, gradi, o) => { const a = gradi * RAD; return { o: o || f.o, x: ruota(f.x, u, a), y: ruota(f.y, u, a), z: ruota(f.z, u, a) }; };
  const senza = (v, u) => meno(v, per(u, sca(v, u)));      // la parte di v perpendicolare a u

  // ---------- ossa ----------
  // B bacino, L lombare, T torace, C collo, H testa; poi, per lato: s spalla, b braccio, a avambraccio, m mano, c coscia, g gamba, p piede, d dita del piede, f ed e le dita della mano
  const NOMI = 'BLTCH' + 'sbamcgpdfe', LATO3 = 10, NOSSA = 25;
  const osso = (n, lato) => { const i = NOMI.indexOf(n); return i < 5 ? i : i + (lato < 0 ? LATO3 : 0); };
  const OMERO = .299, RADIO = .269, FEMORE = .4452, TIBIA = .4552, CAV = .0746, PRESA = [-.03, -.09, 0], SUOLA = -CAV;
  const mm = 1000, X9 = 112.7, Y9 = 969.3, Y6 = 1444.7;
  const J0 = { B: [0, Y9, -3.3], L: [0, 1063.8, -25.5], T: [0, 1191.3, -24.7], C: [0, 1540, 2], H: [0, 1658, 44], s: [22.3, 1474.7, 27.6], b: [195.6, Y6, 22.2], a: [195.6, Y6 - OMERO * mm, 22.2], m: [195.6, Y6 - (OMERO + RADIO) * mm, 22.2], c: [X9, Y9, -3.3], g: [X9, Y9 - FEMORE * mm, -3.3], p: [X9, Y9 - (FEMORE + TIBIA) * mm, -3.3], d: [X9 - 4, Y9 - (FEMORE + TIBIA) * mm - 43.6, 145.2] };
  // dov'erano le articolazioni nella maglia di partenza: braccia aperte e un po' piegate, gambe un po' larghe
  const G0 = { S: [195.6, Y6, 22.2], E: [394.8, 1222, 19.8], W: [530.8, 1091.7, 212.3], A: [X9, Y9, -3.3], K: [153.3, 527, 31.7], P: [202.6, 74.6, 19.5], D: [198.5, 31, 168], M2: [560.5, 1055, 311.6], M3: [578.1, 1043.5, 293.9], M5: [586.4, 1024.2, 256.7] };
  const DITA0 = [[[534.2, 1087.2, 258.8], [510.8, 1078.5, 280.1], [497.4, 1066.3, 313.2], [492.4, 1048.1, 335.2]], [[560.5, 1055, 311.6], [563.6, 1039.8, 333.4], [562.9, 1023.3, 351.2], [559.1, 1003.4, 369.8]], [[578.1, 1043.5, 293.9], [584.9, 1016.5, 316.1], [587.3, 995.1, 334.3], [586.7, 972.3, 350.3]], [[585.7, 1035, 276.3], [594.3, 1009.2, 291.7], [599, 988.3, 305.7], [601, 963.6, 317.9]], [[586.4, 1024.2, 256.7], [592.4, 1005, 265], [594.5, 990.3, 271.6], [596.7, 971.4, 279.3]]];
  // pollice: asse su cui si piega. Pugno attorno a un'asta e mano aperta: gradi per dito e falange [chiude, stringe di lato, torce]
  const POLL = [.83, .32, .45];
  const PUGNO = [[[-20, 22, 3], [-40], [17]], [[39, 1], [50], [60]], [[52, -2], [58], [68]], [[45, -2], [50], [62]], [[15, 1], [40], [46]]], APERTA = [[0, 0, 0], [6, 8, 6], [8, 10, 6], [10, 12, 8], [12, 14, 8]];
  const J = []; for (let i = 0; i < NOSSA; i++) { const n = NOMI[i < 15 ? i : i - LATO3], l = i < 15 ? 1 : -1, q = J0[n] || J0.m; J.push([q[0] * l / 1000, q[1] / 1000, q[2] / 1000]); }

  // ---------- pose ----------
  // due ossa da S a W (lunghe l1 e l2), col gomito o il ginocchio che guarda verso «polo»
  function piega(S, W, l1, l2, polo) {
    const D = meno(W, S), d0 = lun(D), d = Math.min(l1 + l2 - 1e-5, Math.max(Math.abs(l1 - l2) + 1e-3, d0)), u = per(D, 1 / (d0 || 1));
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), v = uni(senza(polo, u));
    return { E: piu(S, piu(per(u, a), per(v, h))), W: piu(S, per(u, d)), v, manca: d0 - d };
  }
  // terna di un osso che va da P (sopra) a D (sotto) e guarda davanti verso «avanti»
  const terna2 = (P, D, avanti) => { const y = uni(meno(P, D)), z = uni(senza(avanti, y)); return { o: P, x: cro(y, z), y, z }; };

  /* Una posa, in metri e gradi:
     bac [x,y,z] centro delle anche · inc busto in avanti (+) o indietro, gir, lat (verso destra) · col [lombare, torace, collo, testa] flessioni · lato le stesse di fianco · tor torsione
     gam: gamba sinistra, gamD: destra (se manca è lo specchio)
        { cav:[x,y,z] caviglia, fuori, alza, polo } piede appoggiato, oppure { anca:[fless, apre, ruota], gin, pie } a catena
     bra: braccio sinistro, braD: destro
        { g:[x,y,z] centro della presa, u:[..] verso del pollice, polo:[..] dove guarda il gomito, polso, su, avanti }
        oppure { om:[..] verso dell'omero, av:[..] verso dell'avambraccio, u, polo } a catena; pal: verso dal palmo al polso, se non segue l'avambraccio
        molle: true = il pollice si mette dov'è comodo, vicino a u (per le mani che si appoggiano e basta)
        busto: true = i versi sono rispetto al torace, non al mondo */
  function posa(p) {
    const F = new Array(NOSSA), col = p.col || [0, 0, 0, 0], X = [1, 0, 0]; let manca = 0; const ang = [{}, {}];
    let b = terna(p.bac); if (p.lat) b = gira(b, [0, 0, 1], p.lat); b = gira(b, X, p.inc || 0); if (p.gir) b = gira(b, [0, 1, 0], p.gir);
    F[0] = b; const la = p.lato || [0, 0, 0, 0], figlio = (q, i, k, fl) => { const f = gira({ o: va(F[k], meno(J[i], J[k])), x: F[k].x, y: F[k].y, z: F[k].z }, F[k].x, fl); return la[i - 1] ? gira(f, f.z, la[i - 1]) : f; };
    F[1] = figlio(p, 1, 0, col[0]); if (p.tor) F[1] = gira(F[1], F[1].y, p.tor / 2); F[2] = figlio(p, 2, 1, col[1]); if (p.tor) F[2] = gira(F[2], F[2].y, p.tor / 2);
    F[3] = figlio(p, 3, 2, col[2]); F[4] = figlio(p, 4, 3, col[3]);
    const specchio = v => v && [-v[0], v[1], v[2]];
    [1, -1].forEach((l, q) => {
      const o = q * LATO3;
      // ---- gamba ----
      let g = q && p.gamD !== undefined ? p.gamD : p.gam; const suo = q && p.gamD !== undefined;
      const H = va(b, meno(J[9 + o], J[0]));
      if (g.cav) {
        const cav = q && !suo ? specchio(g.cav) : g.cav, fu = (g.fuori || 0) * l, pia = gira(gira(terna([0, 0, 0]), X, 0), [0, 1, 0], fu);
        // il piede ruota sull'avampiede: la caviglia data è quella a piede piatto
        const palla = piu(cav, verso(pia, meno(J[12 + o], J[11 + o]))), pf = gira(pia, pia.x, g.alza || 0), A = meno(palla, verso(pf, meno(J[12 + o], J[11 + o])));
        const polo = g.polo ? (q && !suo ? specchio(g.polo) : g.polo) : ruota([0, 0, 1], [0, 1, 0], (fu + (g.gin || 0) * l) * RAD);
        const r = piega(H, A, FEMORE, TIBIA, polo); manca = Math.max(manca, Math.abs(r.manca));
        F[9 + o] = terna2(H, r.E, polo); F[9 + o].z = uni(senza(r.v, F[9 + o].y)); F[9 + o].x = cro(F[9 + o].y, F[9 + o].z);
        const y = uni(meno(r.E, r.W)), x = F[9 + o].x; F[10 + o] = { o: r.E, x, y, z: cro(x, y) };
        F[11 + o] = { o: A, x: pf.x, y: pf.y, z: pf.z }; F[12 + o] = gira({ o: palla, x: pia.x, y: pia.y, z: pia.z }, pia.x, g.dita || 0);
      } else {
        const an = g.anca || [0, 0, 0];
        let c = gira({ o: H, x: b.x, y: b.y, z: b.z }, b.z, (an[1] || 0) * l); c = gira(c, b.x, -an[0]); if (an[2]) c = gira(c, c.y, an[2] * l); F[9 + o] = c;
        const s = gira({ o: va(c, [0, -FEMORE, 0]), x: c.x, y: c.y, z: c.z }, c.x, g.gin || 0); F[10 + o] = s;
        F[11 + o] = gira({ o: va(s, [0, -TIBIA, 0]), x: s.x, y: s.y, z: s.z }, s.x, g.pie || 0);
        F[12 + o] = gira({ o: va(F[11 + o], meno(J[12 + o], J[11 + o])), x: F[11 + o].x, y: F[11 + o].y, z: F[11 + o].z }, F[11 + o].x, g.dita || 0);
      }
      ang[q].gin = Math.acos(Math.min(1, Math.max(-1, sca(F[9 + o].y, F[10 + o].y)))) / RAD;
      ang[q].anca = Math.atan2(-sca(F[9 + o].y, b.z), sca(F[9 + o].y, b.y)) / RAD;
      ang[q].cav = Math.asin(Math.min(1, Math.max(-1, -sca(F[11 + o].z, F[10 + o].y)))) / RAD;       // punta giù (+), punta su (-)
      // ---- braccio ----
      const w = q && p.braD !== undefined ? p.braD : p.bra, suoB = q && p.braD !== undefined, T = F[2], sp = v => { const r = q && !suoB ? specchio(v) : v; return w.busto && r ? verso(T, r) : r; }, dove = v => q && !suoB ? specchio(v) : v;
      const Lp = [PRESA[0] * l, PRESA[1], PRESA[2]], cat = !!w.om, om = cat && uni(sp(w.om)), ave = cat && uni(sp(w.av)), G = !cat && dove(w.g), polo = !cat && sp(w.polo); let U = uni(sp(w.u));
      if (cat && !w.pal) U = uni(senza(U, ave));
      let su = w.su || 0, av = w.avanti || 0, r, S, m, y = null;
      for (let giro = 0; giro < 6; giro++) {
        let s = { o: va(T, meno(J[5 + o], J[2])), x: T.x, y: T.y, z: T.z }; s = gira(s, T.z, su * l); s = gira(s, T.y, -av * l); F[5 + o] = s; S = va(s, meno(J[6 + o], J[5 + o]));
        if (cat) {
          // a catena: gomito e polso stanno dove li portano omero e avambraccio
          const E = piu(S, per(om, OMERO)), W = piu(E, per(ave, RADIO)), pi = meno(per(w.polo ? sp(w.polo) : per(T.z, -1), .04), ave); y = w.pal ? uni(senza(sp(w.pal), U)) : per(ave, -1); if (w.polso) y = ruota(y, U, w.polso * l * RAD);
          m = { o: W, x: cro(y, U), y, z: U }; r = { E, W, v: uni(senza(pi, om)), manca: 0 };
        } else {
        if (!y) y = uni(senza(w.pal ? sp(w.pal) : meno(S, G), U));
        m = { o: null, x: cro(y, U), y, z: U }; m.o = meno(G, verso(m, Lp));
        r = piega(S, m.o, OMERO, RADIO, polo);
        if (w.molle) U = uni(senza(uni(sp(w.u)), uni(meno(r.E, r.W))));
        if (!w.pal) { y = uni(senza(meno(r.E, m.o), U)); if (w.polso) y = ruota(y, U, w.polso * l * RAD); }
        }
        // la spalla segue il braccio: sale quando va sopra la testa, avanza quando va avanti
        const d = uni(meno(r.E, S)), alto = Math.acos(Math.min(1, Math.max(-1, -sca(d, T.y)))) / RAD, dav = Math.asin(Math.min(1, Math.max(-1, sca(d, T.z)))) / RAD;
        su = (w.su || 0) + Math.max(0, alto - 40) * .24; av = (w.avanti || 0) + dav * .14;
      }
      manca = Math.max(manca, Math.abs(r.manca));
      F[6 + o] = { o: S, y: uni(meno(S, r.E)) }; F[6 + o].z = uni(senza(per(r.v, -1), F[6 + o].y)); F[6 + o].x = cro(F[6 + o].y, F[6 + o].z);
      { const ya = uni(meno(r.E, r.W)), x = uni(senza(F[6 + o].x, ya)); F[7 + o] = { o: r.E, x, y: ya, z: cro(x, ya) }; }
      F[8 + o] = m; m.o = r.W;
      F[13 + o] = F[14 + o] = m; ang[q].pugno = w.pugno == null ? 1 : w.pugno;
      ang[q].gom = Math.acos(Math.min(1, Math.max(-1, sca(F[6 + o].y, F[7 + o].y)))) / RAD;
    });
    return { F, ang, manca };
  }
  // ---------- leve: le ossa che muovono la pelle ----------
  // Sono di più di quelle della posa: braccio, avambraccio, coscia e gamba hanno due metà, così la torsione si spalma lungo l'arto; poi le tre falangi di ogni dito.
  // tronco B L T C H; per lato: s b1 b2 a1 a2 m c1 c2 g1 g2 p d e le dita (pollice, indice, medio, anulare, mignolo)
  const KL = 27, NLEVE = 5 + 2 * KL;
  const rel = (f, r) => ({ o: torna(f, r.o), x: tornaV(f, r.x), y: tornaV(f, r.y), z: tornaV(f, r.z) }), tornaV = (f, v) => [sca(v, f.x), sca(v, f.y), sca(v, f.z)], dopo = (f, r) => ({ o: va(f, r.o), x: verso(f, r.x), y: verso(f, r.y), z: verso(f, r.z) });
  const ang2 = (a, b, u) => Math.atan2(sca(cro(a, b), u), sca(a, b));
  // porta la terna a sul verso di b col giro più corto, poi aggiunge una quota della torsione che manca
  function torci(a, b, quota) {
    const c = cro(a.y, b.y), s = lun(c), t = Math.atan2(s, sca(a.y, b.y)), u = s > 1e-6 ? per(c, 1 / s) : a.x, x = ruota(a.x, u, t), k = ang2(senza(x, b.y), b.x, b.y) * quota, x2 = uni(senza(ruota(x, b.y, k), b.y));
    return { o: b.o, x: x2, y: b.y, z: cro(x2, b.y) };
  }
  const specF = f => ({ o: [-f.o[0], f.o[1], f.o[2]], x: [f.x[0], -f.x[1], -f.x[2]], y: [-f.y[0], f.y[1], f.y[2]], z: [-f.z[0], f.z[1], f.z[2]] });
  // la maglia com'è: una terna per leva
  const RIPOSO = (() => {
    const R = new Array(NLEVE), q = v => per(v, .001), T1 = o => terna(q(o)); ['B', 'L', 'T', 'C', 'H'].forEach((n, i) => { R[i] = T1(J0[n]); });
    const S = q(G0.S), E = q(G0.E), W = q(G0.W), D = uni(meno(W, S)), z = uni(per(senza(meno(E, S), D), -1)), asse = (o, su, giu, dav) => { const y = uni(meno(su, giu)), zz = uni(senza(dav, y)); return { o, x: cro(y, zz), y, z: zz }; };
    const b = asse(S, S, E, z), ya = uni(meno(E, W)), a = { o: E, x: b.x, y: ya, z: cro(b.x, ya) }, m0 = asse(W, W, q(G0.M3), meno(q(G0.M2), q(G0.M5))), m = gira(m0, m0.x, 9); // le nocche quasi parallele all'asta
    const A = q(G0.A), K = q(G0.K), P = q(G0.P), dav = [-.05, 0, 1], c = asse(A, A, K, dav), g = asse(K, K, P, dav);
    const L = [T1(J0.s), b, b, a, a, m, c, c, g, g, terna(P), terna(q(G0.D))];
    DITA0.forEach((d, i) => { for (let k = 0; k < 3; k++) L.push(asse(q(d[k]), q(d[k]), q(d[k + 1]), i ? m.z : POLL)); });
    L.forEach((f, i) => { R[5 + i] = f; R[5 + KL + i] = specF(f); }); return R;
  })();
  const DITA = [1, -1].map(l => { const o = 5 + (l > 0 ? 0 : KL), m = RIPOSO[o + 5]; return [0, 1, 2, 3, 4].map(i => [0, 1, 2].map(k => rel(k ? RIPOSO[o + 12 + i * 3 + k - 1] : m, RIPOSO[o + 12 + i * 3 + k]))); });
  // le terne delle leve in una posa
  function leve(po) {
    const F = po.F, R = RIPOSO, O = new Array(NLEVE); for (let i = 0; i < 5; i++) O[i] = F[i];
    [1, -1].forEach((l, q) => {
      const o = q * LATO3, w = 5 + q * KL, s = F[5 + o], b = F[6 + o], a = F[7 + o], m = F[8 + o], c = F[9 + o], g = F[10 + o], p = F[11 + o];
      O[w] = s; O[w + 1] = torci(dopo(s, rel(R[w], R[w + 1])), b, .45); O[w + 2] = b; O[w + 3] = a;
      const m0 = dopo(a, rel(R[w + 3], R[w + 5])), t = torsione(m0, m, a.y); O[w + 4] = gira(a, a.y, t * .55 / RAD); O[w + 5] = m;
      O[w + 6] = torci(dopo(F[0], rel(R[0], R[w + 6])), c, .4); O[w + 7] = c; O[w + 8] = g; O[w + 9] = gira(g, g.y, torsione(dopo(g, rel(R[w + 8], R[w + 10])), p, g.y) * .4 / RAD); O[w + 10] = p; O[w + 11] = F[12 + o];
      const k = po.ang[q].pugno == null ? 1 : po.ang[q].pugno;
      for (let i = 0; i < 5; i++) { let f = m; for (let j = 0; j < 3; j++) { f = dopo(f, DITA[q][i][j]); const h = PUGNO[i][j]; if (h[1]) f = gira(f, i ? m.x : f.x, h[1] * k); if (h[2]) f = gira(f, f.y, h[2] * k * l); f = gira(f, f.z, -(h[0] * k + APERTA[i][j] * (1 - k)) * l); O[w + 12 + i * 3 + j] = f; } }
    });
    return O;
  }
  // di quanto gira b rispetto ad a attorno a u (radianti)
  function torsione(a, b, u) { const w = Math.sqrt(Math.max(1e-6, 1 + sca(a.x, b.x) + sca(a.y, b.y) + sca(a.z, b.z))) / 2; return 2 * Math.atan2(sca(piu(piu(cro(a.x, b.x), cro(a.y, b.y)), cro(a.z, b.z)), u) / (4 * w), w); }
  return { LATO3, RAD, piu, meno, per, sca, cro, lun, uni, fra, terna, verso, va, torna, ruota, gira, senza, osso, J, NOSSA, OMERO, RADIO, FEMORE, TIBIA, CAV, PRESA, SUOLA, posa, NLEVE, KL, leve, RIPOSO, DITA0 };
}
const corpo3 = faiCorpo3();
