// I movimenti della scheda, senza schermo: mani, piedi, attrezzi, cavi ed equilibrio di ogni esercizio in 17 punti della corsa. Tutti gli altri stanno in prova_moti_tutti
const fs = require('fs'), path = require('path'); const { vero, fine } = require('./comune'), { SRC, K, M, NF, v3, parte, MANO, BRACCIO, pelle, asta, scatola, disco, FILI, filo, MASSE, KG, IN_PIEDI, PRESE, X1, schiaccia } = require('./conti3d');
const SOLO = process.argv[2] ? process.argv[2].split(',') : null, SCHEDA = Array.from(new Set(Object.values(MOTO_DI)));

// ---------- attrezzi ----------
for (const n of A.NOMI.concat('panca:30', 'panca:55', 'panca:78', 'colonna:0.16:1.3', 'colonna:1.86:2')) { const f = A.forma(n), nv = f.v.length / 11; let mx = 0, nor = 0; for (const i of f.i) mx = Math.max(mx, i); for (let i = 0; i < nv; i++) nor = Math.max(nor, Math.abs(Math.hypot(f.v[i * 11 + 3], f.v[i * 11 + 4], f.v[i * 11 + 5]) - 1)); vero(n + ': forma sana', nv < 65536 && mx < nv && f.v.every(isFinite) && nor < 1e-3, [nv, mx, nor]); }

// ---------- destra e sinistra ----------
// la mano destra stringe come la sinistra: le stesse dita, specchiate (il pollice destro passava dentro l'asta)
{ const O = C.leve(moti3.quadro(MOTI.staccoRumeno, .5).po), w = 5 + 12; let e = 0; for (let i = 0; i < 15; i++) { const a = O[w + i], b = O[w + C.KL + i]; e = Math.max(e, Math.abs(a.o[0] + b.o[0]), Math.abs(a.o[1] - b.o[1]), Math.abs(a.o[2] - b.o[2]), Math.abs(a.y[0] + b.y[0]), Math.abs(a.y[1] - b.y[1])); } vero('la mano destra stringe come la sinistra', e < 1e-6, e); }

// ---------- movimenti ----------
vero('i 31 movimenti della scheda ci sono tutti', SCHEDA.length === 31 && SCHEDA.every(m => MOTI[m]), SCHEDA.filter(m => !MOTI[m]));
{ const db = fs.readFileSync(path.join(SRC, '05_dati_esercizi.js'), 'utf8'), senza = Object.keys(MOTO_DI).filter(i => !/^(mf|sl)_/.test(i) && !db.includes('"id": "' + i + '"')); vero('gli esercizi con la figura esistono nel database', !senza.length, senza); }
for (const n of SCHEDA) {
  const m = MOTI[n]; if (SOLO && !SOLO.includes(n)) continue;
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
      if (PRESE[base]) for (const l of [1, -1]) { const h = moti3.inMano(q.po, l), d = C.torna(c.t, h.o), [p, u] = PRESE[base](l, d[0]), uu = C.verso(c.t, u); presa = Math.max(presa, p ? Math.hypot(...(base === 'barraLat' || base === 'sbarra' ? [d[1] - p[1], d[2] - p[2]] : C.meno(d, p))) : Math.hypot(d[1], d[2]), Math.abs(Math.abs(C.sca(uu, h.x)) - 1) * .5); }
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
  const f = moti3.film(n), g = new Int16Array(K.pose(M, f.pose)), c = K.tinta(M.A, m.primi, m.aiuti); let ar = 0; for (let t = 0; t < c.length; t += 4) if (c[t] > 120) ar++; if (f.cose.length) { const [q, chi] = schiaccia(f); vero(n + ': gli attrezzi non si schiacciano fra due pose', q > .8, [q, chi]); } vero(n + ': il film ha tutte le pose', g.length === f.pose.length * M.nv * 6 && f.pose.length === f.passi + 1 && f.largo > .8 && f.largo < 2 && f.raggio < 1.4, [g.length, f.largo, f.raggio]); vero(n + ': i muscoli in arancio si vedono', ar > 6000 && ar < 4e5, ar);
}
fine('moti');
