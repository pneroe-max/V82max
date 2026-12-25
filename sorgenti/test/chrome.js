// Chrome vero guidato a mano (senza Playwright, che tiene le pagine sempre "davanti"): serve per provare l'app davvero dietro
const { servi, seed } = require('./comune'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const t = ms => new Promise(r => setTimeout(r, ms)), X = (...x) => execFileSync('python3', [__dirname + '/x11.py', ...x.map(String)], { encoding: 'utf8' }).trim();
async function chrome({ video = true, extra = {} } = {}) {
  const srv = await servi(), prof = fs.mkdtempSync(path.join(os.tmpdir(), 'v8c')), origine = srv.url.slice(0, -1);
  const c = spawn('/usr/bin/google-chrome', ['--no-sandbox', '--no-first-run', '--no-default-browser-check', '--disable-sync', '--disable-background-networking', '--user-data-dir=' + prof, '--remote-debugging-port=0', '--window-size=500,860', '--window-position=0,0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((ok, no) => { let s = ''; c.stderr.on('data', d => { s += d; const m = /ws:\/\/\S+/.exec(s); if (m) ok(m[0]); }); setTimeout(() => no(new Error('Chrome non parte')), 20000); });
  const ws = new WebSocket(wsUrl); await new Promise(r => { ws.onopen = r; }); let id = 0; const attese = new Map(); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && attese.has(d.id)) { attese.get(d.id)(d); attese.delete(d.id); } };
  const invia = (method, params, sessionId) => new Promise((ok, no) => { const n = ++id; attese.set(n, d => d.error ? no(new Error(method + ': ' + d.error.message)) : ok(d.result)); ws.send(JSON.stringify({ id: n, method, params: params || {}, sessionId })); });
  await invia('Browser.grantPermissions', { origin: origine, permissions: ['notifications'] });
  const { targetId } = await invia('Target.createTarget', { url: 'about:blank' }); let { sessionId: S } = await invia('Target.attachToTarget', { targetId, flatten: true });
  const js = async (f, x) => { const r = await invia('Runtime.evaluate', { expression: '(' + f + ')(' + JSON.stringify(x === undefined ? null : x) + ')', awaitPromise: true, returnByValue: true, userGesture: true }, S); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await invia('Page.enable', {}, S);
  await invia('Page.addScriptToEvaluateOnNewDocument', { source: `${video ? "Object.defineProperty(window,'documentPictureInPicture',{value:undefined,configurable:true});" : ''}window._mostrati=[];(()=>{const s=ServiceWorkerRegistration.prototype.showNotification;ServiceWorkerRegistration.prototype.showNotification=function(x,o){window._mostrati.push([Date.now(),x,o&&o.body]);return s.call(this,x,o)};window._suoni=0;const A=window.AudioContext;window.AudioContext=class extends A{constructor(...x){super(...x);window._suoni++}}})();if(!sessionStorage._s){sessionStorage._s=1;const d=${JSON.stringify(seed({ extra: Object.assign({ avviso_recupero: true }, extra) }))};for(const k in d.data)localStorage.setItem(d.P+k,JSON.stringify(d.data[k]))}` }, S);
  await invia('Page.navigate', { url: srv.url }, S); await t(2500);
  return {
    js, t, X, clic: sel => js(s => { const [q, x] = s; const b = Array.from(document.querySelectorAll(q)).find(z => !x || z.textContent.includes(x)); b.click(); return !!b; }, sel),
    // un'altra scheda davanti: per la pagina è come passare a un'altra app
    dietro: async () => { const a = await invia('Target.createTarget', { url: 'data:text/html,<h1>un altra app</h1>' }); await invia('Target.activateTarget', { targetId: a.targetId }); await t(800); },
    // staccarsi dal protocollo: guardare la pagina la terrebbe sveglia
    stacca: () => invia('Target.detachFromTarget', { sessionId: S }), riattacca: async () => { ({ sessionId: S } = await invia('Target.attachToTarget', { targetId, flatten: true })); },
    chiudi: async () => { await invia('Browser.close').catch(() => {}); await t(500); c.kill(); srv.close(); fs.rmSync(prof, { recursive: true, force: true }); }
  };
}
module.exports = { chrome };
