// L'app di prova come pagina sola: dati finti in memoria, niente service worker, una riga che dice cosa provare
const fs = require('fs'), path = require('path'); const seed = require('./test/seed');
const d = seed({ extra: { avviso_chiesto: true } });
let h = fs.readFileSync(path.join(__dirname, 'dist', 'index.html'), 'utf8');
const una = (a, b) => { if (h.split(a).length !== 2) throw new Error('non trovo una volta sola: ' + a.slice(0, 60)); h = h.replace(a, () => b); };
una('<title>V8 Tracker</title>', `<title>V8 Tracker, esempio schermo e barra</title>
<meta name="claude:search" content="Prova interattiva di un'app per allenamento e dieta, con dati finti. Lo schermo scuro in alto resta sempre in vista e si riduce mentre scorri; la barra in basso si raccoglie a sinistra in due tondi, uno per iniziare la seduta e uno che riapre tutte le pagine. Grafica crema con tasti piatti e un solo arancio.">
<script>
/* esempio: i dati stanno solo in memoria e spariscono chiudendo la pagina */
(function () {
  var m = {}, S = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, clear: function () { m = {}; }, key: function (i) { return Object.keys(m)[i] || null; }, get length() { return Object.keys(m).length; } };
  try { Object.defineProperty(window, 'localStorage', { value: S, configurable: true }); Object.defineProperty(window, 'sessionStorage', { value: S, configurable: true }); } catch (e) {}
  try { delete Navigator.prototype.serviceWorker; } catch (e) {}
  var d = ${JSON.stringify(d.data).replace(/</g, '\\u003c')}; for (var k in d) m['${d.P}' + k] = JSON.stringify(d[k]);
})();
</script>`);
for (const t of ['<link rel="manifest" href="manifest.json">\n', '<link rel="icon" type="image/png" href="icon-192.png">\n', '<link rel="apple-touch-icon" href="icon-192.png">\n']) una(t, '');
una('</style>\n<script>\n/* tema, dimensioni', `.esempio { position: relative; z-index: 25; max-width: 35rem; margin: 0 auto; padding: .75rem .75rem 0; font-size: .8125rem; line-height: 1.35; color: var(--testo2); } .esempio b { color: var(--testo); font-weight: 650; }
</style>\n<script>\n/* tema, dimensioni`);
una('<div id="root"></div>', '<p class="esempio"><b>Esempio, dati finti.</b> Scorri, poi tocca l\'ingranaggio.</p>\n<div id="root"></div>');
fs.mkdirSync(path.join(__dirname, 'esempio'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'esempio', 'index.html'), h); console.log('esempio', (h.length / 1024).toFixed(0) + ' KB');
