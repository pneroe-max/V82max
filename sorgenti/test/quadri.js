// disegna i quadri della finestrella coi dati di una seduta a bilanciere, senza aprirla
const { apri } = require('./comune');
(async () => {
  const a = await apri(); const { page } = a;
  const u = await page.evaluate(() => {
    viva.apri('massa_m1', 'mf_sab', 5); viva.tieni(true);
    const st = getComputedStyle(document.documentElement), v = n => st.getPropertyValue(n).trim();
    const col = { schermo: v('--schermo'), testo: v('--sch-testo'), testo2: v('--sch-testo2'), linea: v('--sch-linea'), arancio: v('--arancio'), suArancio: v('--su-arancio'), giallo: v('--giallo') }; DISC.forEach(d => { const k = 'd' + String(d.kg).replace('.', '_'); col[k] = v('--' + k); });
    const W = 960, H = 600, f = document.createElement('canvas'); f.width = W * 3 + 40; f.height = H * 4 + 60; const c = f.getContext('2d'); c.fillStyle = '#777'; c.fillRect(0, 0, f.width, f.height);
    const T = (s, sec, tot, df) => ({ stato: s, secondi: sec, totale: tot, frazione: tot ? sec / tot : 0, nome: '', daFine: df || 0 });
    const vv = viva.vista(); const sup = vistaSeduta({ scheda: 'massa_m1', giorno: 'mf_lun', week: 6, cur: 6, scelte: null }), lungo = vistaSeduta({ scheda: 'massa_m1', giorno: 'mf_gio', week: 6, cur: 1, scelte: null });
    // superset di tre esercizi coi chili
    const d3 = JSON.parse(JSON.stringify(storage.get('custom_schedules')[0])), g3 = d3.days.find(x => x.id === 'mf_mar').exercises; [0, 1, 2].forEach(i => { g3[i] = Object.assign({}, typeof g3[i] === 'string' ? { ref: g3[i] } : g3[i], { sup: 'Z', sets: 4 }); }); d3.id = 'tre'; d3.storageKey = 'sched_tre'; salvaSchede([d3]); storage.set('sched_tre', { 6: { mf_mar: { esercizi: { 0: { kg: '102.5' }, 1: { kg: '82.5' }, 2: { kg: '72.5' } } } } }); const tre = vistaSeduta({ scheda: 'tre', giorno: 'mf_mar', week: 6, cur: 0, scelte: null });
    const q = [[quadro(vv, T('corre', 187, 210)), {}], [quadro(vv, T('corre', 8, 210)), {}], [quadro(vv, T('corre', 605, 610)), {}], [quadro(vv, T('fermo', 0, 0)), {}], [quadro(vv, T('finito', 0, 0, 2)), {}], [quadro(sup, T('fermo', 0, 0)), {}], [quadro(sup, T('corre', 45, 60)), {}], [quadro(lungo, T('corre', 120, 150)), { guida: true }], [quadro(lungo, T('fermo', 0, 0)), {}], [quadro(tre, T('fermo', 0, 0)), {}], [quadro(tre, T('corre', 45, 60)), {}], [quadro(tre, T('finito', 0, 0, 2)), {}]];
    q.forEach(([x, e], i) => { const t = document.createElement('canvas'); t.width = W; t.height = H; disegnaSchermo(t.getContext('2d'), W, H, x, col, e); c.drawImage(t, (i % 3) * (W + 20), Math.floor(i / 3) * (H + 20)); });
    return f.toDataURL('image/png');
  });
  require('fs').writeFileSync(__dirname + '/foto/quadri.png', Buffer.from(u.split(',')[1], 'base64'));
  if (a.errori.length) console.log(a.errori.join('\n')); await a.chiudi();
})();
