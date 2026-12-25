// fotografa le schermate: node vedi.js [crema|scura] [filtro]
const { apri } = require('./comune');
(async () => {
  const tema = process.argv[2] || 'crema', filtro = process.argv[3] || '';
  const a = await apri({ extra: { tema } }); const { page } = a, n = x => tema + '_' + x;
  const vuole = x => !filtro || x.includes(filtro);
  if (vuole('oggi')) await a.foto(n('01_oggi'), true);
  await a.pagina('Allenamento'); if (vuole('all')) await a.foto(n('02_allenamento'), true);
  await a.pagina('Corpo'); if (vuole('corpo')) await a.foto(n('03_corpo'), true);
  await a.pagina('Progressi'); if (vuole('prog')) await a.foto(n('04_progressi'), true);
  await a.pagina('Impostazioni'); if (vuole('imp')) await a.foto(n('05_impostazioni'), true);
  await a.pagina('Oggi');
  if (vuole('sed')) {
    await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await page.waitForTimeout(150);
    await a.foto(n('06_seduta'));
    await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await page.waitForTimeout(500); await a.foto(n('07_seduta_recupero'));
  }
  if (a.errori.length) console.log(a.errori.join('\n')); else console.log('nessun errore');
  await a.chiudi();
})();
