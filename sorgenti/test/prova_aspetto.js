// Aspetto: contrasto di ogni scritta nei due temi, niente che esce di lato, tasti abbastanza grandi, focus blur
const { apri, vero, fine } = require('./comune');
const MISURA = () => {
  // quello che è sfumato via (barra raccolta, schermo stretto) non conta
  const vede = e => { while (e && e.nodeType === 1) { const s = getComputedStyle(e); if (s.visibility === 'hidden' || parseFloat(s.opacity) < .15) return false; e = e.parentElement; } return true; };
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = c => { const f = c.slice(0, 3).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const sopra = (a, b) => { const k = a[3]; return [0, 1, 2].map(i => a[i] * k + b[i] * (1 - k)).concat(1); };
  const male = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n = 0;
  while (w.nextNode()) {
    const t = w.currentNode, e = t.parentElement; if (!t.textContent.trim() || !e || e.closest('script,style,.nascosto,[aria-hidden="true"]') || !vede(e)) continue;
    const r = document.createRange(); r.selectNodeContents(t); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; const st = getComputedStyle(e); if (st.visibility === 'hidden' || st.opacity === '0') continue;
    const spento = !!e.closest(':disabled'); const pila = []; let p = e; while (p) { const s = getComputedStyle(p); let c = rgba(s.backgroundColor); if (p.classList.contains('dock-in')) c = rgba(getComputedStyle(p.querySelector('.dock-fondo')).backgroundColor); /* il fondo della barra è un pezzo a parte */ const g = s.backgroundImage; if (/gradient/.test(g)) { const cs = (g.match(/rgba?\([^)]+\)/g) || []).map(rgba); if (cs.length) c = p.classList.contains('mp-c') ? cs[cs.length - 1] : cs.sort((x, y) => lum(y) - lum(x))[lum(rgba(st.color)) > .4 ? 0 : cs.length - 1]; } pila.push(c); if (c[3] === 1) break; p = p.parentElement; }
    let f = [242, 237, 229, 1]; pila.reverse().forEach(c => { f = sopra(c, f); }); const col = sopra(rgba(st.color), f), a = lum(col), z = lum(f), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); const px = parseFloat(st.fontSize), grande = px >= 24 || (px >= 18.66 && +st.fontWeight >= 700); n++;
    if (k < (spento ? 3 : grande ? 3 : 4.5)) male.push(t.textContent.trim().slice(0, 30) + ' ' + k.toFixed(2) + ' (' + (e.className && e.className.baseVal === undefined ? e.className : e.tagName) + ')');
  }
  // cose che escono di lato, e tasti troppo piccoli per il dito
  const L = document.documentElement.clientWidth, fuori = [], piccoli = [];
  document.querySelectorAll('body *').forEach(e => { if (e.closest('.scelte,.striscia-tasti,.nascosto,.fin-nascosta,svg') || !vede(e)) return; const b = e.getBoundingClientRect(); if (b.width && (b.right > L + 1 || b.left < -1)) { let p = e.parentElement; while (p && p !== document.body) { if (getComputedStyle(p).overflowX === 'hidden' && p.getBoundingClientRect().right <= L + 1) return; p = p.parentElement; } } if (b.width && (b.right > L + 1 || b.left < -1)) fuori.push((e.className || e.tagName) + ' ' + Math.round(b.left) + '–' + Math.round(b.right)); });
  document.querySelectorAll('button,input,a').forEach(e => { if (e.closest('.nascosto') || e.classList.contains('nascosto') || e.type === 'file') return; const lab = e.closest('label'), b = (lab && e.tagName === 'INPUT' ? lab : e).getBoundingClientRect(); if (b.width && (b.height < 36 || b.width < 26) && !e.closest('.passi')) piccoli.push((e.getAttribute('aria-label') || e.textContent || e.className).slice(0, 26) + ' ' + Math.round(b.width) + '×' + Math.round(b.height)); });
  return { n, male: Array.from(new Set(male)), fuori: fuori.slice(0, 5), piccoli: Array.from(new Set(piccoli)).slice(0, 8), scorre: document.documentElement.scrollWidth > L + 1 };
};
(async () => {
  const giro = async (tema, larg, scala) => {
    const a = await apri({ extra: { tema, scala: scala || '' }, contesto: { viewport: { width: larg, height: 780 } } }), { page } = a, dove = tema + ' ' + larg + (scala ? ' ' + scala : ''); let tot = 0; const t = ms => page.waitForTimeout(ms || 120);
    const guarda = async nome => { await t(330); const m = await page.evaluate(MISURA); tot += m.n; vero(dove + ' · ' + nome + ' · contrasto', m.male.length === 0, m.male); vero(dove + ' · ' + nome + ' · niente esce di lato', !m.scorre && m.fuori.length === 0, m.fuori); vero(dove + ' · ' + nome + ' · tasti per il dito', m.piccoli.length === 0, m.piccoli); };
    await guarda('oggi'); for (const p of ['Allenamento', 'Corpo', 'Progressi', 'Impostazioni']) { await a.pagina(p); await guarda(p); }
    for (const s of ['Schede', 'Diete', 'Consegne', 'Esercizi', 'Dischi', 'Tecniche', 'Backup']) { await page.locator('.scelte.pad button', { hasText: s }).click(); await guarda(s); }
    for (const [pg, ss] of [['Corpo', ['Misure', 'Calorie', 'Recupero']], ['Progressi', ['Volume', 'Stalli', 'Storico']]]) for (const s of ss) { await a.pagina(pg); await page.locator('.scelte.schede button', { hasText: s }).click(); await guarda(s); }
    await a.pagina('Oggi'); await page.locator('.c-pasti').first().click(); await guarda('dieta'); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await guarda('spesa'); await page.keyboard.press('Escape'); await page.locator('.dock-azioni .b-icona').first().click(); await t();
    await page.locator('.giorno', { hasText: 'LOWER B' }).click(); await guarda('seduta'); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await guarda('recupero'); await page.evaluate(() => tempo.avvia(8)); await guarda('ultimi secondi'); await page.evaluate(() => tempo.avvia(1)); await t(1300); await guarda('via');
    await page.evaluate(() => tempo.avvia(200)); await page.evaluate(() => tempo.pausa()); await guarda('pausa'); await page.locator('.tasto', { hasText: 'Tabell' }).click(); await guarda('tabellone in pausa'); await page.evaluate(() => tempo.riprendi()); await guarda('tabellone'); await page.evaluate(() => tempo.avvia(1)); await t(1300); await guarda('tabellone via'); await page.evaluate(() => tempo.ferma()); await guarda('tabellone carico'); await page.evaluate(() => tempo.avvia(150)); await page.locator('.tabellone .tasto', { hasText: 'Chiudi' }).click(); await t();
    await page.locator('.tasto', { hasText: 'Elenco' }).click(); await guarda('elenco'); await page.keyboard.press('Escape'); await page.locator('.tasto', { hasText: 'Esci' }).click(); await guarda('pillola'); await page.locator('.viva-riga').click(); await guarda('card'); await page.evaluate(() => tempo.avvia(1)); await t(1300); await guarda('card via'); await page.goBack(); await guarda('pillola via');
    await a.pagina('Allenamento'); await page.locator('.mp-c.fatta').nth(7).click(); await guarda('mappa scelta'); await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await guarda('riepilogo');
    vero(dove + ' · nessun errore', a.errori.length === 0, a.errori); await a.chiudi(); return tot;
  };
  let tot = 0; for (const [t, l, s] of [['crema', 390], ['scura', 390], ['crema', 360], ['crema', 320, 'grande'], ['scura', 412, 'grandissima']]) tot += await giro(t, l, s); console.log('scritte misurate: ' + tot);
  fine('aspetto');
})().catch(e => { console.error(e); process.exit(1); });
