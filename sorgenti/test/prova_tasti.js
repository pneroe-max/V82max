// Vasche e tasti: quello che si tocca è un tasto e quello che si legge no, in ogni pagina; la settimana non spezza i nomi; il pasto che viene, minuto per minuto e a mezzanotte; la dieta
const { apri, vero, fine, seed } = require('./comune');
const T = s => new Date(s + '+01:00').getTime(), copia = x => JSON.parse(JSON.stringify(x));
(async () => {
  let a, p; const passa = async ms => { await p.clock.runFor(ms || 300); await p.waitForTimeout(60); };
  const nuovo = async (quando, o = {}) => { if (a) await a.chiudi(); a = await apri(Object.assign({ adesso: T(quando) }, o)); p = a.page; p.setDefaultTimeout(8000); await passa(500); return a; };

  // ---- il rilievo dice se si tocca ----
  const RILIEVO = () => {
    const vede = e => e.getBoundingClientRect().height > 0 && getComputedStyle(e).visibility === 'visible', detto = e => (e.className + ': ' + e.textContent).slice(0, 60), ombra = e => getComputedStyle(e).boxShadow;
    const tasti = [...document.querySelectorAll('button.tr, button.riga, button.giorno, .tasto-seduta, .tasto, .mp-c, .serie, .scelte button, .b-neutro, .b-pieno, .tr > button.t')].filter(e => vede(e) && !e.closest('.dock'));
    const lastre = [...document.querySelectorAll('.vasca > *, .celle > *, .tab > *, .tasti > *')].filter(e => vede(e) && e.tagName !== 'BUTTON');
    return { n: tasti.length, piatti: tasti.filter(e => !e.disabled && ombra(e) === 'none').map(detto), finti: lastre.filter(e => e.tabIndex >= 0 || getComputedStyle(e).cursor === 'pointer' || /0px 1px 0px 0px inset.*-2px 0px 0px inset/.test(ombra(e)) && !e.matches('.peso')).map(detto),
      larghi: [...document.querySelectorAll('.vasca, .celle, .tab, .tasti, .mappa, .scelte')].filter(e => vede(e) && !e.matches('.scelte') && e.scrollWidth > e.clientWidth + 1).map(detto) };
  };
  for (const tema of ['crema', 'scura']) {
    await nuovo('2027-01-02T12:46:00', { extra: { tema, avviso_chiesto: true } }); let n = 0;
    const guarda = async nome => { const r = await p.evaluate(RILIEVO); n += r.n; vero(tema + ' · ' + nome + ': ogni tasto ha il rilievo', r.piatti.length === 0, r.piatti); vero(tema + ' · ' + nome + ': quello che si legge soltanto non sembra un tasto', r.finti.length === 0, r.finti); vero(tema + ' · ' + nome + ': niente esce dalla vasca', r.larghi.length === 0, r.larghi); };
    await guarda('Oggi'); await p.locator('.c-pasti').first().click(); await passa(); await guarda('Dieta'); await p.evaluate(() => history.back()); await passa();
    for (const x of ['Allenamento', 'Corpo', 'Progressi']) { await a.pagina(x); await passa(); await guarda(x); }
    const imp = async s => { await p.evaluate(() => scrollTo(0, 0)); await passa(450); await p.locator('.scelte.pad button', { hasText: s }).click(); await passa(450); };
    await p.locator('.dock-nav button.solo-icona').click(); await passa(); await guarda('Impostazioni');
    for (const s of ['Schede', 'Diete']) { await imp(s); await p.locator('.pagina .tab button.tr').first().click(); await passa(450); await p.locator('.finestra .b', { hasText: 'Apri e modifica' }).click(); await passa(); vero(tema + ': si apre l\'editor di ' + s, await p.locator('.campo input').count() > 2); await guarda('editor ' + s); await p.evaluate(() => history.back()); await passa(450); }
    await a.pagina('Oggi'); await passa(); await p.locator('.giorno', { hasText: 'LOWER B' }).click(); await passa(900); await guarda('Seduta'); await p.locator('.tasto', { hasText: 'Elenco' }).click(); await passa(); await guarda('Elenco');
    vero(tema + ': tasti guardati', n > 120, n); vero(tema + ': nessun errore', a.errori.length === 0, a.errori);
  }

  // ---- premuto, scelto e col fuoco: si legge e si vede ----
  const CHIARO = () => {
    const rgb = c => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number), lum = c => { const f = rgb(c).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, k = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    window._k = k; window._fondo = e => { while (e) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)$|transparent/.test(c)) return c; e = e.parentElement; } return 'rgb(255,255,255)'; };
  };
  for (const tema of ['crema', 'scura']) {
    await nuovo('2027-01-02T12:46:00', { extra: { tema, avviso_chiesto: true } }); await p.evaluate(CHIARO);
    const premi = async sel => { await p.locator(sel).first().scrollIntoViewIfNeeded(); await passa(400); const b = await p.locator(sel).first().boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + 12); await p.mouse.down(); await p.waitForTimeout(60); const r = await p.evaluate(s => { const e = document.querySelector(s); return [...e.querySelectorAll('*')].concat(e).filter(x => [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(x => [x.textContent.slice(0, 20), +window._k(getComputedStyle(x).color, window._fondo(x)).toFixed(2)]).filter(x => x[1] < 4.5); }, sel); await p.mouse.move(2, 2); await p.mouse.up(); return r; };
    const col = async (dove, lista) => { for (const s of lista) { const r = await premi(s); vero(tema + ' · ' + dove + ': ' + s + ' premuto si legge', r.length === 0, r); } };
    // l'anello del fuoco sulle cose scure, scelte o fatte
    const anello = async sel => p.evaluate(s => { const e = document.querySelector(s); e.focus({ focusVisible: true }); const c = getComputedStyle(e); return [c.outlineStyle, +window._k(c.outlineColor, window._fondo(e.parentElement)).toFixed(2)]; }, sel);
    const fuoco = async (dove, lista) => { for (const s of lista) { const r = await anello(s); vero(tema + ' · ' + dove + ': anello del fuoco su ' + s, r[0] === 'solid' && r[1] >= 3, r); } };
    await col('Oggi', ['button.giorno.prossima', 'button.giorno.fatta', '.tasto-seduta', '.c-pasti.via', '.c-pasti.ora', '.tr.azione']); await fuoco('Oggi', ['button.giorno.fatta', 'button.giorno.prossima', '.c-pasti.ora']);
    await a.pagina('Allenamento'); await passa(); await col('Allenamento', ['.mp-c.fatta', '.mp-c.dafare']); await fuoco('Allenamento', ['.mp-c.fatta', '.mp-c[aria-pressed="true"]']);
    await a.pagina('Progressi'); await passa(); await col('Progressi', ['.tr.scelta', '.tab button.tr:not(.scelta)', '.scelte button[aria-pressed="true"]', '.scelte button[aria-pressed="false"]']); await fuoco('Progressi', ['.tr.scelta', '.scelte button[aria-pressed="true"]']);
  }

  // ---- la settimana: ogni nome sta nel suo tasto, a capo solo fra le parole, e la lucina non ci finisce sopra ----
  const SETTIMANA = () => {
    const male = [], tocca = (x, y) => x.left < y.right - .5 && y.left < x.right - .5 && x.top < y.bottom - .5 && y.top < x.bottom - .5;
    document.querySelectorAll('.giorno').forEach(g => {
      const b = g.querySelector('b'), led = g.querySelector('.led'), t = b.firstChild; let da = 0;
      b.textContent.split(' ').forEach(w => { const r = document.createRange(); r.setStart(t, da); r.setEnd(t, da + w.length); da += w.length + 1; const q = [...r.getClientRects()].filter(x => x.width > 0); if (q.length !== 1) male.push(w + ' spezzata'); const c = g.getBoundingClientRect(); if (q.some(x => x.right > c.right + .5)) male.push(w + ' esce'); if (led && q.some(x => tocca(x, led.getBoundingClientRect()))) male.push(w + ' sotto la lucina'); });
      if (b.scrollHeight > b.clientHeight + 1) male.push(b.textContent + ' tagliata'); if (led && tocca(g.querySelector('small').getBoundingClientRect(), led.getBoundingClientRect())) male.push(g.querySelector('small').textContent + ' sotto la lucina');
    });
    return male;
  };
  for (const [w, scala] of [[320, ''], [360, ''], [360, 'grande'], [390, ''], [412, ''], [412, 'grande'], [412, 'grandissima'], [600, '']]) {
    await nuovo('2027-01-02T12:46:00', { contesto: { viewport: { width: w, height: 834 } }, extra: { scala, avviso_chiesto: true } });
    const m = await p.evaluate(SETTIMANA); vero('settimana a ' + w + (scala ? ' ' + scala : ''), m.length === 0, m);
  }
  const base = seed({ adesso: T('2027-01-02T12:46:00') }).data, schede = f => { const s = copia(base.custom_schedules); f(s[0].days); return s; };
  for (const w of [360, 390, 412]) { await nuovo('2027-01-02T12:46:00', { contesto: { viewport: { width: w, height: 834 } }, extra: { avviso_chiesto: true, custom_schedules: schede(d => ['BRACCIA', 'SCHIENA', 'GIORNO A', 'SPALLE', 'GAMBE'].forEach((n, i) => { d[i].label = n; })) } }); const m = await p.evaluate(SETTIMANA); vero('nomi da sette lettere a ' + w, m.length === 0, m); }
  await nuovo('2027-01-02T12:46:00', { contesto: { viewport: { width: 412, height: 834 } }, extra: { avviso_chiesto: true, custom_schedules: schede(d => d.forEach((g, i) => { g.dayName = 'Allenamento ' + (i + 1); })) } }); { const m = await p.evaluate(SETTIMANA); vero('scheda importata coi giorni scritti lunghi', m.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), m); }
  await nuovo('2027-01-02T12:46:00', { extra: { avviso_chiesto: true } });
  vero('sette posti: cinque sedute e due riposi', await p.locator('.giorno').count() === 7 && await p.locator('.giorno.riposo').count() === 2 && await p.locator('button.giorno').count() === 5);
  vero('oggi è segnato a parole', (await p.locator('.giorno.oggi').textContent()).startsWith('OGGI') && await p.locator('.giorno.oggi').count() === 1, await p.locator('.giorno.oggi').allTextContents());
  vero('la voce dice giorno, seduta e stato', await p.locator('.giorno.oggi').getAttribute('aria-label') === 'SAB, oggi, LOWER B, da fare', await p.locator('.giorno.oggi').getAttribute('aria-label'));
  vero('tre fatte, una prossima', await p.locator('.giorno.fatta').count() === 3 && await p.locator('.giorno.prossima').count() === 1);
  await p.locator('.tasto-seduta').click(); await passa(700); vero('il tasto sotto apre la seduta che viene', /PULL/.test(await p.locator('.sch-alto').first().textContent()), await p.locator('.sch-alto').first().textContent());

  // ---- i numeri della seduta, con durate scritte in tutti i modi ----
  for (const [dur, atteso] of [['~65 min', '7 esercizi|20 serie|~65 min'], ['60-75 min', '7 esercizi|20 serie|60-75 min'], ["50'", '7 esercizi|20 serie|50 min'], ['1 h 10', '7 esercizi|20 serie|1 h 10'], ['', '7 esercizi|20 serie']]) {
    const s = copia(base.custom_schedules); s[0].days.find(d => d.label === 'PULL').dur = dur; await nuovo('2027-01-02T12:46:00', { extra: { custom_schedules: s, avviso_chiesto: true } });
    const t = (await p.locator('.ts-numeri > span').allTextContents()).join('|'); vero('durata «' + dur + '»', t === atteso, t);
  }
  vero('la riga dei muscoli si legge tutta', await p.evaluate(() => { const e = document.querySelector('.ts-nota'); return e.scrollWidth <= e.clientWidth + 1 && /oltre 10 rip$/.test(e.textContent); }));

  for (const w of [360, 412]) for (const dur of ['75 min (90 con riscaldamento)', "circa un'ora e un quarto"]) { await nuovo('2027-01-02T12:46:00', { contesto: { viewport: { width: w, height: 834 } }, extra: { avviso_chiesto: true, custom_schedules: schede(d => { d.find(x => x.label === 'PULL').dur = dur; }) } }); vero('durata a parole a ' + w + ': si legge tutta e la pagina resta larga uguale', await p.evaluate(d => { const e = document.querySelector('.ts-numeri .larga'); return !!e && e.textContent === d && e.scrollWidth <= e.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth && document.querySelector('.dock').getBoundingClientRect().right <= innerWidth; }, dur)); }

  // ---- i pasti, minuto per minuto ----
  const PASTI = () => ({ via: document.querySelectorAll('.c-pasti.via').length, ora: [...document.querySelectorAll('.c-pasti.ora .t')].map(e => e.firstChild.textContent + ' ' + e.lastChild.textContent).join(), tutti: document.querySelectorAll('.c-pasti').length, giorno: (document.querySelector('.giorno.oggi b') || {}).textContent, testa: document.querySelector('.sch-alto').lastChild.textContent });
  await nuovo('2027-01-02T05:00:10', { extra: { avviso_chiesto: true } }); let ora = T('2027-01-02T05:00:10');
  const alle = async q => { const t = T(q); await p.clock.fastForward(t - ora); ora = t; await p.waitForTimeout(80); return p.evaluate(PASTI); };
  for (const [q, via, prossimo] of [['05:00:20', 0, 'Colazione tra 45 min'], ['05:44:30', 0, 'Colazione tra 1 min'], ['05:45:20', 0, 'Colazione adesso'], ['05:46:20', 1, 'Spuntino tra 3 h 44 min'], ['08:30:30', 1, 'Spuntino tra 1 h'], ['12:46:20', 3, 'Pre-workout tra 2 h 44 min'], ['21:15:30', 5, 'Pre-nanna adesso'], ['21:16:30', 6, '']]) {
    const r = await alle('2027-01-02T' + q); vero('alle ' + q, r.via === via && r.ora === prossimo && r.tutti === 6, r);
  }
  { const r = await alle('2027-01-03T00:00:30'); vero('passata mezzanotte è domenica: riposo, cinque pasti, nessuno passato', r.giorno === 'riposo' && /^dom 3/.test(r.testa) && r.tutti === 5 && r.via === 0 && r.ora === 'Colazione tra 5 h 45 min', r); }
  { const r = await p.evaluate(async f => { Object.defineProperty(document, 'visibilityState', { get: () => 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); await new Promise(r => requestAnimationFrame(r)); return eval('(' + f + ')()'); }, PASTI.toString()); vero('tornando sull\'app si ridisegna e non si rompe', r.tutti === 5, r); }
  // in disordine, e uno senza ora: conta l'orologio, non l'elenco
  const diete = copia(base.custom_diets), on = diete.find(d => d.id === 'massa_on'); on.meals.reverse(); on.meals.find(m => m.name === 'Spuntino').time = '';
  await nuovo('2027-01-02T12:46:00', { extra: { custom_diets: diete, avviso_chiesto: true } }); { const r = await p.evaluate(PASTI); vero('pasti in disordine: il prossimo è quello giusto', r.ora === 'Pre-workout tra 2 h 44 min' && r.via === 2, r); }
  vero('chi non ha un\'ora non è né passato né prossimo', await p.locator('.c-pasti', { hasText: 'Spuntino' }).evaluate(e => e.className) === 'tr c-pasti', await p.locator('.c-pasti', { hasText: 'Spuntino' }).evaluate(e => e.className));

  // un pasto alle 24:00 è ancora da fare alle 22:30
  { const d2 = copia(base.custom_diets); d2.find(d => d.id === 'massa_on').meals.find(m => m.name === 'Pre-nanna').time = '24:00'; await nuovo('2027-01-02T22:30:00', { extra: { custom_diets: d2, avviso_chiesto: true } }); const r = await p.evaluate(PASTI); vero('il pasto delle 24:00 è il prossimo', r.ora === 'Pre-nanna tra 1 h 30 min' && r.via === 5, r); }
  // il totale non esce nemmeno a 320 con le scritte enormi
  await nuovo('2027-01-02T12:46:00', { contesto: { viewport: { width: 320, height: 700 } }, extra: { scala: 'grandissima', avviso_chiesto: true } }); vero('totale dei pasti a 320 con le scritte enormi', await p.evaluate(() => { const e = document.querySelector('.totale'), c = e.getBoundingClientRect(); return [...e.children].every(x => x.getBoundingClientRect().right <= c.right + .5) && document.documentElement.scrollWidth <= innerWidth; }));
  // mezzanotte mentre scrivi i grammi: la cifra dopo non finisce nella dieta di riposo
  await nuovo('2027-01-02T23:59:30', { extra: { avviso_chiesto: true } }); await p.locator('.c-pasti').first().click(); await passa(); await p.locator('.pozzo input').first().click(); const riposo = JSON.stringify((await a.leggi('custom_diets')).find(d => d.id === 'massa_off')); await p.clock.fastForward(45000); await p.waitForTimeout(80); await p.keyboard.type('9'); await passa();
  vero('mezzanotte mentre scrivi: la dieta di riposo non si tocca', /riposo/.test(await p.locator('.sch-alto').textContent()) && JSON.stringify((await a.leggi('custom_diets')).find(d => d.id === 'massa_off')) === riposo, await p.locator('.sch-alto').textContent());
  await nuovo('2027-01-02T23:59:30', { extra: { avviso_chiesto: true } }); await a.pagina('Corpo'); await passa(); const di = () => p.locator('.peso.oggi small').textContent(); vero('Corpo prima di mezzanotte', await di() === 'SAB'); await p.clock.fastForward(45000); await p.waitForTimeout(80); vero('e dopo', await di() === 'DOM', await di());

  // ---- file di scelte ed elenchi ----
  await nuovo('2027-01-02T12:46:00', { extra: { avviso_chiesto: true } }); await p.locator('.dock-nav button.solo-icona').click(); await passa();
  vero('le scelte scorrono solo di lato: il dito che parte da lì muove la pagina', await p.evaluate(() => [...document.querySelectorAll('.scelte')].every(s => getComputedStyle(s).overflowY === 'hidden' && getComputedStyle(s).overflowX === 'auto')));
  await p.locator('.scelte.pad button', { hasText: 'Esercizi' }).click(); await passa(); await p.locator('input[type=search]').fill('zzzz'); await passa(); vero('elenco vuoto: non resta una striscia', await p.evaluate(() => [...document.querySelectorAll('.celle')].every(e => e.children.length || e.getBoundingClientRect().height === 0)));
  for (const w of [360, 390]) { await nuovo('2027-01-02T12:46:00', { contesto: { viewport: { width: w, height: 834 } }, extra: { avviso_chiesto: true } }); await a.pagina('Progressi'); await passa(); await p.locator('.scelte button', { hasText: 'Volume' }).click(); await passa(); vero('otto settimane in fila a ' + w, await p.evaluate(() => { const s = [...document.querySelectorAll('.scelte')].pop(); return s.children.length === 8 && s.scrollWidth <= s.clientWidth; })); }

  // ---- la dieta: grammi nel pozzetto, kcal di ogni alimento, totale del pasto ----
  await nuovo('2027-01-02T12:46:00', { extra: { avviso_chiesto: true } });
  await p.locator('.tr.azione').click(); await passa(); vero('«Oggi è riposo» cambia i pasti', await p.locator('.c-pasti').count() === 5 && /Torna alla dieta automatica/.test(await p.locator('.tr.azione').textContent())); await p.locator('.tr.azione').click(); await passa(); vero('e si torna indietro', await p.locator('.c-pasti').count() === 6);
  await p.locator('.c-pasti').nth(1).click(); await passa();
  const conti = () => p.evaluate(() => [...document.querySelectorAll('.pasto')].map(s => ({ tot: parseInt(s.querySelector('strong').textContent.replace('.', ''), 10), somma: [...s.querySelectorAll('.c-cibi .n')].reduce((a, e) => a + parseInt(e.textContent.replace('.', ''), 10), 0), n: s.querySelectorAll('.c-cibi').length, viene: !!s.querySelector('.stato.ora'), nome: s.querySelector('b').textContent })));
  let c = await conti(); vero('le kcal degli alimenti fanno il totale del pasto', c.length === 6 && c.every(x => x.n > 0 && Math.abs(x.tot - x.somma) <= x.n), c); vero('il prossimo è segnato anche qui', c.filter(x => x.viene).map(x => x.nome).join() === 'Pre-workout', c.filter(x => x.viene));
  await p.locator('.pozzo span').first().click(); vero('toccando la «g» si scrive nei grammi', await p.evaluate(() => document.activeElement.matches('.pozzo input') && document.activeElement.value === '80'));
  await p.locator('.pozzo input').first().fill('160,5x'); await passa(); const d = await conti(); vero('grammi cambiati: cambiano alimento e pasto, e si salvano', d[0].tot - c[0].tot > 280 && (await a.leggi('custom_diets')).find(x => x.id === 'massa_on').meals[0].items[0].g === '160.5', [c[0], d[0], (await a.leggi('custom_diets')).find(x => x.id === 'massa_on').meals[0].items[0].g]);
  await p.locator('.pozzo input').first().fill(''); await passa(); vero('campo vuoto: zero, non un errore', (await conti())[0].somma === c[0].somma - 290 || Math.abs((await conti())[0].somma - (c[0].somma - 290)) <= 1, (await conti())[0]);
  vero('nessun errore', a.errori.length === 0, a.errori);
  await a.chiudi(); fine('tasti');
})().catch(e => { console.error(e); process.exit(1); });
