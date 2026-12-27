// I movimenti delle figure, senza schermo: mani, piedi, attrezzi, cavi ed equilibrio di ogni esercizio in 17 punti della corsa
const fs = require('fs'), path = require('path'), vm = require('vm'); const { vero, fine } = require('./comune');
const SRC = path.join(__dirname, '..', 'src'), FILE = fs.readdirSync(SRC).filter(f => /^(19_modello|2[0-4]_)/.test(f) && f !== '22_scena.js').sort();
vm.runInThisContext(FILE.map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n;Object.assign(globalThis,{MODELLO3,C:corpo3,A:attrezzi3,faiPelle3,moti3,MOTI,MOTO_DI,NOMI_FIGURA});');
const SOLO = process.argv[2] ? process.argv[2].split(',') : null;

const K = faiPelle3(C, MODELLO3), M = K.fai(), NF = M.NF, v3 = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];
const LL = ['spalla', 'braccio', 'braccio', 'avamb', 'avamb', 'mano', 'coscia', 'coscia', 'gamba', 'gamba', 'piede', 'punta'];
const parte = Array.from({ length: NF }, (_, v) => { let b = 0, w = 0; for (let k = M.so[v]; k < M.so[v + 1]; k++) if (M.sw[k] > w) { w = M.sw[k]; b = M.si[k]; } let l = 0; w = 0; for (let k = 0; k < 5; k++) if (M.pesi[b * 5 + k] > w) { w = M.pesi[b * 5 + k]; l = M.leve[b * 5 + k]; } return l < 5 ? ['bacino', 'lombi', 'torace', 'collo', 'testa'][l] : LL[(l - 5) % C.KL] || 'dita'; });
const MANO = parte.map(p => p === 'mano' || p === 'dita'), BRACCIO = parte.map((p, v) => MANO[v] || p === 'avamb');
const pelle = po => { const a = K.ossatura(M, C.leve(po), new Float32Array(M.pos.length)), P = K.fini(M, K.carne(M, a, new Float32Array(M.pos.length)), new Float32Array(NF * 3)), N = K.normali(M, P, new Float32Array(NF * 3)); for (let i = 0; i < P.length; i++) P[i] += N[i] * M.sp[i / 3 | 0]; return P; };

// quanto la pelle sta fuori da un'asta lungo x (negativo: ci entra). Se l'asse passa dentro il corpo conta di quanto va spostato per uscirne
function asta(P, t, [c, hl, r]) {
  const o = C.va(t, c), Y = new Float32Array(NF), Z = new Float32Array(NF), XX = new Float32Array(NF); let d = 9;
  for (let v = 0; v < NF; v++) { const x = P[v * 3] - o[0], y = P[v * 3 + 1] - o[1], z = P[v * 3 + 2] - o[2]; XX[v] = x * t.x[0] + y * t.x[1] + z * t.x[2]; Y[v] = x * t.y[0] + y * t.y[1] + z * t.y[2]; Z[v] = x * t.z[0] + y * t.z[1] + z * t.z[2]; if (!MANO[v] && Math.abs(XX[v]) <= hl) d = Math.min(d, Math.hypot(Y[v], Z[v])); }
  const T = []; for (let k = 0; k < M.tri.length; k += 3) { const a = M.di[M.tri[k]], b = M.di[M.tri[k + 1]], e = M.di[M.tri[k + 2]]; if (MANO[a] || MANO[b] || MANO[e] || Math.abs(XX[a]) > hl || Math.min(Y[a], Y[b], Y[e]) > .13 || Math.max(Y[a], Y[b], Y[e]) < -.13 || Math.min(Z[a], Z[b], Z[e]) > .13 || Math.max(Z[a], Z[b], Z[e]) < -.13) continue; T.push([Y[a], Z[a], Y[b], Z[b], Y[e], Z[e]]); }
  const dentro = (y, z) => T.some(([ay, az, by, bz, cy, cz]) => { const p = (by - ay) * (z - az) - (bz - az) * (y - ay), q = (cy - by) * (z - bz) - (cz - bz) * (y - by), s = (ay - cy) * (z - cz) - (az - cz) * (y - cy); return (p >= 0 && q >= 0 && s >= 0) || (p <= 0 && q <= 0 && s <= 0); });
  if (!dentro(0, 0)) return d - r; let m = .13; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; for (let q = .002; q < m; q += .002) if (!dentro(Math.cos(a) * q, Math.sin(a) * q)) { m = q; break; } } return -m - r;
}
// quanto il corpo entra in una scatola e in un disco di manubrio
const scatola = (P, t, [c, h, t2]) => { const q0 = t2 || C.terna([0, 0, 0]), f = { o: C.va(t, c), x: C.verso(t, q0.x), y: C.verso(t, q0.y), z: C.verso(t, q0.z) }; let m = -9; for (let v = 0; v < NF; v++) { const q = C.torna(f, v3(P, v)); m = Math.max(m, Math.min(h[0] - Math.abs(q[0]), h[1] - Math.abs(q[1]), h[2] - Math.abs(q[2]))); } return m; };
const disco = (P, t, [x, hl, r]) => { let m = -9; for (let v = 0; v < NF; v++) if (!MANO[v]) { const q = C.torna(t, v3(P, v)); m = Math.max(m, Math.min(hl - Math.abs(q[0] - x), r - Math.hypot(q[1], q[2]))); } return m; };
// quanto corde, cavi e maniglie entrano nel corpo (mani e avambracci a parte)
const FILI = { corda: [-.235, .0128], cavo: [1, .0036], maniglia: [.148, .010], manigliaV: [-.15, .010], gancio: [.07, .009] };
function filo(P, N, c) { const [L, R] = FILI[c.nome], a = c.t.o, b = C.piu(a, C.per(c.t.y, L)), ab = C.meno(b, a), l2 = C.sca(ab, ab); let d = 9, w = 0, q = null; for (let v = 0; v < NF; v++) { if (BRACCIO[v]) continue; const p = v3(P, v), t = Math.min(1, Math.max(0, C.sca(C.meno(p, a), ab) / l2)), e = C.lun(C.meno(p, C.piu(a, C.per(ab, t)))); if (e < d) { d = e; w = v; q = C.piu(a, C.per(ab, t)); } } return (d < .13 && C.sca(C.meno(q, v3(P, w)), v3(N, w)) < 0 ? -d : d) - R; } // più in là di 13 centimetri dalla pelle non può essere dentro

