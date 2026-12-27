// L'app di prova come pagina sola: dati finti in memoria, niente service worker, una riga che dice cosa provare
const fs = require('fs'), path = require('path'); const seed = require('./test/seed');
const d = seed({ extra: { avviso_chiesto: true } });
// LOWER B, settimana 5: stacco a 110 kg, come nella schermata disegnata
[[1, '102.5', '6'], [2, '105', '6'], [3, '107.5', '5'], [4, '110', '4']].forEach(([w, kg, rep]) => { const e = d.data.sched_massa_m1[w].mf_sab.esercizi[0]; e.kg = kg; e.reps = [rep]; }); delete (d.data.sched_massa_m1[5] || {}).mf_sab;
let h = fs.readFileSync(path.join(__dirname, 'dist', 'index.html'), 'utf8');
const una = (a, b) => { if (h.split(a).length !== 2) throw new Error('non trovo una volta sola: ' + a.slice(0, 60)); h = h.replace(a, () => b); };
una('<title>V8 Tracker</title>', `<title>V8 Tracker, esempio figure 3D</title>
<meta name="claude:search" content="Prova interattiva di un'app per allenamento, con dati finti. Gli esercizi di LOWER B si muovono in tre dimensioni: un manichino anatomico bianco da girare col dito, coi muscoli che lavorano accesi in arancio e quelli che aiutano color carne, sulla pedana graduata. In piccolo sullo schermo del recupero, in grande in «Come si fa» e nel database degli esercizi.">
<script>
/* esempio: i dati stanno solo in memoria e spariscono chiudendo la pagina */
(function () {
  var m = {}, S = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, clear: function () { m = {}; }, key: function (i) { return Object.keys(m)[i] || null; }, get length() { return Object.keys(m).length; } };
  try { Object.defineProperty(window, 'localStorage', { value: S, configurable: true }); Object.defineProperty(window, 'sessionStorage', { value: S, configurable: true }); } catch (e) {}
  try { delete Navigator.prototype.serviceWorker; delete Navigator.prototype.wakeLock; } catch (e) {}
  var d = ${JSON.stringify(d.data).replace(/</g, '\\u003c')}; for (var k in d) m['${d.P}' + k] = JSON.stringify(d[k]);
})();
</script>`);
for (const t of ['<link rel="manifest" href="manifest.json">\n', '<link rel="icon" type="image/png" href="icona-192.png">\n', '<link rel="apple-touch-icon" href="icona-180.png">\n']) una(t, '');
una('</style>\n<script>\n/* tema, dimensioni', `.pagina::after { content: 'Esempio, dati finti: quello che segni sparisce quando chiudi.'; display: block; margin-top: var(--s2); font-size: .75rem; line-height: 1.35; text-align: center; color: var(--testo2); }
</style>\n<script>\n/* tema, dimensioni`);
// si apre già sulla seduta
una('const [pila, setPila] = useState([]);', "const [pila, setPila] = useState([{ tipo: 'seduta', scheda: 'massa_m1', giorno: 'mf_sab', week: 5 }]);");
una('ReactDOM.createRoot(document.getElementById("root"))', 'viva.apri("massa_m1", "mf_sab", 5); viva.vai(2, true); viva.serieFatta(true);\nReactDOM.createRoot(document.getElementById("root"))');
fs.mkdirSync(path.join(__dirname, 'esempio'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'esempio', 'index.html'), h); console.log('esempio', (h.length / 1024).toFixed(0) + ' KB');
