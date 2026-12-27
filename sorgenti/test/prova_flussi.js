// Flussi veri col dito: seduta intera, riepilogo, card, tabellone, tasto indietro, dieta, peso
const { apri, vero, fine } = require('./comune');
(async () => {
  const T0 = new Date('2026-12-25T17:00:00+01:00').getTime();
  let a = await apri({ adesso: T0 }); let { page } = a; const t = async ms => { await page.clock.runFor(ms || 200); await page.waitForTimeout(30); };
  const arancio = () => page.locator('.dock-azioni .b-pieno'), testo = async l => (await l.first().textContent() || '').trim();
  vero('Oggi propone la seduta del giorno', /Inizia PULL/.test(await testo(arancio())), await testo(arancio()));
  await arancio().click({ position: { x: 26, y: 26 } }); await t();
  // ---- tutta la seduta con il solo tasto arancio ----
  let giri = 0, serie = 0; const visti = [];
  while (giri++ < 60) {
    const x = await testo(arancio()); if (/Chiudi la seduta/.test(x)) break;
    if (/fatta|fatto|Fatta/.test(x)) serie++; else visti.push(x); await arancio().click({ position: { x: 26, y: 26 } }); await t(1700);
  }
  vero('20 serie e 6 cambi di esercizio', serie === 20 && visti.length === 6, [serie, visti.length]);
  await arancio().click({ position: { x: 26, y: 26 } }); await t();
  const log = (await a.leggi('sched_massa_m1'))[5].mf_ven, attese = [4, 3, 3, 2, 3, 3, 2];
  vero('seduta chiusa e tutte le serie salvate', log.completato === true && attese.every((n, i) => log.esercizi[i].sets_done.filter(Boolean).length === n && log.esercizi[i].kg !== '' && log.esercizi[i].reps.length === n), log);
  vero('riepilogo aperto', /tonnellate/.test(await testo(page.locator('.schermo'))) && await page.locator('.riga-conf').count() === 7, await testo(page.locator('.schermo')));
  const min = log.ts - log.startedAt; vero('la durata finisce con l\'ultima serie', min > 0 && log.ts <= await page.evaluate(() => Date.now()) && log.completato, [log.startedAt, log.ts]);
  vero('niente pillola dopo la chiusura', await page.locator('.viva').count() === 0); vero('recupero spento dopo la chiusura', (await a.leggi('activeTimer')) === null);
  await arancio().click({ position: { x: 26, y: 26 } }); await t(); vero('Fine torna a Oggi e propone la prossima', /Inizia LOWER B/.test(await testo(arancio())), await testo(arancio()));
  vero('la settimana segna 4 fatte', await page.locator('.giorno.fatta').count() === 4);
  await a.pagina('Allenamento'); vero('la mappa segna 24 sedute', await page.locator('.mp-c.fatta').count() === 24, await page.locator('.mp-c.fatta').count());

  // ---- seduta riaperta dal riepilogo ----
  await page.locator('.mp-c.fatta').last().click(); await t(); await arancio().click({ position: { x: 26, y: 26 } }); await t(); await page.locator('.dock-azioni .b', { hasText: 'Rivedi le serie' }).click(); await t();
  await page.locator('.passi button').nth(0).click(); await t(); vero('chiusa: il tasto la riapre, non segna serie', /Seduta chiusa/.test(await testo(page.locator('.dock-azioni .b.cresce'))), await testo(page.locator('.dock-azioni')));
  await page.locator('.serie').nth(1).click(); await t(); await page.evaluate(() => { const v = viva.vista(true), e = v.blocco.es[0]; window._da = parseInt(e.serie[1].rep, 10); }); for (let k = await page.evaluate(() => _da); k > 5; k--) { await page.locator('.rot-dito').nth(1).press('ArrowLeft'); } await t(700); vero('correggo una serie già fatta', (await a.leggi('sched_massa_m1'))[5].mf_ven.esercizi[0].reps[1] === '5');
  await page.locator('.tasti-aiuto .tasto').click(); await t(); vero('e la tolgo', (await a.leggi('sched_massa_m1'))[5].mf_ven.esercizi[0].sets_done[1] === false); await a.chiudi();

  // ---- pillola, card, tabellone, tasto indietro ----
  a = await apri({ adesso: T0 }); page = a.page; await arancio().click({ position: { x: 26, y: 26 } }); await t(); await page.locator('.tasto', { hasText: 'Esci' }).click(); await t(); vero('solo guardata: niente pillola', await page.locator('.viva').count() === 0);
  await arancio().click({ position: { x: 26, y: 26 } }); await t(); await arancio().click({ position: { x: 26, y: 26 } }); await t(1000); await page.goBack(); await t(); vero('indietro esce dalla seduta, la pillola resta', await page.locator('.viva-riga').count() === 1 && await page.locator('.dock-nav').count() === 1);
  const cifra = async () => [await testo(page.locator('.viva-riga b')), await page.evaluate(() => mmss(tempo.leggi().secondi))]; let c = await cifra(); vero('la pillola ha lo stesso numero dell\'orologio', c[0] === c[1], c);
  await a.pagina('Corpo'); vero('la pillola c\'è su tutte le pagine', await page.locator('.viva-riga').count() === 1); await page.locator('.viva-riga').click(); await t(400); vero('toccata, si apre la card', await page.locator('.viva-card').count() === 1);
  const pr = await page.evaluate(() => tempo.leggi().secondi); await page.locator('.viva .tasto', { hasText: 'secondi' }).click(); await t(50); vero('+30 dalla card', (await page.evaluate(() => tempo.leggi().secondi)) - pr >= 29);
  await page.locator('.viva .tasto', { hasText: 'Pausa' }).click(); await t(50); vero('pausa dalla card', (await page.evaluate(() => tempo.leggi().stato)) === 'pausa'); await t(1600);
  await page.locator('.viva .b-pieno').click(); await t(); vero('serie dalla card', (await a.leggi('sched_massa_m1'))[5].mf_ven.esercizi[0].sets_done.filter(Boolean).length === 2); await page.locator('.viva .tasto', { hasText: 'Annulla' }).click(); await t(); vero('annulla dalla card', (await a.leggi('sched_massa_m1'))[5].mf_ven.esercizi[0].sets_done.filter(Boolean).length === 1 && (await page.evaluate(() => tempo.leggi().stato)) === 'pausa');
  await page.goBack(); await t(400); vero('indietro richiude la card, non la pagina', await page.locator('.viva-riga').count() === 1 && /Peso/.test(await testo(page.locator('.sch-alto'))));
  await page.locator('.viva-riga').click(); await t(400); await page.locator('.viva .tasto', { hasText: 'Tabellone' }).click(); await t(); vero('tabellone aperto', await page.locator('.tabellone').count() === 1); await page.locator('.tabellone .tasto', { hasText: 'Riprendi' }).click(); await t(); await page.goBack(); await t(); vero('indietro chiude il tabellone', await page.locator('.tabellone').count() === 0);
  // ---- avanzi del tasto indietro ----
  await a.pagina('Oggi'); await t(); for (let i = 0; i < 3; i++) { await page.locator('.dock-azioni .b', { hasText: 'peso' }).click(); await t(); await page.locator('.finestra .b', { hasText: 'Annulla' }).click(); await t(); }
  await page.goBack(); await page.waitForTimeout(300); vero('un solo "indietro" salta gli avanzi', await page.evaluate(() => !!(history.state && history.state.vbBase)), await page.evaluate(() => history.state));

  // ---- riapertura dell'app a metà seduta ----
  await page.reload(); await page.waitForSelector('.dock-nav'); await t(); vero('riaperta l\'app: pillola e recupero ci sono ancora', await page.locator('.viva-riga').count() === 1 && (await page.evaluate(() => tempo.leggi().stato)) === 'corre', await page.evaluate(() => tempo.leggi()));
  vero('Oggi propone di riprenderla', /Riprendi PULL/.test(await testo(arancio())));
  // ---- chiudere prima della fine ----
  await arancio().click({ position: { x: 26, y: 26 } }); await t(); await page.locator('.tasto', { hasText: 'Elenco' }).click(); await t(); await page.locator('.finestra .b', { hasText: 'Chiudi la seduta' }).click(); await t(); vero('chiede conferma e dice quante restano', /Mancano 19 serie/.test(await testo(page.locator('.finestra'))), await testo(page.locator('.finestra'))); await page.locator('.finestra .b-pieno').click(); await t(); vero('chiusa prima della fine', (await a.leggi('sched_massa_m1'))[5].mf_ven.completato === true && /1\/20/.test(await testo(page.locator('.sch-piede'))), await testo(page.locator('.sch-piede'))); await arancio().click({ position: { x: 26, y: 26 } }); await t();

  // ---- peso e dieta ----
  await page.locator('.dock-azioni .b', { hasText: 'peso' }).click(); await t(); await page.locator('.finestra input').fill('81,1'); await page.locator('.finestra .b-pieno').click(); await t(); vero('peso salvato', (await a.leggi('peso'))[6].ven === '81.1', (await a.leggi('peso'))[6]);
  await a.pagina('Corpo'); await t(); await page.locator('.peso input').nth(5).fill('80,2'); await t(); vero('peso dalla fila dei giorni', (await a.leggi('peso'))[6].sab === '80.2');
  await a.pagina('Oggi'); await page.locator('.c-pasti').first().click(); await t(); await page.locator('.c-cibi input').first().fill('90'); await t(); vero('grammi salvati', (await a.leggi('custom_diets')).find(d => d.id === 'massa_on').meals[0].items[0].g == 90);
  vero('nessun errore', a.errori.length === 0, a.errori); await a.chiudi();
  fine('flussi');
})().catch(e => { console.error(e); process.exit(1); });
