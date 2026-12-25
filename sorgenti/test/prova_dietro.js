// L'app dietro un'altra scheda. Con la finestrella: il tempo scorre, l'avviso arriva puntuale, nessun suono, i tasti lavorano.
// Senza finestrella: il battito sta in un Worker, quindi l'avviso arriva in tempo (il telefono può fermare tutto, il computer no).
const { vero, fine } = require('./comune'), { chrome } = require('./chrome');
(async () => {
  let c = await chrome(), { js, t, X, clic } = c;
  await clic(['.dock-azioni .b-pieno']); await t(300); await clic(['.dock-azioni .b-pieno']); await t(300); await clic(['.tasto', 'Stacca']); await t(1500); vero('finestrella aperta', await js(() => finestrella.modo()) === 'video', await js(() => [finestrella.modo(), finestrella.errore()]));
  await js(() => { window._d = []; tempo.ascolta(() => window._d.push(tempo.leggi().secondi)); const v = finestrella._video(); window._f = 0; const f = () => { window._f++; v.requestVideoFrameCallback(f); }; v.requestVideoFrameCallback(f); });
  await c.dietro(); vero('l\'app è davvero dietro', await js(() => document.visibilityState) === 'hidden', await js(() => document.visibilityState));
  await js(() => { window._d = []; window._f = 0; const t0 = Date.now(); window._q = 0; tempo.suFine(() => { window._q = Date.now() - t0; }); tempo.avvia(75); }); await t(4000);
  let m = await js(() => ({ d: window._d, f: window._f })); vero('da dietro il conto scende ogni secondo', [75, 74, 73, 72].every(s => m.d.includes(s)), m); vero('e la finestrella riceve i fotogrammi', m.f >= 3, m);
  await t(72500); const q = await js(() => window._q); vero('dopo 75 secondi dietro, fine puntuale (entro mezzo secondo)', q >= 75000 && q < 75500, q); m = await js(() => window._d.length); vero('senza buchi: 75 scatti', m >= 75, m);
  const avv = () => js(async () => (await (await navigator.serviceWorker.getRegistration()).getNotifications()).map(x => x.body)); let n = await avv(); vero('avviso arrivato', n.length === 1 && /Serie 2 di 4/.test(n[0]), n); vero('nessun suono con la finestrella aperta', await js(() => window._suoni) === 0);
  await t(500); X('foto', __dirname + '/foto/dietro.png'); const st = () => js(() => ({ f: viva.vista().serieFatte, t: tempo.leggi().stato, vis: document.visibilityState, v: finestrella._video().paused }));
  // l'avviso di Chrome copre la finestrella: prima si preme il suo tasto "Serie fatta"
  X('clic', 976, 862); await t(1700); let s = await st(); vero('"Serie fatta" premuto sull\'avviso: segna senza portare l\'app davanti', s.f === 2 && s.t === 'corre' && s.vis === 'hidden', s); n = await avv(); vero('l\'avviso si toglie', n.length === 0, n);
  const g = X('finestra').split(' ').map(Number), premi = async (px, py) => { X('muovi', g[0] + g[2] / 2 + 5, g[1] + g[3] * .3); await t(350); X('clic', g[0] + g[2] * px, g[1] + g[3] * py); await t(1300); return st(); };
  s = await premi(.909, .743); vero('⏭ premuto da dietro: altra serie, app ancora dietro', s.f === 3 && s.t === 'corre' && s.vis === 'hidden', s); s = await premi(.5, .417); vero('⏸ da dietro', s.t === 'pausa' && s.v, s); s = await premi(.5, .417); vero('▶ da dietro', s.t === 'corre' && !s.v, s); await c.chiudi();
  // ---- senza finestrella ----
  c = await chrome(); ({ js, t, clic } = c); await t(12000); await clic(['.dock-azioni .b-pieno']); await t(300); await clic(['.dock-azioni .b-pieno']); await t(300); await js(() => { window._t0 = Date.now(); tempo.avvia(75); }); await c.stacca(); await c.dietro(); await t(77500); await c.riattacca();
  m = await js(() => window._mostrati.map(x => (x[0] - window._t0) / 1000)); vero('senza finestrella, app dietro da 75 secondi: avviso entro un secondo', m.length === 1 && m[0] >= 75 && m[0] < 76, m); await c.chiudi();
  fine('app dietro'); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
