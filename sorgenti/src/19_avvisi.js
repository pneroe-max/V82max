// ============================================================
// AVVISI — cosa succede quando il recupero finisce.
// App davanti: suono e vibrazione. Finestrella aperta: niente suono
// (fermerebbe la musica), lampeggia lei. App dietro: avviso del
// telefono, con "Serie fatta" e "+30 s" già lì.
// ============================================================
const avvisi = (() => {
  const TAG = 'v8-recupero';
  const puo = () => 'Notification' in window && 'serviceWorker' in navigator;
  const permesso = () => puo() ? Notification.permission : 'manca';
  const acceso = () => storage.get('avviso_recupero') === true && permesso() === 'granted';
  const registro = () => navigator.serviceWorker.getRegistration().then(r => r || null).catch(() => null);

  // chiede il permesso: va chiamata da un tocco
  async function accendi() {
    if (!puo()) return 'manca';
    let p = Notification.permission;
    if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = Notification.permission; } }
    storage.set('avviso_recupero', p === 'granted');
    return p;
  }
  const spegni = () => { storage.set('avviso_recupero', false); togli(); };
  async function togli() {
    if (permesso() !== 'granted') return;
    const r = await registro(); if (!r || !r.getNotifications) return;
    try { (await r.getNotifications({ tag: TAG })).forEach(n => n.close()); } catch (e) {}
  }
  async function manda(titolo, testo, prova, quando) {
    if (permesso() !== 'granted') return false;
    const r = await registro(); if (!r) return false;
    try {
      await r.showNotification(titolo, {
        body: testo, tag: TAG, renotify: true, vibrate: [220, 90, 220, 90, 420], icon: 'icona-192.png', badge: 'badge-96.png', lang: 'it', timestamp: quando || Date.now(),
        data: { prova: !!prova }, actions: prova ? [] : [{ action: 'fatta', title: 'Serie fatta' }, { action: 'piu30', title: '+30 s' }]
      });
      return true;
    } catch (e) { return false; }
  }
  function suona() {
    if (storage.get('soundEnabled') === false) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), t0 = ctx.currentTime;
      [0, 0.18, 0.36].forEach((d, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g); g.connect(ctx.destination);
        o.frequency.value = i === 2 ? 1175 : 880; g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.3, t0 + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.15);
        o.start(t0 + d); o.stop(t0 + d + 0.16);
      });
      setTimeout(() => { try { ctx.close(); } catch (e) {} }, 900);
    } catch (e) {}
  }
  function fine({ ritardo, quando }) {
    const davanti = document.visibilityState === 'visible';
    // il telefono può addormentare l'app: davanti un suono in ritardo è un falso allarme, dietro l'avviso serve ancora per qualche minuto
    if (ritardo > (davanti ? 15 : 300)) return;
    if (davanti && !finestrella.aperta()) suona();
    if (davanti) { vibra([200, 100, 200]); return; }
    if (!acceso()) return;
    const q = quadro(viva.vista(), tempo.leggi());
    manda('Recupero finito' + (ritardo > 15 ? ' da ' + mmss(Math.round(ritardo)) : ''), q.fase === 'niente' ? 'Via con la prossima serie' : (q.quale || q.serie) + ' · ' + q.nome + '\n' + q.carico, false, quando);
  }
  tempo.suFine(fine);
  // l'avviso sparisce quando riparte un recupero o quando torni sull'app
  // (anche dopo l'ultima serie, quando non ne riparte nessuno)
  let stato = tempo.leggi().stato;
  tempo.ascolta(() => { const s = tempo.leggi().stato; if (s !== stato && (s === 'corre' || stato === 'finito')) togli(); stato = s; });
  const guarda = () => { if (document.visibilityState === 'visible') togli(); };
  document.addEventListener('visibilitychange', guarda);
  guarda(); // riaperta dall'icona: l'avviso di prima non serve più
  // tasti premuti sull'avviso: arrivano dal service worker con l'ora del tocco
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
    const d = e.data || {}; if (d.tipo !== 'AZIONE') return;
    azioneDaFuori(d.azione, d.quando);
  });
  // aperta da un avviso con l'app chiusa: l'azione arriva nell'indirizzo, vale una volta sola e solo se è fresca
  try {
    const u = new URL(window.location.href), az = u.searchParams.get('azione'), quando = Number(u.searchParams.get('quando'));
    if (az) { u.searchParams.delete('azione'); u.searchParams.delete('quando'); window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash); if (Math.abs(Date.now() - quando) < 60000) azioneDaFuori(az, quando); }
  } catch (e) {}
  return { puo, permesso, acceso, accendi, spegni, togli, manda, suona };
})();
function azioneDaFuori(azione, quando) {
  if (azione === 'fatta') viva.serieFatta(false, quando);
  if (azione === 'piu30' && Date.now() - quando < 30000) tempo.aggiungi(30); // arrivata tardi non serve più
}
