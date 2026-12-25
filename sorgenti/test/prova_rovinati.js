// Dati rovinati: l'app parte lo stesso, le pagine si aprono, si salva una scheda e si rimette in uso un blocco
const { apri, vero, fine, seed } = require('./comune'); const J = x => JSON.stringify(x);
const S = seed({}).data, M1 = S.custom_schedules[0], E = S.sched_massa_m1[4].mf_ven.esercizi, reg = f => { const L = JSON.parse(J(S.sched_massa_m1)); f(L); return { sched_massa_m1: L }; }, arch = x => ({ archivio: [Object.assign({ id: 'x', programma: 'M1', storageKey: 'sched_massa_m1' }, x)] });
const casi = {
  'registro nullo': { sched_massa_m1: null }, 'registro in fila': { sched_massa_m1: [] }, 'settimana nulla': reg(L => { L[3] = null; }), 'giorno nullo': reg(L => { L[3].mf_ven = null; }), 'esercizi mancante': reg(L => { delete L[3].mf_ven.esercizi; }), 'esercizi nullo': reg(L => { L[3].mf_ven.esercizi = null; }), 'esercizio vuoto': reg(L => { L[3].mf_ven.esercizi[1] = {}; }), 'esercizio numero': reg(L => { L[3].mf_ven.esercizi[1] = 5; }), 'chiave non numerica': reg(L => { L[3].mf_ven.esercizi.note = 'x'; }),
  'archivio senza registro': arch({}), 'archivio con registro nullo': arch({ log: null }), 'archivio con settimana nulla': arch({ log: { 1: null, 2: { mf_ven: { esercizi: E } } } }),
  'sostituzioni strane': { swaps: { senzabarre: 'x', 'sched_massa_m1|mf_ven|1': null } }, 'scheda senza un giorno del registro': { custom_schedules: [Object.assign({}, M1, { days: M1.days.filter(d => d.id !== 'mf_ven') })] }, 'scheda senza giorni': { custom_schedules: [{ id: 'rotta', name: 'Rotta' }, M1] }, 'seduta in corso a metà': { seduta_viva: { ts: Date.now() } }, 'recupero strano': { activeTimer: { startedAt: 'ieri', totalSeconds: -5 } }
};
(async () => {
  for (const [nome, extra] of Object.entries(casi)) {
    const a = await apri({ extra }).catch(() => null); if (!a) { vero(nome + ': l\'app parte', false); continue; }
    const { page } = a; let ok = true; for (const p of ['Allenamento', 'Corpo', 'Progressi', 'Oggi']) { if (!await page.locator('.dock-nav button', { hasText: p }).count()) { ok = false; break; } await a.pagina(p); }
    const r = await page.evaluate(() => { const o = {}; try { const s = JSON.parse(JSON.stringify((storage.get('custom_schedules') || []).find(x => x && x.id === 'massa_m1'))), g = (s.days.find(d => d.id === 'mf_ven') || s.days[0]).exercises; g.unshift(g.pop()); o.salva = salvaSchede([s]); } catch (e) { o.salva = 'ERRORE ' + e.message; } try { const b = (storage.get('archivio') || [])[0]; o.uso = b ? rimettiInUso(b) : true; } catch (e) { o.uso = 'ERRORE ' + e.message; } return o; });
    vero(nome + ': parte, apre le pagine, salva e rimette in uso', ok && r.salva === true && r.uso === true && a.errori.length === 0, [ok, r, a.errori.slice(0, 1)]); await a.chiudi();
  }
  fine('dati rovinati'); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