const MASSE = [['H', [0, 1715, 40], .081], ['T', [0, 1345, 5], .3], ['B', [0, 1010, 0], .197]]; for (const l of [1, -1]) MASSE.push(['b', [195 * l, 1310, 22], .028], ['a', [195 * l, 1030, 22], .016], ['m', [195 * l, 800, 22], .006], ['c', [112 * l, 780, -3], .1], ['g', [112 * l, 330, -8], .0465], ['p', [110 * l, 40, 40], .0145]);
const KG = { asta: 80, astaEZ: 30, manubrio: 18 }, IN_PIEDI = ['stacco', 'squat', 'frontSquat', 'staccoRumeno', 'calfBilanciere', 'calfManubri', 'lentoPiedi', 'alzateLaterali', 'rematoreBilanciere', 'curlEZ', 'martello', 'frenchManubrio'];
// dove le mani devono stare su ogni attrezzo: punto e verso, nella sua terna
const PRESE = { asta: () => [null, X1], sbarra: () => [[0, A.SBARRA, 0], X1], barraLat: () => [[0, -.045, 0], X1], astaEZ: l => [[.18 * l, -.0005, 0], [.907, .421 * l, 0]], manigliaV: l => [[.054 * l, -.15, 0], [0, 0, 1]] }, X1 = [1, 0, 0];

// ---------- attrezzi ----------
for (const n of A.NOMI.concat('panca:30', 'panca:55', 'panca:78', 'colonna:0.16:1.3', 'colonna:1.86:2')) { const f = A.forma(n), nv = f.v.length / 11; let mx = 0, nor = 0; for (const i of f.i) mx = Math.max(mx, i); for (let i = 0; i < nv; i++) nor = Math.max(nor, Math.abs(Math.hypot(f.v[i * 11 + 3], f.v[i * 11 + 4], f.v[i * 11 + 5]) - 1)); vero(n + ': forma sana', nv < 65536 && mx < nv && f.v.every(isFinite) && nor < 1e-3, [nv, mx, nor]); }

// ---------- destra e sinistra ----------
// la mano destra stringe come la sinistra: le stesse dita, specchiate (il pollice destro passava dentro l'asta)
{ const O = C.leve(moti3.quadro(MOTI.staccoRumeno, .5).po), w = 5 + 12; let e = 0; for (let i = 0; i < 15; i++) { const a = O[w + i], b = O[w + C.KL + i]; e = Math.max(e, Math.abs(a.o[0] + b.o[0]), Math.abs(a.o[1] - b.o[1]), Math.abs(a.o[2] - b.o[2]), Math.abs(a.y[0] + b.y[0]), Math.abs(a.y[1] - b.y[1])); } vero('la mano destra stringe come la sinistra', e < 1e-6, e); }

