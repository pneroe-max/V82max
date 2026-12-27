// ============================================================
// ATTREZZI — bilancieri, manubri, panche, cavi e macchine: la forma di
// ognuno, quanto spazio prende nell'inquadratura e le parti piene in cui il
// corpo non deve entrare. L'origine sta dove serve a chi lo muove.
// I nomi possono portare delle misure: «panca:30» è la panca a 30 gradi.
// ============================================================
function faiAttrezzi3(C) {
  // colore e materiale insieme. Materiali: 0 vernice, 1 acciaio, 2 acciaio zigrinato, 3 disco con la scritta, 4 gomma e finta pelle, 5 ghisa
  const ACC = [.60, .605, .61, 1], ZIG = [.46, .46, .455, 2], GHI = [.011, .0115, .013, 3], GHL = [.014, .0145, .016, 5], VER = [.050, .051, .055, 0], GOM = [.022, .022, .024, 4], PEL = [.030, .029, .029, 4], CHI = [.33, .335, .34, 1], FUN = [.105, .100, .090, 4];
  class Forma {
    constructor() { this.v = []; this.i = []; this.sol = { box: [], cil: [] }; }
    pt(p, n, c, b) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], c[3], b ? 1 : 0); }
    get n() { return this.v.length / 11; }
    // solido di rotazione attorno a un asse: profilo [x, raggio, materiale, bordo]
    giro(prof, col, o = [0, 0, 0], asse = 0, n = 40) {
      const g = (x, y, z) => asse === 0 ? [x, y, z] : asse === 1 ? [y, x, z] : [y, z, x];
      for (let k = 0; k < prof.length - 1; k++) {
        const [x0, r0, c0, bo] = prof[k], [x1, r1] = prof[k + 1], l = Math.hypot(x1 - x0, r1 - r0); if (!l) continue; const nx = -(r1 - r0) / l, nr = (x1 - x0) / l, b = this.n, c = c0 || col;
        for (let j = 0; j <= n; j++) { const a = j / n * 2 * Math.PI, y = Math.cos(a), z = Math.sin(a); for (const [x, r] of [[x0, r0], [x1, r1]]) this.pt(C.piu(g(x, y * r, z * r), o), g(nx, y * nr, z * nr), c, bo); }
        for (let j = 0; j < n; j++) { const q = b + j * 2; this.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
      }
      return this;
    }
    // scatola coi bordi smussati: centro o, mezze misure h, terna facoltativa. Gli smussi restano visibili quando l'attrezzo si fa trasparente
    scatola(o, h, col, sm = .008, t = null) {
      const f = t || C.terna([0, 0, 0]), P = (m, a) => { const p = [0, 0, 0]; for (let k = 0; k < 3; k++) p[k] = m[k] * (a.indexOf(k) >= 0 ? h[k] : h[k] - sm); return C.piu(C.verso(f, p), o); };
      const agg = (ps, n, bo) => { const b = this.n, N = C.uni(C.verso(f, n)); ps.forEach(p => this.pt(p, N, col, bo)); for (let k = 2; k < ps.length; k++) this.i.push(b, b + k - 1, b + k); };
      for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
        const u = (a + 1) % 3, w = (a + 2) % 3, n = [0, 0, 0]; n[a] = s; agg([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const m = [0, 0, 0]; m[a] = s; m[u] = i; m[w] = j; return P(m, [a]); }), n);
        for (const q of [-1, 1]) { const m0 = [0, 0, 0], m1 = [0, 0, 0], n2 = [0, 0, 0]; m0[a] = m1[a] = n2[a] = s; m0[u] = m1[u] = n2[u] = q; m0[w] = -1; m1[w] = 1; agg([P(m0, [a]), P(m1, [a]), P(m1, [u]), P(m0, [u])], n2, 1); }
      }
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) agg([P([x, y, z], [0]), P([x, y, z], [1]), P([x, y, z], [2])], [x, y, z], 1);
      return this;
    }
    // trave da a a b, larga hx e hz da una parte e dall'altra
    trave(a, b, hx, hz, col = VER, sm = .005) { const y = C.uni(C.meno(b, a)), z = C.uni(C.cro(Math.abs(y[0]) > .9 ? [0, 0, 1] : [1, 0, 0], y)); return this.scatola(C.fra(a, b, .5), [hx, C.lun(C.meno(b, a)) / 2, hz], col, sm, { o: [0, 0, 0], x: C.cro(y, z), y, z }); }
    tubo(a, b, r, col, n = 14) { // cilindro da a a b, coi tappi
      const y = C.uni(C.meno(b, a)), q = Math.abs(y[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = C.uni(C.cro(q, y)), z = C.cro(x, y), b0 = this.n, gi = j => { const t = j / n * 2 * Math.PI; return C.piu(C.per(x, Math.cos(t)), C.per(z, Math.sin(t))); };
      for (let j = 0; j <= n; j++) { const N = gi(j); for (const p of [a, b]) this.pt(C.piu(p, C.per(N, r)), N, col); }
      for (let j = 0; j < n; j++) { const k = b0 + j * 2; this.i.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
      for (const [p, s] of [[a, -1], [b, 1]]) { const c0 = this.n, N = C.per(y, s); this.pt(p, N, col); for (let j = 0; j <= n; j++) this.pt(C.piu(p, C.per(gi(j), r)), N, col); for (let j = 0; j < n; j++) this.i.push(c0, c0 + 1 + j, c0 + 2 + j); }
      return this;
    }
    filo(ps, r, col, n = 7) { for (let i = 1; i < ps.length; i++) this.tubo(ps[i - 1], ps[i], r, col, n); return this; }
    // pallina: chiude lo spigolo dove due tubi fanno gomito
    palla(o, r, col, n = 14) { const p = []; for (let k = 0; k <= 7; k++) { const a = k / 7 * Math.PI; p.push([-Math.cos(a) * r, Math.sin(a) * r]); } return this.giro(p, col, o, 0, n); }
    // imbottiture: si disegnano e valgono come parti piene, in cui il corpo non deve entrare
    imb(o, h, t = null, col = PEL, sm = .014) { this.sol.box.push(t ? [o, h, t] : [o, h]); return this.scatola(o, h, col, Math.min(sm, h[0] * .6, h[1] * .6, h[2] * .6), t); }
    rullo(o, l, r) { this.sol.cil.push([o, l, r]); return this.giro([[-l, 0], [-l, r - .006], [-l + .006, r], [l - .006, r], [l, r - .006], [l, 0]], PEL, o, 0, 28); }
    fine() { return { v: new Float32Array(this.v), i: new Uint16Array(this.i) }; }
  }
  const RAD = Math.PI / 180, specchia = (s, p) => s > 0 ? p : p.map(([x, ...r]) => [-x, ...r]).reverse();
  // un disco di ghisa: bordo spesso, incavo con la scritta, mozzo. Il bordo resta visibile anche quando il disco si fa trasparente
  const disco = (F, x, R, w) => {
    const m = [[w, .026], [w, .056], [w - .003, .060], [w - .010, .064], [w - .010, R * .765], [w - .003, R * .80], [w, R * .815, null, 1], [w, R * .955, null, 1], [w - .005, R * .985, null, 1], [w - .011, R, null, 1]];
    F.giro(m.map(([a, r, c, b]) => [w - a, r, c, b]).concat(m.slice().reverse().map(([a, r], i, l) => { const b = l[i + 1]; return [a, r, null, b && b[1] > R * .81 ? 1 : 0]; })).map(([a, r, c, b]) => [x + a, r, c, b]), GHI, [0, 0, 0], 0, 72);
  };
  // un disco piccolo, da manubrio o da bilanciere corto
  const dischetto = (F, x, R, w, s = 1) => F.giro(specchia(s, [[0, .014], [0, .028], [.004, .032], [.004, R * .68], [0, R * .75, null, 1], [0, R * .93, null, 1], [.004, R * .985, null, 1], [.009, R, null, 1], [w - .009, R, null, 1], [w - .004, R * .985, null, 1], [w, R * .93, null, 1], [w, R * .75], [w - .004, R * .68], [w - .004, .032], [w, .028], [w, .014]].map(([a, r, c, b]) => [x + a, r, c, b])), GHL, [0, 0, 0], 0, 44);
  // fermo a molla: quattro spire e due manici
  const molla = (F, x) => {
    const p = [], N = 4, r = .0034; for (let j = 0; j < N; j++) for (let a = 0; a <= 6; a++) { const t = Math.PI * a / 6; p.push([x + r + j * r * 2 - r * Math.cos(t), .0268 + r + r * Math.sin(t)]); } F.giro(p, CHI, [0, 0, 0], 0, 26);
    [[-.55, x + r], [.35, x + r * 7]].forEach(([a, u]) => { const d = [0, -Math.cos(a), Math.sin(a)], l = [0, Math.sin(a), Math.cos(a)], P = (h, s) => C.piu(C.piu([u + (h - .03) * .22, 0, 0], C.per(d, h)), C.per(l, s)); F.filo([P(.03, 0), P(.052, 0), P(.066, -.0075), P(.088, -.0075), P(.096, 0), P(.088, .0075), P(.066, .0075), P(.052, 0)], .0024, CHI); });
  };
  // fermo a vite dei manubri e del bilanciere EZ: un dado a sei punte
  const dado = (F, x, s = 1) => { F.giro(specchia(s, [[x, .0135], [x, .021], [x + .003, .024], [x + .017, .024], [x + .020, .021], [x + .020, .0135]]), CHI, [0, 0, 0], 0, 20); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; F.tubo([(x + .004) * s, Math.cos(a) * .0245, Math.sin(a) * .0245], [(x + .016) * s, Math.cos(a) * .0245, Math.sin(a) * .0245], .0062, CHI, 8); } };

  // ---------- misure che servono anche a chi si muove ----------
  // panca regolabile a g gradi: la piega fra sedile e schienale sta in o. su: verso l'alto dello schienale, n: dalla parte della schiena; av e ns lo stesso per il sedile
  const PANCA = .44, panca = g => { const a = g * RAD, b = (g < 15 ? 0 : g > 50 ? 4 : 9) * RAD; return { o: [0, PANCA, 0], su: [0, Math.sin(a), -Math.cos(a)], n: [0, Math.cos(a), Math.sin(a)], av: [0, Math.sin(b), Math.cos(b)], ns: [0, Math.cos(b), -Math.sin(b)] }; };
  const ternaPiano = (su, n) => { const y = C.uni(su), z = C.uni(n); return { o: [0, 0, 0], x: C.cro(y, z), y, z }; };
  // corda: quanto è lunga dall'anello alla mano, e dove entra nel pugno. Pila dei pesi dietro la colonna: quanto sta indietro, quante piastre ferme e quante salgono
  const CORDA = .235, ENTRA = .048, PILA = { z: -.172, y: .10, w: .031, ferme: 7, mosse: 5 }, LAT = { sedile: .5, rullo: [.730, .235], carrucola: [0, 1.95, .1], colonna: .74, pila: .88, alta: 2.01 }, PULLEY = { sedile: .43, carrucola: [0, .52, .84], pedana: [0, .30, .655], inc: 24, pila: 1.03, alta: 1.3 }, SBARRA = 2.05;
  const PILA_ALTA = PILA.y + PILA.w * (PILA.ferme + PILA.mosse) + .09;
  const piastre = (F, da, n, z = PILA.z) => { for (let k = 0; k < n; k++) F.scatola([0, PILA.y + PILA.w * (da + k + .5), z], [.115, PILA.w / 2 - .0015, .05], VER, .003); };
  // la carrucola: ruota nel piano y–z, bordo davanti a z = 0
  const ruota = (F, o, r = .042) => F.giro([[-.011, .006], [-.011, r], [-.008, r + .003], [-.003, r - .005], [.003, r - .005], [.008, r + .003], [.011, r], [.011, .006]], CHI, o, 0, 30);

  const FORME = {
    asta() {
      const F = new Forma(), z = [[0, .06, ZIG], [.06, .20, ACC], [.20, .400, ZIG], [.400, .406, ACC], [.406, .450, ZIG], [.450, .456, ACC], [.456, .62, ZIG], [.62, .655, ACC]];
      for (const s of [-1, 1]) {
        z.forEach(([a, b, m]) => F.giro(specchia(s, [[a, .014], [b, .014]]), m, [0, 0, 0], 0, 20));
        F.giro(specchia(s, [[.655, .014], [.655, .034], [.657, .037], [.683, .037], [.685, .034], [.685, .025], [1.084, .025], [1.089, .022], [1.089, .016], [1.086, .0155], [1.086, .012], [1.088, .011], [1.088, 0]]), ACC, [0, 0, 0], 0, 28);
      }
      return F;
    },
    cuscinetto: () => new Forma().giro([[-.2, .014], [-.2, .036], [-.196, .042], [-.188, .046], [.188, .046], [.196, .042], [.2, .036], [.2, .014]], GOM, [0, 0, 0], 0, 28),
    // i dischi di un lato solo (l'altro è lo stesso, specchiato) e il fermo
    dischi() { const F = new Forma(); let x = .687; for (const [R, w] of [[.225, .040], [.225, .040]]) { disco(F, x, R, w); x += w + .0015; } molla(F, x + .001); return F; },
    // manubrio: l'asse è x, l'origine in mezzo alla presa
    manubrio() {
      const F = new Forma(); F.giro([[-.064, .0145], [.064, .0145]], ZIG, [0, 0, 0], 0, 20);
      for (const s of [-1, 1]) { F.giro(specchia(s, [[.064, .0135], [.064, .020], [.067, .023], [.075, .023], [.078, .020], [.078, .0125], [.172, .0125], [.176, .010], [.176, 0]]), ACC, [0, 0, 0], 0, 20); dischetto(F, .0785, .088, .029, s); dischetto(F, .1085, .074, .025, s); dado(F, .1345, s); }
      return F;
    },
    // bilanciere EZ: le maniglie di fuori salgono andando verso i dischi
    astaEZ() {
      const F = new Forma(), P = [[0, .010], [.045, .010], [.125, -.026], [.235, .025], [.275, .006], [.300, 0]], r = .0135;
      for (const s of [-1, 1]) {
        for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; F.tubo([a[0] * s, a[1], 0], [b[0] * s, b[1], 0], r, i === 2 || i === 3 ? ZIG : ACC, 18); if (i > 1) F.palla([a[0] * s, a[1], 0], r, ACC, 18); }
        F.giro(specchia(s, [[.300, .0135], [.300, .025], [.303, .028], [.315, .028], [.318, .025], [.318, .0135], [.470, .0135], [.474, .011], [.474, 0]]), ACC, [0, 0, 0], 0, 22);
      }
      return F;
    },
    dischiEZ() { const F = new Forma(); dischetto(F, .3185, .135, .032); dischetto(F, .352, .105, .026); dado(F, .3785); return F; },
    // panca messa di traverso, bordo davanti a z = 0
    pancaLunga() { const F = new Forma(); F.scatola([0, .385, -.15], [.6, .038, .15], PEL, .014); F.scatola([0, .335, -.15], [.56, .014, .11], VER, .004); for (const x of [-.45, .45]) { F.scatola([x, .17, -.15], [.03, .16, .03], VER, .004); F.scatola([x, .015, -.15], [.03, .015, .24], VER, .004); } return F; },
    // panca regolabile: chi è seduto guarda verso z. A 0 gradi è piana
    panca(g = 0) {
      const F = new Forma(), p = panca(g), q = (su, n, t, s, x = 0) => C.piu(C.piu(p.o, [x, 0, 0]), C.piu(C.per(su, t), C.per(n, s)));
      F.scatola(q(p.su, p.n, .435, -.03), [.14, .42, .03], PEL, .012, ternaPiano(p.su, p.n)); F.scatola(q(p.av, p.ns, .19, -.03), [.15, .175, .03], PEL, .012, ternaPiano(p.av, p.ns));
      F.trave(q(p.su, p.n, .06, -.075), q(p.su, p.n, .74, -.075), .026, .014); F.trave(q(p.av, p.ns, .0, -.075), q(p.av, p.ns, .33, -.075), .026, .014);
      F.scatola([0, .045, -.2], [.032, .022, .58], VER, .005); for (const [z, l] of [[-.76, .23], [.36, .19]]) { F.scatola([0, .03, z], [l, .03, .032], VER, .005); for (const s of [-1, 1]) F.scatola([s * l, .012, z], [.02, .012, .036], GOM, .004); }
      F.trave([0, .05, .16], q(p.av, p.ns, .1, -.08), .028, .028); const k = q(p.su, p.n, g > 50 ? .34 : .5, -.085); F.trave([0, .06, Math.max(-.7, Math.min(-.34, k[2] - .06))], k, .022, .022);
      F.giro([[-.05, 0], [-.05, .026], [.05, .026], [.05, 0]], CHI, q(p.su, p.n, .0, -.085), 0, 20); return F;
    },
    rialzo() { return new Forma().scatola([0, .05, .1], [.3, .05, .13], GOM, .008); },
    tappeto() { return new Forma().scatola([0, .006, -.06], [.32, .006, .78], GOM, .004); },
    // colonna dei cavi: la carrucola è ad altezza h, col cavo che esce in z = 0 verso chi si allena; alta H
    colonna(h = 2, H = 2.12) {
      const F = new Forma(), z = PILA.z; F.scatola([0, .02, -.115], [.21, .02, .145], VER, .006); F.scatola([0, H, -.12], [.05, .03, .075], VER, .006);
      F.scatola([0, H / 2, -.085], [.028, H / 2, .022], VER, .005); for (let y = .35; y < H - .2; y += .12) F.tubo([0, y, -.0635], [0, y, -.0622], .007, GOM, 10);
      for (const s of [-1, 1]) { F.scatola([s * .165, H * .5, z], [.018, H * .5, .03], VER, .005); F.tubo([s * .07, .04, z], [s * .07, H - .02, z], .009, ACC, 12); } F.scatola([0, H, z], [.185, .024, .034], VER, .005);
      piastre(F, 0, PILA.ferme); F.scatola([0, h, -.085], [.042, .06, .034], CHI, .006); F.trave([-.017, h, -.06], [-.017, h, -.018], .003, .024, CHI, .001); F.trave([.017, h, -.06], [.017, h, -.018], .003, .024, CHI, .001); ruota(F, [0, h, -.045]); return F;
    },
    // le piastre che salgono tirando il cavo
    pila() { const F = new Forma(); piastre(F, PILA.ferme, PILA.mosse); F.tubo([0, PILA_ALTA - .09, PILA.z], [0, PILA_ALTA, PILA.z], .011, ACC, 12); F.scatola([0, PILA.y + PILA.w * PILA.ferme + PILA.w / 2, PILA.z + .056], [.012, .006, .012], CHI, .002); return F; },
    // cavo lungo 1 verso y: si allunga con la terna
    cavo() { const F = new Forma(), n = 8, b = F.n; for (let j = 0; j <= n; j++) { const t = j / n * 2 * Math.PI, N = [Math.cos(t), 0, Math.sin(t)]; for (const y of [0, 1]) F.pt([N[0] * .0036, y, N[2] * .0036], N, ACC); } for (let j = 0; j < n; j++) { const k = b + j * 2; F.i.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } return F; },
    // moschettone in cima al cavo: l'origine è dove si attacca quello che si impugna, il cavo va verso y
    gancio() { const F = new Forma(), p = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * 2 * Math.PI; p.push([Math.sin(a) * .011, .022 - Math.cos(a) * .022, 0]); } F.filo(p, .0036, ACC, 8); F.tubo([0, .043, 0], [0, .075, 0], .0075, CHI, 12); return F; },
    // mezza corda, dall'anello (origine) alla mano, verso -y; e il pezzo dentro la mano con la pallina in fondo, lungo x come un manubrio
    corda() { const F = new Forma(), L = CORDA; F.giro([[-L - .013, 0], [-L - .010, .0085], [-L, .0128], [-.03, .0128], [-.012, .010], [0, .0085]], FUN, [0, 0, 0], 1, 14); for (let y = .035; y < L; y += .0165) F.giro([[-y - .0055, .0127], [-y, .0143], [-y + .0055, .0127]], FUN, [0, 0, 0], 1, 12); return F; },
    capo() { const F = new Forma(); F.giro([[-.062, .0128], [ENTRA, .0128], [ENTRA + .009, .009], [ENTRA + .012, 0]], FUN, [0, 0, 0], 0, 14); F.giro([[-.094, 0], [-.094, .017], [-.088, .0215], [-.068, .0215], [-.062, .017], [-.062, .012]], GOM, [0, 0, 0], 0, 18); return F; },
    // maniglia singola: presa lungo x, anello verso y a 15 centimetri
    maniglia() { const F = new Forma(); F.giro([[-.056, .015], [.056, .015]], GOM, [0, 0, 0], 0, 18); for (const s of [-1, 1]) { F.giro(specchia(s, [[.056, 0], [.056, .021], [.066, .021], [.066, 0]]), CHI, [0, 0, 0], 0, 18); F.trave([s * .061, .0, 0], [s * .008, .148, 0], .0022, .011, FUN, .001); } return F; },
    // maniglia stretta a V: l'anello è l'origine, le due prese stanno dietro, in verticale (asse z), a 15 centimetri
    manigliaV() { const F = new Forma(); for (const s of [-1, 1]) { F.filo([[0, 0, 0], [s * .054, -.075, 0]], .0065, CHI, 12); for (const u of [-1, 1]) F.filo([[s * .054, -.075, 0], [s * .054, -.098, u * .058], [s * .054, -.15, u * .066]], .0065, CHI, 12); F.giro([[-.062, .0155], [.062, .0155]], GOM, [s * .054, -.15, 0], 2, 18); } F.giro([[-.01, 0], [-.01, .012], [.01, .012], [.01, 0]], CHI, [0, -.004, 0], 2, 16); return F; },
    // barra larga della lat machine: l'anello è l'origine, le punte scendono
    barraLat() { const F = new Forma(), y = -.045; F.tubo([-.30, y, 0], [.30, y, 0], .0135, ACC, 18); for (const s of [-1, 1]) { F.tubo([s * .30, y, 0], [s * .47, y, 0], .0138, ZIG, 18); F.filo([[s * .47, y, 0], [s * .515, y - .016, 0], [s * .60, y - .066, 0]], .0135, ACC, 18); F.palla([s * .47, y, 0], .0137, ACC, 18); F.palla([s * .515, y - .016, 0], .0135, ACC, 18); F.tubo([s * .598, y - .065, 0], [s * .609, y - .0715, 0], .0165, GOM, 14); } F.trave([0, y, 0], [0, .006, 0], .009, .006, CHI, .002); return F; },
    // lat machine: chi è seduto guarda la colonna, che sta davanti. Origine del sedile sotto chi è seduto, della colonna alla sua base
    latSedia() {
      const F = new Forma(); F.scatola([0, LAT.sedile - .03, -.02], [.17, .03, .16], PEL, .014); F.scatola([0, LAT.sedile - .072, -.02], [.13, .012, .12], VER, .004); F.scatola([0, .235, 0], [.03, .195, .03], VER, .005);
      F.scatola([0, .025, .32], [.032, .025, .62], VER, .005); F.scatola([0, .02, -.27], [.24, .02, .032], VER, .005);
      for (const s of [-1, 1]) F.giro(specchia(s, [[.055, 0], [.055, .046], [.061, .052], [.219, .052], [.225, .046], [.225, 0]]), PEL, [0, ...LAT.rullo], 0, 26); F.tubo([-.24, ...LAT.rullo], [.24, ...LAT.rullo], .012, ACC, 14); F.trave([0, .69, LAT.rullo[1]], [0, .05, LAT.rullo[1]], .02, .016); return F;
    },
    latColonna() {
      const F = new Forma(), H = LAT.alta, c = [0, LAT.carrucola[1], LAT.carrucola[2] - LAT.colonna]; F.scatola([0, .02, .14], [.25, .02, .2], VER, .005); F.scatola([0, H / 2, 0], [.03, H / 2, .03], VER, .005); const a = c[2] + .02;
      F.scatola([0, H + .02, (a + .2) / 2], [.03, .026, (.2 - a) / 2], VER, .005); F.trave([0, H - .3, -.02], [0, H - .01, -.29], .02, .018); piastre(F, 0, PILA.ferme, .14);
      for (const s of [-1, 1]) { F.scatola([s * .165, H / 2, .14], [.018, H / 2, .03], VER, .005); F.tubo([s * .07, .04, .14], [s * .07, H, .14], .009, ACC, 12); } F.scatola([0, H, .14], [.185, .024, .034], VER, .005);
      F.scatola([0, c[1] + .035, c[2] + .045], [.022, .05, .02], CHI, .004); ruota(F, [0, c[1], c[2] + .045]); ruota(F, [0, H - .02, .1]); return F;
    },
    // pulley basso: panca lunga e pedana per i piedi, e la colonna davanti
    pulleyPanca() {
      const F = new Forma(), P = PULLEY; F.scatola([0, P.sedile - .032, -.22], [.16, .032, .37], PEL, .014); F.scatola([0, P.sedile - .078, -.1], [.03, .016, .56], VER, .005); F.scatola([0, .19, -.46], [.028, .17, .028], VER, .005); F.scatola([0, .02, -.46], [.24, .02, .034], VER, .005); F.trave([0, .34, .44], [0, .05, .62], .028, .026);
      F.scatola([0, .025, .55], [.03, .025, .37], VER, .005); F.scatola([0, .02, .42], [.22, .02, .03], VER, .005);
      const t = C.gira(C.terna([0, 0, 0]), [1, 0, 0], P.inc); for (const s of [-1, 1]) { F.scatola([s * .17, P.pedana[1], P.pedana[2]], [.07, .16, .010], GOM, .004, t); F.trave([s * .17, P.pedana[1] - .02, P.pedana[2] + .02], [0, .06, .74], .016, .016); } F.scatola([0, P.pedana[1] - .05, P.pedana[2] + .018], [.2, .016, .012], VER, .004); return F;
    },
    pulleyColonna() {
      const F = new Forma(), y = PULLEY.carrucola[1], H = PULLEY.alta; F.scatola([0, .02, .16], [.25, .02, .2], VER, .005); F.scatola([0, H / 2, .04], [.028, H / 2, .022], VER, .005); for (const s of [-1, 1]) { F.scatola([s * .165, H / 2, .19], [.018, H / 2, .03], VER, .005); F.tubo([s * .07, .04, .19], [s * .07, H, .19], .009, ACC, 12); } F.scatola([0, H, .19], [.185, .024, .034], VER, .005); F.scatola([0, H, .11], [.03, .024, .1], VER, .005);
      piastre(F, 0, PILA.ferme, .19); ruota(F, [0, y, .045]); for (const s of [-1, 1]) F.trave([s * .017, y, .02], [s * .017, y, .07], .003, .024, CHI, .001); return F;
    },
    // sbarra per le trazioni, fra due montanti
    sbarra(H = SBARRA) {
      const F = new Forma(), x = .66; for (const s of [-1, 1]) { F.scatola([s * x, H / 2 + .03, 0], [.03, H / 2 + .03, .03], VER, .006); F.scatola([s * x, .025, 0], [.032, .025, .44], VER, .006); for (const u of [-1, 1]) F.trave([s * x, .04, u * .33], [s * x, .42, u * .03], .016, .016); F.giro(specchia(s, [[.575, .0145], [.575, .027], [.63, .027], [.63, .0145]]), VER, [0, H, 0], 0, 20); }
      F.giro([[-.63, .0145], [-.30, .0145]], ZIG, [0, H, 0], 0, 20); F.giro([[-.30, .0145], [.30, .0145]], ACC, [0, H, 0], 0, 20); F.giro([[.30, .0145], [.63, .0145]], ZIG, [0, H, 0], 0, 20); return F;
    },
    macchinaCurl() {
      const F = new Forma(), t = C.gira(C.terna([0, 0, 0]), [1, 0, 0], -14);
      F.scatola([0, .475, -.123], [.22, .042, .187], PEL, .018); F.scatola([0, .86, -.443], [.2, .34, .04], PEL, .018, t);
      F.scatola([0, .4, -.1], [.045, .035, .3], VER, .006); F.scatola([0, .21, -.32], [.045, .2, .04], VER, .006); F.scatola([0, .025, -.05], [.045, .025, .55], VER, .006); F.scatola([0, .025, -.55], [.3, .025, .04], VER, .006); F.scatola([0, .025, .46], [.26, .025, .04], VER, .006);
      F.scatola([-.32, .42, .02], [.03, .4, .035], VER, .006); F.scatola([-.19, .81, .02], [.15, .02, .02], VER, .004); F.giro([[-.2, 0], [-.2, .044], [-.194, .05], [.194, .05], [.2, .044], [.2, 0]], PEL, [0, .795, .1], 0, 28); F.tubo([-.32, .8, .02], [-.2, .795, .1], .016, ACC); F.tubo([-.32, .1, .02], [0, .03, .02], .025, VER);
      F.tubo([-.24, .82, .2], [.24, .82, .2], .014, ACC); F.tubo([-.24, .82, .2], [-.24, .795, .1], .014, ACC); F.tubo([.24, .82, .2], [.2, .795, .1], .014, ACC); return F;
    },
    // origine nel ginocchio, stinco lungo -y
    levaCurl() { const F = new Forma(); F.giro([[-.2, 0], [-.2, .039], [-.194, .045], [.194, .045], [.2, .039], [.2, 0]], PEL, [0, -.355, -.105], 0, 28); F.tubo([-.235, -.355, -.105], [-.19, -.355, -.105], .016, ACC); F.tubo([-.235, .0, 0], [-.235, -.355, -.105], .02, VER); F.giro([[-.28, 0], [-.28, .05], [-.21, .05], [-.21, 0]], VER, [0, 0, 0], 0, 24); return F; }
  };

  // ---------- quanto spazio prende ----------
  // punti per l'inquadratura. Del bilanciere, in piccolo e per l'ombra, contano i dischi; le punte solo in grande (vedi film)
  const angoli = (a, b) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]]), giro8 = (x, r) => [[x, r, 0], [x, -r, 0], [x, 0, r], [x, 0, -r]];
  const INGOMBRO = {
    asta: () => [[-1.089, 0, 0], [1.089, 0, 0]],
    dischi: () => giro8(-.78, .225).concat(giro8(.78, .225)), dischiEZ: () => giro8(-.36, .135).concat(giro8(.36, .135)), manubrio: () => giro8(-.17, .08).concat(giro8(.17, .08)),
    pancaLunga: () => angoli([-.6, 0, -.3], [.6, .42, 0]), rialzo: () => angoli([-.3, 0, -.03], [.3, .1, .23]), tappeto: () => angoli([-.3, 0, -.8], [.3, .01, .68]), macchinaCurl: () => angoli([-.3, 0, -.6], [.3, 1.18, .48]),
    panca: g => { const p = panca(g); return angoli([-.24, 0, -.79], [.24, .06, .39]).concat([-.14, .14].map(x => C.piu(p.o, C.piu([x, 0, 0], C.per(p.su, .855))))); },
    colonna: (h, H = 2.12) => angoli([-.21, 0, -.26], [.21, .02, .03]).concat(angoli([-.18, H, -.2], [.18, H + .03, -.05])), latSedia: () => angoli([-.25, 0, -.3], [.25, .04, .5]), latColonna: () => angoli([-.25, 0, -.03], [.25, .04, .34]).concat(angoli([-.18, LAT.alta, -.64], [.18, LAT.alta + .05, .17])),
    pulleyPanca: () => angoli([-.25, 0, -.6], [.25, .04, .7]), pulleyColonna: () => angoli([-.25, 0, 0], [.25, .04, .36]).concat(angoli([-.18, 1.3, 0], [.18, 1.32, .22])), sbarra: (H = SBARRA) => angoli([-.69, 0, -.44], [.69, .05, .44]).concat(angoli([-.69, H, -.03], [.69, H + .06, .03])), barraLat: () => [[-.61, -.11, 0], [.61, -.11, 0]]
  };
  // ---------- parti piene ----------
  // in cui il corpo non deve entrare. Scatole [centro, mezze misure, terna], cilindri lungo x [centro, mezza lunghezza, raggio]
  const SOLIDI = {
    asta: () => ({ cil: [[[0, 0, 0], .65, .014]] }), astaEZ: () => ({ cil: [[[0, 0, 0], .3, .0135]] }), cuscinetto: () => ({ cil: [[[0, 0, 0], .2, .046]] }),
    pancaLunga: () => ({ box: [[[0, .385, -.15], [.6, .038, .15]]] }), rialzo: () => ({ box: [[[0, .05, .1], [.3, .05, .13]]] }), tappeto: () => ({ box: [[[0, .006, -.06], [.32, .006, .78]]] }),
    panca: g => { const p = panca(g), q = (su, n, t) => C.piu(p.o, C.piu(C.per(su, t), C.per(n, -.03))); return { box: [[q(p.su, p.n, .435), [.14, .42, .03], ternaPiano(p.su, p.n)], [q(p.av, p.ns, .19), [.15, .175, .03], ternaPiano(p.av, p.ns)]] }; },
    macchinaCurl: () => ({ box: [[[0, .475, -.123], [.22, .042, .187]], [[0, .86, -.443], [.2, .34, .04], C.gira(C.terna([0, 0, 0]), [1, 0, 0], -14)]], cil: [[[0, .795, .1], .2, .05]] }), levaCurl: () => ({ cil: [[[0, -.355, -.105], .2, .045]] }),
    latSedia: () => ({ box: [[[0, LAT.sedile - .03, -.02], [.17, .03, .16]]], cil: [[[0, ...LAT.rullo], .225, .052]] }), pulleyPanca: () => ({ box: [[[0, PULLEY.sedile - .032, -.22], [.16, .032, .37]]].concat([-1, 1].map(s => [[s * .17, PULLEY.pedana[1], PULLEY.pedana[2]], [.07, .16, .010], C.gira(C.terna([0, 0, 0]), [1, 0, 0], PULLEY.inc)])) }),
    manubrio: () => ({ dis: [-1, 1].map(s => [s * .106, .028, .088]) })
  };
  Object.assign(FORME, altreForme3({ C, Forma, RAD, ACC, ZIG, GHI, GHL, VER, GOM, PEL, CHI, FUN, specchia, disco, dischetto, molla, dado, ruota, ternaPiano, piastre, PILA, SBARRA, PANCA }));
  // di chi non ha scritto quanto spazio prende si cercano i punti più lontani in ventisei direzioni
  const visti = {}, vista = nome => { if (visti[nome]) return visti[nome]; const F = leggi(FORME, nome), v = F.v, P = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) { if (!x && !y && !z) continue; let m = -1e9, q = 0; for (let i = 0; i < v.length; i += 11) { const d = v[i] * x + v[i + 1] * y + v[i + 2] * z; if (d > m + 1e-6) { m = d; q = i; } } const p = [v[q], v[q + 1], v[q + 2]]; if (!P.some(o => C.lun(C.meno(o, p)) < .01)) P.push(p); } return visti[nome] = { punti: P, sol: F.sol }; };
  const LINEE = /^(cavo|elastico|fune|telo|catena|cinghia|anello|braccioLeva|impugnatura|carrello|gancio|corda|capo|maniglia)$/; // stanno sempre fra il corpo e gli altri attrezzi
  const leggi = (T, nome) => { const [n, ...a] = nome.split(':'); return T[n] ? T[n](...a.map(Number)) : null; };
  return { forma: nome => leggi(FORME, nome).fine(), ingombro: nome => leggi(INGOMBRO, nome) || (LINEE.test(nome) || /^(cuscinetto|pila|manigliaV)$/.test(nome) ? [] : vista(nome).punti), solidi: nome => leggi(SOLIDI, nome) || (LINEE.test(nome) ? null : vista(nome).sol), panca, CORDA, ENTRA, PILA, PILA_ALTA, LAT, PULLEY, SBARRA, NOMI: Object.keys(FORME) };
}
const attrezzi3 = faiAttrezzi3(corpo3);
