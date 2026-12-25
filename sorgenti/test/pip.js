// La finestrella vera, in Chrome vero (sotto Xvfb): video PiP con la strada del telefono
const { apri, vero, fine } = require('./comune');
const attesa = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const a = await apri({
    lancio: { executablePath: '/usr/bin/google-chrome', headless: false, args: ['--no-sandbox', '--window-size=900,900', '--window-position=0,0'], ignoreDefaultArgs: ['--mute-audio'] },
    contesto: { isMobile: false, hasTouch: true, viewport: { width: 390, height: 760 }, deviceScaleFactor: 1 },
    prima: async page => page.addInitScript(() => {
      try { delete window.documentPictureInPicture; Object.defineProperty(window, 'documentPictureInPicture', { value: undefined, configurable: true }); } catch (e) {}
      window._ms = {}; const o = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession); navigator.mediaSession.setActionHandler = (n, f) => { window._ms[n] = f; return o(n, f); };
    })
  });
  const { page } = a;
  await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await attesa(200);
  await page.locator('.dock-azioni .b-pieno').click({ position: { x: 26, y: 26 } }); await attesa(300);          // serie 1 fatta: parte il recupero
  const stato = () => page.evaluate(() => { const v = finestrella._video(); return { modo: finestrella.modo(), pip: !!document.pictureInPictureElement, pausa: v && v.paused, tempo: tempo.leggi().stato, sec: tempo.leggi().secondi, tot: tempo.leggi().totale, muto: v && v.muted, audio: v && v.srcObject ? v.srcObject.getAudioTracks().length : null, errore: finestrella.errore() }; });
  await page.locator('.tasto', { hasText: 'Stacca' }).click(); await attesa(900);
  let s = await stato(); console.log(JSON.stringify(s));
  vero('la finestrella si apre', s.modo === 'video' && s.pip, s);
  vero('il video è muto e senza audio', s.muto && s.audio === 0, s);
  // cosa vede davvero il video: un fotogramma
  const foto = async nome => { const u = await page.evaluate(async () => { const v = finestrella._video(), c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); return c.toDataURL('image/png'); }); require('fs').writeFileSync(__dirname + '/foto/pip_' + nome + '.png', Buffer.from(u.split(',')[1], 'base64')); };
  await foto('1_recupero_guida');
  await attesa(6200); await foto('2_recupero');
  const premi = n => page.evaluate(x => window._ms[x] && window._ms[x](), n);
  await premi('previoustrack'); await attesa(400); let s2 = await stato(); vero('⏮ allunga di 30 s', s2.tot === s.tot + 30, [s.tot, s2.tot]);
  await premi('pause'); await attesa(900); s2 = await stato(); vero('⏯ ferma il recupero e il video', s2.tempo === 'pausa' && s2.pausa === true, s2); await foto('3_pausa');
  const fermo = s2.sec; await attesa(1500); s2 = await stato(); vero('in pausa il tempo non scende', s2.sec === fermo, [fermo, s2.sec]);
  await premi('previoustrack'); await attesa(900); s2 = await stato(); vero('+30 s anche in pausa, e resta in pausa', s2.tempo === 'pausa' && s2.pausa === true && s2.sec === fermo + 30, s2);
  await premi('play'); await attesa(600); s2 = await stato(); vero('▶ riprende', s2.tempo === 'corre' && s2.pausa === false, s2);
  await premi('nexttrack'); await attesa(500); await foto('4_fatta'); await attesa(900); await foto('5_dopo_fatta');
  const log = await a.leggi('sched_massa_m1'); const v = log[5].mf_ven.esercizi[0]; vero('⏭ segna la serie 2', JSON.stringify(v.sets_done) === '[true,true]' && v.reps.length === 2, v);
  await attesa(700); await premi('nexttrack'); await premi('nexttrack'); await attesa(300);
  const v2 = (await a.leggi('sched_massa_m1'))[5].mf_ven.esercizi[0]; vero('due tocchi di fila valgono uno', v2.sets_done.filter(Boolean).length === 3, v2.sets_done);
  await page.evaluate(() => { tempo.avvia(1, ''); }); await attesa(1300); await foto('6_via'); await attesa(8200); await foto('7_serie');
  await page.evaluate(() => finestrella.chiudi()); await attesa(500); s = await stato(); vero('si chiude e smonta tutto', s.modo === null && !s.pip && s.pausa === null, s);
  vero('i tasti del telefono si liberano', await page.evaluate(() => ['play', 'pause', 'nexttrack', 'previoustrack'].every(k => window._ms[k] === null)));
  vero('nessun errore', a.errori.length === 0, a.errori);
  await a.chiudi(); fine('finestrella');
})().catch(e => { console.error(e); process.exit(1); });