// ---------- movimenti ----------
vero('sono i 31 movimenti della scheda', Object.keys(MOTI).length === 31 && Object.keys(MOTO_DI).length === 35, [Object.keys(MOTI).length, Object.keys(MOTO_DI).length]);
vero('ogni esercizio ha un movimento che esiste, e nessuno resta senza esercizio', Object.values(MOTO_DI).every(m => MOTI[m]) && Object.keys(MOTI).every(m => Object.values(MOTO_DI).includes(m)));
{ const db = fs.readFileSync(path.join(SRC, '05_dati_esercizi.js'), 'utf8'), senza = Object.keys(MOTO_DI).filter(i => !/^mf_/.test(i) && !db.includes('"id": "' + i + '"')); vero('gli esercizi con la figura esistono nel database', !senza.length, senza); }
for (const [n, m] of Object.entries(MOTI)) {
  if (SOLO && !SOLO.includes(n)) continue;
  let manca = 0, ferro = [9, -9], basso = 9, dentro = [-9, ''], disc = -9, fili = 9, fuori = -9, piede = 0, salto = 0, mezzo = 0, polso = 0, gin = 0, gom = 0, presa = 0, corto = 9, pila = 9, prima = null; const P0 = {}, haBil = IN_PIEDI.includes(n);
  for (let k = 0; k <= 16; k++) {
    // quello che si vede fra due pose è la media: se è lontana dalla posa vera, lì qualcosa gira su sé stesso di colpo
    if (k) { const h = pelle(moti3.quadro(m, (k - .5) / 16).po), p1 = pelle(moti3.quadro(m, k / 16).po); for (let v = 0; v < NF; v++) if (parte[v] !== 'dita') { const i = v * 3; mezzo = Math.max(mezzo, Math.hypot((prima[i] + p1[i]) / 2 - h[i], (prima[i + 1] + p1[i + 1]) / 2 - h[i + 1], (prima[i + 2] + p1[i + 2]) / 2 - h[i + 2])); } }
    const q = moti3.quadro(m, k / 16), F = q.po.F, P = pelle(q.po), N = K.normali(M, P, new Float32Array(NF * 3)), cu = q.cose.some(c => c.nome === 'cuscinetto'); manca = Math.max(manca, q.po.manca); if (!P.every(isFinite)) manca = 9;
    for (let v = 0; v < NF; v++) basso = Math.min(basso, P[v * 3 + 1]);
    q.cose.forEach(c => {
      const so = A.solidi(c.nome) || {}, base = c.nome.split(':')[0];
      (so.cil || []).forEach(x => { if (/^asta/.test(base) && cu) return; const d = asta(P, c.t, x); if (/^asta|cuscinetto/.test(base)) ferro = [Math.min(ferro[0], d), Math.max(ferro[1], d)]; else if (-d > dentro[0]) dentro = [-d, c.nome]; }); (so.box || []).forEach(x => { const d = scatola(P, c.t, x); if (d > dentro[0]) dentro = [d, c.nome]; }); (so.dis || []).forEach(x => { disc = Math.max(disc, disco(P, c.t, x)); });
      if (FILI[base]) fili = Math.min(fili, filo(P, N, c)); if (base === 'cavo') corto = Math.min(corto, C.lun(c.t.y)); if (base === 'pila') { const co = q.cose.find(x => /olonna/.test(x.nome)), H = co.nome === 'latColonna' ? A.LAT.alta : co.nome === 'pulleyColonna' ? A.PULLEY.alta : +co.nome.split(':')[2]; pila = Math.min(pila, H - c.t.o[1] - A.PILA_ALTA); }
      if (PRESE[base]) for (const l of [1, -1]) { const h = moti3.inMano(q.po, l), [p, u] = PRESE[base](l), d = C.torna(c.t, h.o), uu = C.verso(c.t, u); presa = Math.max(presa, p ? Math.hypot(...(base === 'barraLat' || base === 'sbarra' ? [d[1] - p[1], d[2] - p[2]] : C.meno(d, p))) : Math.hypot(d[1], d[2]), Math.abs(Math.abs(C.sca(uu, h.x)) - 1) * .5); }
    });
    if (haBil) { let W = 0, z = 0; MASSE.forEach(([o, p, w]) => { W += w * 88; z += moti3.punto(F, o, p)[2] * w * 88; }); q.cose.forEach(c => { const w = KG[c.nome]; if (w) { W += w; z += c.t.o[2] * w; } }); const c = z / W, palla = F[C.osso('d', 1)].o[2], tallone = F[C.osso('p', 1)].o[2] - .05; fuori = Math.max(fuori, c - palla - .02, tallone - c); }
    // piedi a terra (o ginocchia, se è in ginocchio) sempre nello stesso posto
    if (q.p.gam.cav || n === 'crunchCavi') (n === 'crunchCavi' ? [10, 20] : [12, 22]).forEach(i => { if (!P0[i]) P0[i] = F[i].o; piede = Math.max(piede, C.lun(C.meno(F[i].o, P0[i]))); });
    for (const o of [0, C.LATO3]) polso = Math.max(polso, Math.acos(Math.min(1, C.sca(F[7 + o].y, F[8 + o].y))) / C.RAD);
    q.po.ang.forEach(a => { gin = Math.max(gin, a.gin); gom = Math.max(gom, a.gom); }); if (prima) for (let v = 0; v < P.length; v += 3) salto = Math.max(salto, Math.hypot(P[v] - prima[v], P[v + 1] - prima[v + 1], P[v + 2] - prima[v + 2])); prima = P;
  }
  vero(n + ': mani e piedi arrivano al loro posto', manca < .004, manca); vero(n + ': i piedi appoggiati non scivolano', piede < 1e-6, piede); vero(n + ': niente sotto il pavimento', basso > -.004, basso);
  vero(n + ': le mani sono sull\'attrezzo', presa < .004, presa); vero(n + ': ginocchia e gomiti piegano come si può', gin < 150 && gom < 156, [gin, gom]); vero(n + ': i polsi non si spezzano', polso < 82, polso); vero(n + ': niente scatti né braccia che si avvitano', salto < .16 && mezzo < .02, [salto, mezzo]);
  if (ferro[0] < 9) vero(n + ': il bilanciere non entra nel corpo', ferro[0] > -.02, ferro); if (['stacco', 'squat', 'frontSquat', 'staccoRumeno', 'hipThrust', 'calfBilanciere'].includes(n)) vero(n + ': e il corpo lo tiene davvero', ferro[1] < .03, ferro);
  if (dentro[0] > -9) vero(n + ': il corpo non entra negli attrezzi', dentro[0] < .016, dentro); if (disc > -9) vero(n + ': i manubri non entrano nel corpo', disc < .006, disc);
  if (fili < 9) vero(n + ': corde e cavi non tagliano il corpo', fili > -.012, fili); if (corto < 9) vero(n + ': il cavo resta teso, la pila sta nella colonna', corto > .03 && pila > .02, [corto, pila]);
  if (haBil) vero(n + ': sta in equilibrio, il peso fra tallone e avampiede', fuori <= 0, fuori);
  vero(n + ': tempi e muscoli scritti', m.tempi.length > 2 && m.tempi.every(t => t[0] && ['su', 'giu', 'alto', 'basso'].includes(t[1]) && t[2] > 0) && m.primi.concat(m.aiuti, m.tengono || []).every(x => K.NOMI_MUS.indexOf(x) >= 0 && NOMI_FIGURA[x]) && new Set(m.primi.concat(m.aiuti, m.tengono || [])).size === m.primi.length + m.aiuti.length + (m.tengono || []).length, [m.primi, m.aiuti, m.tengono]);
  // la corsa va avanti senza salti anche fra una fase e l'altra: ogni fase parte da dove finisce quella prima
  const T = moti3.durata(m); let s0 = moti3.fase(m, 0).s, sm = 0; for (let t = .01; t < T * 2; t += .01) { const s = moti3.fase(m, t).s; sm = Math.max(sm, Math.abs(s - s0)); s0 = s; } vero(n + ': la corsa non salta fra le fasi', sm < .03, sm);
  const f = moti3.film(n), g = new Int16Array(K.pose(M, f.pose)), c = K.tinta(M.A, m.primi, m.aiuti); let ar = 0; for (let t = 0; t < c.length; t += 4) if (c[t] > 120) ar++; vero(n + ': il film ha tutte le pose', g.length === f.pose.length * M.nv * 6 && f.pose.length === f.passi + 1 && f.largo > .8 && f.largo < 2 && f.raggio < 1.4, [g.length, f.largo, f.raggio]); vero(n + ': i muscoli in arancio si vedono', ar > 6000 && ar < 4e5, ar);
}
fine('moti');
