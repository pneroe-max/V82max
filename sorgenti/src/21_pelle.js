// ============================================================
// PELLE — il corpo che si vede: una maglia di pelle vera (MakeHuman, dati
// di pubblico dominio CC0) e sopra i muscoli, disegnati come fasci di fibre
// che vanno da un tendine all'altro. Nel file c'è mezzo corpo e poco altro:
// l'altra metà, le superfici lisce, i rilievi e le fibre si calcolano sul
// telefono la prima volta. Poi, per ogni esercizio, la pelle in ogni posa.
// ============================================================
function faiPelle3(corpo3, MODELLO3) {
  const C = corpo3, KL = C.KL, NL = C.NLEVE, T = MODELLO3.testa, LATO = 1024, FERMO = [1000 / 1024, 1000 / 1024], IRIDE = [1000 / 1024, 968 / 1024]; // due punti senza carta: pelle liscia e iride
  const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a || 1e-9))); return t * t * (3 - 2 * t); };

  // ---------- si legge il modello ----------
  function leggi() {
    const s = atob(MODELLO3.dati), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i);
    const P = {}; let o = 0; T.pezzi.forEach(([n, l]) => { P[n] = b.subarray(o, o + l); o += l; });
    // numeri scritti come differenze, sette bit per volta
    const lettore = b => { let i = 0; return n => { const out = new Int32Array(n); let p = 0; for (let k = 0; k < n; k++) { let z = 0, h = 0, c; do { c = b[i++]; z |= (c & 127) << h; h += 7; } while (c > 127); p += z & 1 ? -(z + 1) / 2 : z / 2; out[k] = p; } return out; }; };
    const n = T.nv, m = T.nm, N = 2 * n - m, l3 = lettore(P.pos), xyz = [l3(n), l3(n), l3(n)], pos = new Float32Array(N * 3), dx = i => i < m ? i : i + n - m; // punto gemello a destra
    for (let i = 0; i < n; i++) { const a = xyz[0][i] / 17000, y = xyz[1][i] / 17000, z = xyz[2][i] / 17000, j = dx(i); pos.set([a, y, z], i * 3); if (j !== i) pos.set([-a, y, z], j * 3); }
    const f0 = lettore(P.facce)(T.nf * 4), facce = new Int32Array(T.nf * 8); facce.set(f0); for (let f = 0; f < T.nf; f++) for (let k = 0; k < 4; k++) facce[(T.nf + f) * 4 + k] = dx(f0[f * 4 + 3 - k]);
    const lc = lettore(P.carte), carte = []; let f1 = 0; T.carte.forEach(([nf, nv]) => { carte.push({ da: f1, a: f1 + nf, v: lc(nv), x: lc(nv), y: lc(nv) }); f1 += nf; });
    const leve = new Uint8Array(N * 5), pesi = new Float32Array(N * 5), luce = new Uint8Array(N); let q = 0; const alt = b => b < 5 ? b : b < 5 + KL ? b + KL : b - KL;
    for (let i = 0; i < n; i++) { let t = 0; const k0 = q; for (let k = 0; k < P.nl[i]; k++) t += P.pesi[k0 + k]; const j = dx(i); luce[i] = luce[j] = P.luce[i]; for (let k = 0; k < P.nl[i]; k++, q++) { leve[i * 5 + k] = P.leve[q]; pesi[i * 5 + k] = P.pesi[q] / t; if (j !== i) { leve[j * 5 + k] = alt(P.leve[q]); pesi[j * 5 + k] = P.pesi[q] / t; } } }
    return { n, m, N, pos, facce, carte, leve, pesi, luce, dx };
  }

  // ---------- maglia fine ----------
  // Il corpo si suddivide una volta (Catmull-Clark); testa, mani e piedi sono già fitti. Ogni punto fine è una somma pesata di punti grezzi: la stessa vale in ogni posa.
  function maglia() {
    const G = leggi(), { N, facce, n } = G, nf = T.nf, nD = T.nR + T.nS, dentro = f => (f % nf) < nD, FR = []; for (let f = 0; f < 2 * nf; f++) if (dentro(f)) FR.push(f);
    const lati = new Map(), sp = []; const chiave = (a, b) => a < b ? a * N + b : b * N + a;
    FR.forEach((f, i) => { for (let k = 0; k < 4; k++) { const a = facce[f * 4 + k], b = facce[f * 4 + (k + 1) % 4], c = chiave(a, b); let e = lati.get(c); if (e === undefined) { e = sp.length; lati.set(c, e); sp.push({ a, b, f: [] }); } sp[e].f.push(i); } });
    const nF = FR.length, NF = N + nF + sp.length, righe = new Array(NF), som = (m, i, w) => m.set(i, (m.get(i) || 0) + w), centro = (m, i, w) => { for (let k = 0; k < 4; k++) som(m, facce[FR[i] * 4 + k], w / 4); };
    const vf = new Array(N), ve = new Array(N), bordo = new Uint8Array(N); FR.forEach((f, i) => { for (let k = 0; k < 4; k++) { const v = facce[f * 4 + k]; (vf[v] = vf[v] || []).push(i); } });
    sp.forEach((e, i) => { if (e.f.length < 2) bordo[e.a] = bordo[e.b] = 1; for (const v of [e.a, e.b]) (ve[v] = ve[v] || []).push(i); const m = new Map(); som(m, e.a, e.f.length < 2 ? .5 : .25); som(m, e.b, e.f.length < 2 ? .5 : .25); if (e.f.length > 1) e.f.forEach(q => centro(m, q, .25)); righe[N + nF + i] = m; });
    for (let v = 0; v < N; v++) { const m = new Map(); if (!vf[v] || bordo[v]) som(m, v, 1); else { const k = vf[v].length; vf[v].forEach(q => centro(m, q, 1 / k / k)); ve[v].forEach(e => { som(m, sp[e].a, 1 / k / k); som(m, sp[e].b, 1 / k / k); }); som(m, v, (k - 3) / k); } righe[v] = m; }
    FR.forEach((f, i) => { const m = new Map(); centro(m, i, 1); righe[N + i] = m; });
    const so = new Uint32Array(NF + 1); let tot = 0; righe.forEach((m, i) => { so[i] = tot; tot += m.size; }); so[NF] = tot; const si = new Uint16Array(tot), sw = new Float32Array(tot); { let q = 0; righe.forEach(m => m.forEach((w, i) => { si[q] = i; sw[q++] = w; })); }
    // facce fini con la loro carta; i punti da disegnare sono coppie (punto fine, carta)
    const NC = T.carte.length, tab = new Int32Array(NF * (NC + 2)).fill(-1), di = [], uv = [], tri = [], posto = new Int32Array(NC * n).fill(-1); G.carte.forEach((c, k) => c.v.forEach((v, i) => { posto[k * n + v] = i; }));
    const met = v => v < n ? v : v - n + G.m, U = (k, v) => { const c = G.carte[k], i = posto[k * n + met(v)]; return [c.x[i] / 16384, c.y[i] / 16384]; };
    const punto = (v, k, u) => { const t = v * (NC + 2) + k + 1; if (tab[t] < 0) { tab[t] = di.length; di.push(v); uv.push(u[0], u[1]); } return tab[t]; }, quad = (a, b, c, d) => tri.push(a, b, c, a, c, d);
    const carta = new Int8Array(nf).fill(-1); G.carte.forEach((c, k) => carta.fill(k, c.da, c.a)); const quadri = [];
    FR.forEach((f, i) => {
      const k = carta[f % nf], v = [0, 1, 2, 3].map(q => facce[f * 4 + q]), u = v.map(q => k < 0 ? FERMO : U(k, q)), me = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], uc = me(me(u[0], u[1]), me(u[2], u[3]));
      const c = punto(N + i, k, uc), e = [0, 1, 2, 3].map(q => punto(N + nF + lati.get(chiave(v[q], v[(q + 1) % 4])), k, me(u[q], u[(q + 1) % 4]))), p = v.map((q, j) => punto(q, k, u[j]));
      for (let q = 0; q < 4; q++) { quad(p[q], e[q], c, e[(q + 3) % 4]); if (f < nf && k >= 0) quadri.push(p[q], e[q], c, e[(q + 3) % 4]); }
    });
    for (let f = 0; f < 2 * nf; f++) if (!dentro(f)) { const v = [0, 1, 2, 3].map(q => facce[f * 4 + q]), g = []; v.forEach((a, q) => { g.push(punto(a, -1, FERMO)); const e = lati.get(chiave(a, v[(q + 1) % 4])); if (e !== undefined) g.push(-1 - punto(N + nF + e, -1, FERMO)); }); const da = g.findIndex(x => x < 0), h = g.map(x => x < 0 ? -1 - x : x); if (f % nf >= nf - T.nI) { const p = v.map(q => punto(q, NC, IRIDE)); quad(p[0], p[1], p[2], p[3]); } else if (da < 0) quad(h[0], h[1], h[2], h[3]); else for (let q = 1; q < h.length - 1; q++) tri.push(h[da], h[(da + q) % h.length], h[(da + q + 1) % h.length]); }
    const M = Object.assign(G, { NF, so, si, sw, nv: di.length, nt: tri.length / 3, di: new Uint16Array(di), uv: new Float32Array(uv), tri: new Uint16Array(tri), quadri: new Uint16Array(quadri), FR });
    M.pf = fini(M, G.pos, new Float32Array(NF * 3)); M.lati = daCheParte(M); M.nf = normali(M, M.pf, new Float32Array(NF * 3)); mollezza(M); return M;
  }
  // di ogni punto da disegnare: quanto è della gamba (o gluteo) e del braccio (o spalla) sinistri, +, o destri, -. Serve a spegnere un lato quando lavora uno solo
  function daCheParte(M) {
    const q = new Int8Array(M.nv * 4), segno = x => x < 0 ? -127 : 127;
    for (let i = 0; i < M.nv; i++) { const v = M.di[i] * 3, x = M.pf[v], y = M.pf[v + 1], a = Math.abs(x), br = y > .95 && a > .13 ? liscio(.13, .17, a) * (y > 1.2 ? 1 : liscio(.24, .3, a)) : 0; const su = .17 * liscio(-.05, .03, M.pf[v + 2]) * (1 - liscio(.05, .1, a)); /* arriva in cima al gluteo e all'anca, ma in mezzo, davanti, si ferma sotto l'addome */ q[i * 4] = br && a > .3 ? 0 : segno(x) * liscio(.0, .02, a) * (1 - liscio(1.03 - su, 1.1 - su, y)); q[i * 4 + 1] = segno(x) * br; }
    return q;
  }
  function fini(M, p, out) { const { NF, so, si, sw } = M; for (let v = 0; v < NF; v++) { let x = 0, y = 0, z = 0; for (let q = so[v]; q < so[v + 1]; q++) { const i = si[q] * 3, w = sw[q]; x += p[i] * w; y += p[i + 1] * w; z += p[i + 2] * w; } out[v * 3] = x; out[v * 3 + 1] = y; out[v * 3 + 2] = z; } return out; }
  function normali(M, p, out) {
    const { tri, di } = M; out.fill(0);
    for (let t = 0; t < tri.length; t += 3) { const a = di[tri[t]] * 3, b = di[tri[t + 1]] * 3, c = di[tri[t + 2]] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; out[a] += x; out[a + 1] += y; out[a + 2] += z; out[b] += x; out[b + 1] += y; out[b + 2] += z; out[c] += x; out[c + 1] += y; out[c + 2] += z; }
    for (let i = 0; i < out.length; i += 3) { const l = 1 / (Math.sqrt(out[i] * out[i] + out[i + 1] * out[i + 1] + out[i + 2] * out[i + 2]) || 1); out[i] *= l; out[i + 1] *= l; out[i + 2] *= l; } return out;
  }

  // ---------- la carne che cede ----------
  // Dopo le ossa la pelle si distende e poi ritrova i suoi dettagli («delta mush»): gomiti, ginocchia e anche piegate a fondo restano tondi
  const GIRI = 7;
  function mollezza(M) {
    const { N, facce } = M, FM = M.FM = M.FR.filter(f => f % T.nf < T.nR), vic = Array.from({ length: N }, () => new Set()), lati = new Map(), bordo = new Uint8Array(N);
    FM.forEach(f => { for (let k = 0; k < 4; k++) { const a = facce[f * 4 + k], b = facce[f * 4 + (k + 1) % 4], c = a < b ? a * N + b : b * N + a; vic[a].add(b); vic[b].add(a); lati.set(c, (lati.get(c) || 0) + 1); } }); lati.forEach((n, c) => { if (n === 1) bordo[Math.floor(c / N)] = bordo[c % N] = 1; });
    const el = []; for (let v = 0; v < N; v++) if (vic[v].size && !bordo[v]) el.push(v); const io = new Uint32Array(el.length + 1), ii = []; el.forEach((v, i) => { io[i] = ii.length; vic[v].forEach(b => ii.push(b)); }); io[el.length] = ii.length;
    // vicino alle giunte con testa, mani e piedi la correzione sfuma
    const dist = new Uint8Array(N).fill(9); let fr = []; for (let v = 0; v < N; v++) if (bordo[v]) { dist[v] = 0; fr.push(v); } for (let d = 1; d < 5; d++) { const nu = []; fr.forEach(v => vic[v].forEach(b => { if (dist[b] > d) { dist[b] = d; nu.push(b); } })); fr = nu; }
    M.el = new Uint16Array(el); M.io = io; M.ii = new Uint16Array(ii); M.mo = new Float32Array(el.map(v => Math.min(1, dist[v] / 4)));
    const s = distendi(M, M.pos, new Float32Array(M.pos.length)); M.det = new Float32Array(el.length * 3); const f = new Float32Array(9);
    for (let i = 0; i < el.length; i++) { ternaPelle(M, s, i, f); const v = el[i] * 3, x = M.pos[v] - s[v], y = M.pos[v + 1] - s[v + 1], z = M.pos[v + 2] - s[v + 2]; for (let k = 0; k < 3; k++) M.det[i * 3 + k] = x * f[k * 3] + y * f[k * 3 + 1] + z * f[k * 3 + 2]; }
  }
  let bozza = null;
  function distendi(M, p, out) {
    if (!bozza || bozza.length !== p.length) bozza = new Float32Array(p.length); let a = bozza, b = out; a.set(p); b.set(p); const { el, io, ii } = M;
    for (let g = 0; g < GIRI * 2; g++) { for (let i = 0; i < el.length; i++) { let x = 0, y = 0, z = 0; const n = 1 / (io[i + 1] - io[i]); for (let q = io[i]; q < io[i + 1]; q++) { const v = ii[q] * 3; x += a[v]; y += a[v + 1]; z += a[v + 2]; } const v = el[i] * 3; b[v] = x * n; b[v + 1] = y * n; b[v + 2] = z * n; } const t = a; a = b; b = t; }
    return out;
  }
  // terna sulla pelle distesa: normale dal giro dei vicini e un lato
  function ternaPelle(M, s, i, f) {
    const { el, io, ii } = M, v = el[i] * 3, x = s[v], y = s[v + 1], z = s[v + 2]; let nx = 0, ny = 0, nz = 0; const q0 = io[i], q1 = io[i + 1];
    // i vicini non sono in ordine: si sommano i prodotti fra coppie, col segno della normale di riposo
    let ax = 0, ay = 0, az = 0; { const w = ii[q0] * 3; ax = s[w] - x; ay = s[w + 1] - y; az = s[w + 2] - z; }
    const T2 = M.giro || (M.giro = ordina(M)); for (let q = q0; q < q1; q++) { const a = T2[q] * 3, b = T2[q + 1 < q1 ? q + 1 : q0] * 3, ux = s[a] - x, uy = s[a + 1] - y, uz = s[a + 2] - z, wx = s[b] - x, wy = s[b + 1] - y, wz = s[b + 2] - z; nx += uy * wz - uz * wy; ny += uz * wx - ux * wz; nz += ux * wy - uy * wx; }
    let l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= l; ny *= l; nz *= l; const d = ax * nx + ay * ny + az * nz; ax -= nx * d; ay -= ny * d; az -= nz * d; l = 1 / (Math.sqrt(ax * ax + ay * ay + az * az) || 1); ax *= l; ay *= l; az *= l;
    f[0] = nx; f[1] = ny; f[2] = nz; f[3] = ax; f[4] = ay; f[5] = az; f[6] = ny * az - nz * ay; f[7] = nz * ax - nx * az; f[8] = nx * ay - ny * ax; return f;
  }
  // i vicini di ogni punto messi in giro, nell'ordine delle facce
  function ordina(M) {
    const { facce, FM, el, io } = M, dopo = new Map(), N = M.N; FM.forEach(f => { for (let k = 0; k < 4; k++) dopo.set(facce[f * 4 + k] * N + facce[f * 4 + (k + 1) % 4], facce[f * 4 + (k + 3) % 4]); });
    const out = new Uint16Array(M.ii.length); el.forEach((v, i) => { let b = M.ii[io[i]]; for (let q = io[i]; q < io[i + 1]; q++) { out[q] = b; const c = dopo.get(v * N + b); b = c === undefined ? M.ii[io[i]] : c; } }); return out;
  }

  // ---------- la pelle in posa ----------
  // terna → quaternione doppio (rotazione e spostamento insieme): negli snodi piegati la pelle non si strozza
  function quat(f, r, out, o) {
    // rotazione che porta la terna di riposo r su quella in posa f
    const m = (i, j) => f.x[i] * r.x[j] + f.y[i] * r.y[j] + f.z[i] * r.z[j], a = m(0, 0), b = m(1, 1), c = m(2, 2); let x, y, z, w; const t = a + b + c;
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; w = s / 4; x = (m(2, 1) - m(1, 2)) / s; y = (m(0, 2) - m(2, 0)) / s; z = (m(1, 0) - m(0, 1)) / s; }
    else if (a > b && a > c) { const s = Math.sqrt(1 + a - b - c) * 2; w = (m(2, 1) - m(1, 2)) / s; x = s / 4; y = (m(0, 1) + m(1, 0)) / s; z = (m(0, 2) + m(2, 0)) / s; }
    else if (b > c) { const s = Math.sqrt(1 + b - a - c) * 2; w = (m(0, 2) - m(2, 0)) / s; x = (m(0, 1) + m(1, 0)) / s; y = s / 4; z = (m(1, 2) + m(2, 1)) / s; }
    else { const s = Math.sqrt(1 + c - a - b) * 2; w = (m(1, 0) - m(0, 1)) / s; x = (m(0, 2) + m(2, 0)) / s; y = (m(1, 2) + m(2, 1)) / s; z = s / 4; }
    const O = r.o, tx = f.o[0] - (m(0, 0) * O[0] + m(0, 1) * O[1] + m(0, 2) * O[2]), ty = f.o[1] - (m(1, 0) * O[0] + m(1, 1) * O[1] + m(1, 2) * O[2]), tz = f.o[2] - (m(2, 0) * O[0] + m(2, 1) * O[1] + m(2, 2) * O[2]);
    out[o] = x; out[o + 1] = y; out[o + 2] = z; out[o + 3] = w; out[o + 4] = .5 * (tx * w + ty * z - tz * y); out[o + 5] = .5 * (-tx * z + ty * w + tz * x); out[o + 6] = .5 * (tx * y - ty * x + tz * w); out[o + 7] = -.5 * (tx * x + ty * y + tz * z);
  }
  function ossatura(M, terne, out) {
    const { N, pos, leve, pesi } = M, Q = new Float32Array(NL * 8); for (let i = 0; i < NL; i++) quat(terne[i], C.RIPOSO[i], Q, i * 8);
    for (let v = 0; v < N; v++) {
      let x = 0, y = 0, z = 0, w = 0, a = 0, b = 0, c = 0, d = 0; const v5 = v * 5, r = leve[v5] * 8;
      for (let k = 0; k < 5; k++) { let p = pesi[v5 + k]; if (!p) break; const q = leve[v5 + k] * 8; if (Q[q] * Q[r] + Q[q + 1] * Q[r + 1] + Q[q + 2] * Q[r + 2] + Q[q + 3] * Q[r + 3] < 0) p = -p; x += Q[q] * p; y += Q[q + 1] * p; z += Q[q + 2] * p; w += Q[q + 3] * p; a += Q[q + 4] * p; b += Q[q + 5] * p; c += Q[q + 6] * p; d += Q[q + 7] * p; }
      const l = 1 / Math.sqrt(x * x + y * y + z * z + w * w); x *= l; y *= l; z *= l; w *= l; a *= l; b *= l; c *= l; d *= l;
      const px = pos[v * 3], py = pos[v * 3 + 1], pz = pos[v * 3 + 2], ux = y * pz - z * py + w * px, uy = z * px - x * pz + w * py, uz = x * py - y * px + w * pz;
      out[v * 3] = px + 2 * (y * uz - z * uy) + 2 * (w * a - d * x + y * c - z * b); out[v * 3 + 1] = py + 2 * (z * ux - x * uz) + 2 * (w * b - d * y + z * a - x * c); out[v * 3 + 2] = pz + 2 * (x * uy - y * ux) + 2 * (w * c - d * z + x * b - y * a);
    }
    return out;
  }
  const fT = new Float32Array(9);
  function carne(M, p, out) { // p: pelle portata dalle ossa → out: distesa e coi suoi dettagli
    distendi(M, p, out); const { el, mo, det } = M, s = out.slice();
    for (let i = 0; i < el.length; i++) { ternaPelle(M, s, i, fT); const v = el[i] * 3, a = det[i * 3], b = det[i * 3 + 1], c = det[i * 3 + 2], k = mo[i]; for (let j = 0; j < 3; j++) { const q = s[v + j] + fT[j] * a + fT[3 + j] * b + fT[6 + j] * c; out[v + j] = p[v + j] + (q - p[v + j]) * k; } }
    return out;
  }

  // ---------- i muscoli ----------
  // Ogni muscolo è fatto di tratti: spezzate stese sulla pelle, con la loro mezza larghezza. Attorno a un tratto c'è un ventre di fibre che corrono nel suo verso e finiscono bianche nei tendini.
  const pchip = (l, y) => { // curva morbida che non supera i punti
    const n = l.length, m = new Array(n).fill(0), d = []; for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (l[i + 1] - l[i])); for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); m[0] = d[0]; m[n - 1] = d[n - 2];
    return x => { let i = 0; while (i < n - 2 && x > l[i + 1]) i++; const h = l[i + 1] - l[i], t = (x - l[i]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * y[i] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * y[i + 1] + (b - a) * h * m[i + 1]; };
  };
  // c: un tratto che fa solo rilievo ma ha un nome suo, così si può accendere (il collo)
  const NOMI_MUS = []; for (const k of ['m', 'c']) MODELLO3.tratti.forEach(t => { if (t[k] != null && NOMI_MUS.indexOf(t[k]) < 0) NOMI_MUS.push(t[k]); });
  const VUOTO = NOMI_MUS.indexOf(''), UNIONE = 26;
  function fasci(M) {
    const vivi = []; for (let v = 0; v < M.NF; v++) if (M.pf[v * 3] > -.004) vivi.push(v); const P = M.pf, gruppi = [], parenti = [];
    return MODELLO3.tratti.map((t, id) => {
      if (gruppi.indexOf(t.n) < 0) gruppi.push(t.n); if (parenti.indexOf(t.f) < 0) parenti.push(t.f); const l = [0]; for (let i = 1; i < t.p.length; i++) l.push(l[i - 1] + Math.hypot(t.p[i][0] - t.p[i - 1][0], t.p[i][1] - t.p[i - 1][1], t.p[i][2] - t.p[i - 1][2]) + 1e-6);
      const c = [0, 1, 2, 3].map(k => pchip(l, t.p.map(p => p[k] / 1000))), n = (t.p.length - 1) * 7, S = [];
      for (let i = 0; i <= n; i++) { const x = l[l.length - 1] * i / n, q = [c[0](x), c[1](x), c[2](x)]; let b = 9, bv = 0; for (let j = 0; j < vivi.length; j++) { const v = vivi[j] * 3, dx = P[v] - q[0]; if (dx * dx > b) continue; const dy = P[v + 1] - q[1], dz = P[v + 2] - q[2], d = dx * dx + dy * dy + dz * dz; if (d < b) { b = d; bv = v; } } const N = M.nf, h = (q[0] - P[bv]) * N[bv] + (q[1] - P[bv + 1]) * N[bv + 1] + (q[2] - P[bv + 2]) * N[bv + 2]; S.push([q[0] - N[bv] * h, q[1] - N[bv + 1] * h, q[2] - N[bv + 2] * h, Math.max(.001, c[3](x)), 0]); }
      for (let g = 0; g < 3; g++) { const o = S.map(q => q.slice()); for (let i = 1; i < n; i++) for (let k = 0; k < 3; k++) S[i][k] = o[i][k] * .5 + (o[i - 1][k] + o[i + 1][k]) * .25; }
      for (let i = 1; i <= n; i++) S[i][4] = S[i - 1][4] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1], S[i][2] - S[i - 1][2]);
      const W = Math.max(...S.map(q => q[3])), lo = [9, 9, 9], hi = [-9, -9, -9]; S.forEach(q => { for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k] - 1.8 * W); hi[k] = Math.max(hi[k], q[k] + 1.8 * W); } });
      return { id, S: new Float32Array(S.flat()), n, g: gruppi.indexOf(t.n), p: parenti.indexOf(t.f), m: NOMI_MUS.indexOf(t.m), nome: NOMI_MUS.indexOf(t.c || t.m), W, L: S[n][4] + (t.q > 2 ? 2 * W : 0), lo, hi, t0: t.t[0], t1: t.t[1], pe: t.pe * C.RAD, so: t.so, h: t.h, q: t.q };
    });
  }
  // dove sta un punto rispetto a un tratto, in mezze larghezze: di lato (col segno), oltre la fine (sotto zero se è dentro), quanto è lungo, mezza larghezza
  function dentroFascio(f, px, py, pz, nx, ny, nz, out, o) {
    const S = f.S, LL = S[f.n * 5 + 4]; let m2 = 1e9; out[o] = 9; out[o + 1] = 9; out[o + 2] = 0; out[o + 3] = .01;
    for (let i = 0; i < f.n; i++) {
      const a = i * 5, dx = S[a + 5] - S[a], dy = S[a + 6] - S[a + 1], dz = S[a + 7] - S[a + 2], x = px - S[a], y = py - S[a + 1], z = pz - S[a + 2], l2 = dx * dx + dy * dy + dz * dz + 1e-12, h = (x * dx + y * dy + z * dz) / l2, c = h < 0 ? 0 : h > 1 ? 1 : h, qx = x - dx * c, qy = y - dy * c, qz = z - dz * c, w = S[a + 3] + (S[a + 8] - S[a + 3]) * c, d2 = qx * qx + qy * qy + qz * qz, r2 = d2 / (w * w);
      if (r2 >= m2) continue; m2 = r2; const l = Math.sqrt(l2), oltre = i === 0 && h < 0 || i === f.n - 1 && h > 1, u = oltre ? (h - c) * l : 0, cx = ny * dz - nz * dy, cy = nz * dx - nx * dz, cz = nx * dy - ny * dx, lat = Math.sqrt(Math.max(0, d2 - u * u)), lon = S[a + 4] + c * l, fuori = oltre ? Math.abs(u) : -Math.min(lon, LL - lon);
      out[o] = (qx * cx + qy * cy + qz * cz < 0 ? -lat : lat) / w; out[o + 1] = fuori / w; out[o + 2] = lon + u; out[o + 3] = w;
    }
    return Math.sqrt(m2);
  }
  // rumore liscio in due direzioni, da una tabella di numeri a caso sempre uguale
  const CASO = new Float32Array(4096); { let s = 12345; for (let i = 0; i < 4096; i++) { s = (s * 16807) % 2147483647; CASO[i] = s / 2147483647; } }
  const rumore = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const k = i * 73 + j * 1259 + s * 811, a = CASO[k & 4095], b = CASO[(k + 73) & 4095], c = CASO[(k + 1259) & 4095], d = CASO[(k + 1332) & 4095]; return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; };

  // Le carte dei muscoli: per ogni quadratino di pelle quale muscolo è, quanto dista dal bordo, quanto è tendine, il rilievo e le fibre
  let quota = 0; const unione = (x, y, k) => { quota = k ? Math.max(0, k - Math.abs(x - y)) / k : 0; return Math.max(x, y) + quota * quota * k / 4; }, DUE = [[0, 1, 2], [0, 2, 3]];
  function anatomia(M) {
    const FA = fasci(M), n2 = LATO * LATO, A = { fa: FA, mus: new Uint8Array(n2).fill(255), orlo: new Uint8Array(n2), solco: new Uint8Array(n2), ventre: new Uint8Array(n2), fibra: new Uint8Array(n2), pieno: new Uint8Array(n2) }, H = new Float32Array(n2), HF = new Float32Array(n2);
    const { quadri, di, uv, pf, nf } = M, K = 9, el = [], val = new Float32Array(4 * 4 * 40), gs = new Float32Array(FA.length), gb = new Float32Array(FA.length), gl = new Float32Array(FA.length), gr = new Float32Array(FA.length), gd = new Float32Array(FA.length), gt = new Int16Array(FA.length), pes = new Float32Array(40), gv = [];
    for (let q = 0; q < quadri.length; q += 4) {
      const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let k = 0; k < 4; k++) { const v = di[quadri[q + k]] * 3; for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], pf[v + j]); hi[j] = Math.max(hi[j], pf[v + j]); } }
      el.length = 0; for (const f of FA) { if (f.lo[0] > hi[0] || f.hi[0] < lo[0] || f.lo[1] > hi[1] || f.hi[1] < lo[1] || f.lo[2] > hi[2] || f.hi[2] < lo[2] || el.length > 39) continue; const o = el.length * 16; let m = 9; for (let k = 0; k < 4; k++) { const v = di[quadri[q + k]] * 3; m = Math.min(m, dentroFascio(f, pf[v], pf[v + 1], pf[v + 2], nf[v], nf[v + 1], nf[v + 2], val, o + k * 4)); } if (m < 1.7) el.push(f); }
      for (const [i0, i1, i2] of DUE) {
        const a = quadri[q + i0] * 2, b = quadri[q + i1] * 2, c = quadri[q + i2] * 2, ax = uv[a] * LATO, ay = uv[a + 1] * LATO, bx = uv[b] * LATO, by = uv[b + 1] * LATO, cx = uv[c] * LATO, cy = uv[c + 1] * LATO, D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(D) < 1e-9) continue;
        const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - .5)), x1 = Math.min(LATO - 1, Math.ceil(Math.max(ax, bx, cx) - .5)), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - .5)), y1 = Math.min(LATO - 1, Math.ceil(Math.max(ay, by, cy) - .5));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const X = x + .5 - ax, Y = y + .5 - ay, l1 = (X * (cy - ay) - (cx - ax) * Y) / D, l2 = ((bx - ax) * Y - X * (by - ay)) / D, l0 = 1 - l1 - l2; if (l0 < -.002 || l1 < -.002 || l2 < -.002) continue;
          const t = y * LATO + x; A.pieno[t] = 1; if (!el.length) { A.mus[t] = 255; H[t] = 0; HF[t] = 0; continue; }
          gv.length = 0;
          for (let j = 0; j < el.length; j++) {
            const o = j * 16, la = val[o + i0 * 4] * l0 + val[o + i1 * 4] * l1 + val[o + i2 * 4] * l2, ol = Math.max(0, val[o + i0 * 4 + 1] * l0 + val[o + i1 * 4 + 1] * l1 + val[o + i2 * 4 + 1] * l2), r = el[j].q > 2 ? Math.cbrt(Math.abs(la * la * la) + ol * ol * ol) : Math.sqrt(la * la + ol * ol); pes[j] = 0; if (r > 2.5) continue;
            const g = el[j].g; if (gv.indexOf(g) < 0) { gv.push(g); gs[g] = 0; gl[g] = 0; gb[g] = 9; } const p = pes[j] = Math.exp(-K * r); gs[g] += p; gl[g] += p * (val[o + i0 * 4 + 3] * l0 + val[o + i1 * 4 + 3] * l1 + val[o + i2 * 4 + 3] * l2) * 1000; if (r < gb[g]) { gb[g] = r; gt[g] = j; }
          }
          // chi si vede qui: fra i muscoli che coprono il punto quello più in superficie, a pari strato quello col bordo più lontano
          let w = -1, w2 = -1; for (const g of gv) { gl[g] /= gs[g]; gr[g] = -Math.log(gs[g]) / K; gd[g] = (1 - gr[g]) * gl[g]; }
          for (const g of gv) { if (w < 0) { w = g; continue; } const A1 = gd[g] > 0, B1 = gd[w] > 0, sg = el[gt[g]].so, sw = el[gt[w]].so; if (A1 !== B1 ? A1 : A1 && sg !== sw ? sg > sw : gr[g] < gr[w]) { w2 = w; w = g; } else if (w2 < 0 || gd[g] > gd[w2]) w2 = g; }
          if (w < 0) continue; if (gd[w] <= 0 && w2 >= 0 && el[gt[w2]].so < el[gt[w]].so && el[gt[w2]].m !== VUOTO) w = w2; // nel vuoto fra due strati si allunga quello sotto
          const f = el[gt[w]]; let U = gd[w], Us = gd[w], vic = 99, fam = false, ch = 0;
          for (const g of gv) { // il vuoto stretto fra due muscoli si chiude (non fra i blocchi dell'addome): U è il bordo di tutti insieme, Us quello che si vede di questo
            if (g === w) continue; const q = el[gt[g]], pa = q.p === f.p, vuoto = f.m === VUOTO || q.m === VUOTO, d = gd[g];
            if (!vuoto || d > U && f.m !== VUOTO) { const k = vuoto || f.q > 2 || q.q > 2 ? 0 : UNIONE; U = unione(U, d, k); if (quota > ch) ch = quota; if (q.so >= f.so) { Us = unione(Us, d, k); if (quota > ch) ch = quota; } }
            const v = q.so > f.so ? -d : q.so === f.so || gd[w] <= 0 ? (gr[g] - gr[w]) / 2 * gl[w] : 99; if (v < vic) { vic = Math.max(0, v); fam = pa; }
          }
          if (gd[w] > 0 ? U <= 0 : U < 1.6) continue; const fuori = gd[w] > 0 ? Math.max(Us, gd[w]) : U;
          // i tratti dello stesso gruppo si fondono: tendine, rilievo e fibre sono medie pesate
          let ve = 0, vr = 0, fi = 0, pt = 0; const lar = gl[w], min = pes[gt[w]] * .1;
          for (let j = 0; j < el.length; j++) {
            if (el[j].g !== w || pes[j] < min) continue; const q = el[j], p = pes[j], a0 = j * 16 + i0 * 4, a1 = j * 16 + i1 * 4, a2 = j * 16 + i2 * 4, lat = val[a0] * l0 + val[a1] * l1 + val[a2] * l2, lon = val[a0 + 2] * l0 + val[a1 + 2] * l1 + val[a2 + 2] * l2 + (q.q > 2 ? q.W : 0), la = (val[a0 + 3] * l0 + val[a1 + 3] * l1 + val[a2 + 3] * l2) * 1000;
            // fibre: corrono lungo il tratto e si stringono con lui; in quelle a penna partono oblique dal centro
            const u = q.pe ? Math.sqrt(lat * lat + .012) * la * Math.cos(q.pe) + lon * 1000 * Math.sin(Math.abs(q.pe)) * Math.sign(q.pe) : lat * q.W * 1000, z = q.id * 37.7, L = lon * 1000, n1 = rumore(u / 2.3 + z, L / 55, 1), n3 = rumore(u / 5.6 + z, L / 100, 2), n4 = rumore(u / 1.5 + z, L / 30, 3), pr = lon / q.L, pf = pr + (n3 - .5) * .1 + (n1 - .5) * .06;
            pt += p; fi += p * (.46 * n1 + .24 * n3 + .30 * n4); ve += p * (q.pe > .18 ? 1 - .62 * Math.exp(-lat * lat / .009) * liscio(.72, .3, pr) : 1) * (q.t0 > 0 ? liscio(q.t0 * .3, q.t0 * 1.5, pf) : 1) * (q.t1 > 0 ? liscio(q.t1 * .3, q.t1 * 1.5, 1 - pf) : 1);
            vr += p * (q.m === VUOTO ? q.t0 ? liscio(0, .12, pr) * liscio(0, .12, 1 - pr) : 1 : (q.t0 ? liscio(0, q.t0 * 1.3 + .02, pr) : 1) * (q.t1 ? liscio(0, q.t1 * 1.3 + .02, 1 - pr) : 1));
          }
          ve /= pt; vr /= pt; fi /= pt;
          const s = Math.min(fuori, vic), ss = Math.min(fuori, fam ? vic + .9 : vic), g = Math.min(1, s / (lar * .72)), gonfio = 1 - (1 - g) * (1 - g), so = Math.exp(-(ss * ss) / 6.5);
          A.mus[t] = f.nome; A.orlo[t] = Math.min(255, U * (1 + 3 * ch) * 20); A.solco[t] = 255 * (.5 * (1 - Math.exp(-ss / 3)) + .5 * gonfio); A.ventre[t] = ve * 255; A.fibra[t] = Math.min(255, Math.max(0, ((fi - .5) * 1.75 + .5) * 255)); H[t] = (f.h * gonfio - .9 * so) * (f.q > 2 ? .45 + .55 * vr : vr); HF[t] = (fi - .5) * ve * Math.min(1, s / 2.5);
        }
      }
    }
    A.H = H; A.HF = HF; return A;
  }
  // i bordi delle carte si allargano di qualche quadratino, così da lontano non si vede la cucitura
  function allarga(A) {
    const ok = A.pieno.slice(); let fr = []; for (let y = 1; y < LATO - 1; y++) for (let x = 1; x < LATO - 1; x++) { const t = y * LATO + x; if (!ok[t] && (ok[t - 1] || ok[t + 1] || ok[t - LATO] || ok[t + LATO])) fr.push(t); }
    const giri = []; for (let g = 0; g < 7; g++) { const da = fr.map(t => ok[t - 1] ? t - 1 : ok[t + 1] ? t + 1 : ok[t - LATO] ? t - LATO : t + LATO); giri.push([fr, da]); fr.forEach(t => { ok[t] = 1; }); const nu = []; fr.forEach(t => { for (const v of [t - 1, t + 1, t - LATO, t + LATO]) if (v > LATO && v < LATO * (LATO - 1) && v % LATO && v % LATO < LATO - 1 && !ok[v]) { ok[v] = 2; nu.push(v); } }); nu.forEach(t => { ok[t] = 0; }); fr = nu; }
    A.giri = giri;
  }
  const copia4 = (A, b) => { A.giri.forEach(([fr, da]) => { for (let i = 0; i < fr.length; i++) { const t = fr[i] * 4, d = da[i] * 4; b[t] = b[d]; b[t + 1] = b[d + 1]; b[t + 2] = b[d + 2]; b[t + 3] = b[d + 3]; } }); return b; };
  // le pendenze del rilievo e delle fibre, che piegano la luce: valgono per tutti gli esercizi
  function pieghe(A) {
    const { H, HF, pieno } = A, out = new Uint8Array(LATO * LATO * 4).fill(128);
    const pend = (V, t, d) => { const a = pieno[t - d], b = pieno[t + d]; return a && b ? (V[t + d] - V[t - d]) / 2 : b ? V[t + d] - V[t] : a ? V[t] - V[t - d] : 0; };
    for (let y = 1; y < LATO - 1; y++) for (let x = 1; x < LATO - 1; x++) { const t = y * LATO + x; if (!pieno[t]) continue; const o = t * 4; out[o] = 128 + Math.max(-127, Math.min(127, pend(H, t, 1) * 90)); out[o + 1] = 128 + Math.max(-127, Math.min(127, pend(H, t, LATO) * 90)); out[o + 2] = 128 + Math.max(-127, Math.min(127, pend(HF, t, 1) * 260)); out[o + 3] = 128 + Math.max(-127, Math.min(127, pend(HF, t, LATO) * 260)); }
    return copia4(A, out);
  }
  // i colori di un esercizio: quanto è acceso (muscoli che lavorano), quanto è carne (quelli che aiutano), il tono della fibra, quanto si è lontani dal solco
  function tinta(A, primi, aiuti) {
    const cl = new Uint8Array(256); NOMI_MUS.forEach((n, i) => { cl[i] = primi.indexOf(n) >= 0 ? 1 : aiuti.indexOf(n) >= 0 ? 2 : 0; }); const { mus, orlo, solco, ventre, fibra } = A, n = LATO * LATO, out = new Uint8Array(n * 4), OR = new Float32Array(256); for (let i = 0; i < 256; i++) OR[i] = liscio(.2, 2.4, i / 20);
    for (let t = 0; t < n; t++) { const c = cl[mus[t]], o = t * 4; if (c) { const m = OR[orlo[t]] * ventre[t]; out[o + c - 1] = m; out[o + 2] = fibra[t]; const k = Math.min(1, m / 120); out[o + 3] = 255 * (1 - k) + k * solco[t]; } else { out[o + 2] = 128; out[o + 3] = mus[t] === 255 ? 255 : 184 + .28 * solco[t]; } }
    for (let y = 958; y < 979; y++) for (let x = 990; x < 1011; x++) out[(y * LATO + x) * 4 + 3] = 96; // iride
    return copia4(A, out);
  }
  // quanto sporge ogni punto della maglia, per il profilo (metri)
  function sporgenze(M, A) { const out = new Float32Array(M.NF), k = new Uint8Array(M.NF), { di, uv } = M; for (let i = 0; i < di.length; i++) { const v = di[i]; if (k[v]) continue; k[v] = 1; const x = Math.min(LATO - 2, Math.max(1, Math.floor(uv[i * 2] * LATO))), y = Math.min(LATO - 2, Math.max(1, Math.floor(uv[i * 2 + 1] * LATO))), t = y * LATO + x; let s = 0, n = 0; for (const d of [0, 1, -1, LATO, -LATO]) if (A.pieno[t + d]) { s += A.H[t + d]; n++; } out[v] = n ? s / n / 1000 : 0; } return out; }

  // ---------- il film della pelle ----------
  // quanto le parti del corpo si fanno ombra fra loro: ogni pezzo è una capsula [terna della posa, da, a, raggio] in millimetri
  const CAPS = [[0, -55, -10, -5, 55, -10, -5, 100], [1, -40, 60, 10, 40, 60, 10, 88], [2, -70, 90, 10, 70, 90, 10, 106], [2, -80, 220, 10, 80, 220, 10, 92], [3, 0, 0, 0, 0, 100, 15, 50], [4, 0, 60, 25, 0, 80, 0, 82]];
  for (const l of [0, C.LATO3]) CAPS.push([6 + l, 0, -30, 0, 0, -265, 0, 41], [7 + l, 0, -10, 0, 0, -250, 0, 33], [8 + l, -12, -40, 0, -16, -105, 0, 34], [9 + l, 0, -70, 0, 0, -400, 0, 68], [10 + l, 0, -20, -10, 0, -390, -10, 45], [11 + l, 0, -40, -25, 0, -50, 130, 34]);
  function chiusura(M, po, P, NN, out) {
    const n = CAPS.length, K = new Float32Array(n * 8); CAPS.forEach((c, i) => { const f = po.F[c[0]], s = c[0] > 14 ? -1 : 1, a = C.va(f, [c[1] * s / 1000, c[2] / 1000, c[3] / 1000]), b = C.va(f, [c[4] * s / 1000, c[5] / 1000, c[6] / 1000]), o = i * 8; for (let k = 0; k < 3; k++) { K[o + k] = a[k]; K[o + 3 + k] = b[k] - a[k]; } K[o + 6] = c[7] / 1000; K[o + 7] = 1 / (K[o + 3] * K[o + 3] + K[o + 4] * K[o + 4] + K[o + 5] * K[o + 5] + 1e-9); });
    for (let v = 0; v < M.N; v++) {
      const w = v * 3, x = P[w], y = P[w + 1], z = P[w + 2], nx = NN[w], ny = NN[w + 1], nz = NN[w + 2]; let q = 1;
      for (let o = 0; o < n * 8; o += 8) { const px = x - K[o], py = y - K[o + 1], pz = z - K[o + 2]; let h = (px * K[o + 3] + py * K[o + 4] + pz * K[o + 5]) * K[o + 7]; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - K[o + 3] * h, dy = py - K[o + 4] * h, dz = pz - K[o + 5] * h, c = -(dx * nx + dy * ny + dz * nz); if (c <= 0) continue; const r = K[o + 6], l2 = dx * dx + dy * dy + dz * dz, l = Math.sqrt(l2), e = c / l * Math.min(1, r * r / l2); q *= 1 - .92 * e * Math.sqrt(e); }
      if (ny < 0) q *= 1 + ny * .55 * Math.exp(-Math.max(0, y) * 2.4); out[v] = q * M.luce[v] / 255;
    }
    return out;
  }
  // tutte le pose di un esercizio, nel formato della scheda grafica: posizione, luce, normale (12 byte a punto)
  function pose(M, lista) {
    const { nv, NF, N, di, so, si, sw, sp } = M, buf = new ArrayBuffer(lista.length * nv * 12), S = new Int16Array(buf), I = new Int32Array(buf), a = new Float32Array(N * 3), b = new Float32Array(N * 3), P = new Float32Array(NF * 3), NN = new Float32Array(NF * 3), ag = new Float32Array(N), af = new Float32Array(NF); let o = 0; const p = x => Math.round(x * 511) & 1023;
    for (const po of lista) {
      ossatura(M, C.leve(po), a); carne(M, a, b); fini(M, b, P); normali(M, P, NN); chiusura(M, po, P, NN, ag); for (let v = 0; v < NF; v++) { let q = 0; for (let k = so[v]; k < so[v + 1]; k++) q += ag[si[k]] * sw[k]; af[v] = q; }
      for (let i = 0; i < nv; i++, o += 6) { const v = di[i], w = v * 3, h = sp ? sp[v] : 0; for (let k = 0; k < 3; k++) S[o + k] = Math.max(-32767, Math.min(32767, Math.round((P[w + k] + NN[w + k] * h) * 8191.75))); S[o + 3] = Math.max(0, Math.min(1, af[v])) * 32767; I[o / 2 + 2] = p(NN[w]) | p(NN[w + 1]) << 10 | p(NN[w + 2]) << 20; }
    }
    return buf;
  }
  // tutto quello che serve una volta sola
  function fai() { const M = maglia(), A = anatomia(M); allarga(A); M.pieghe = pieghe(A); M.sp = sporgenze(M, A); M.A = A; A.H = A.HF = null; return M; }
  return { fai, pose, quat, ossatura, carne, anatomia, allarga, pieghe, tinta, sporgenze, NOMI_MUS, maglia, fini, normali, distendi, ternaPelle, liscio, LATO, FERMO };
}
