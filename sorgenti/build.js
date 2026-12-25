// Unisce i sorgenti in un file solo: dist/index.html
// uso: node build.js   (poi: node attrezzi/nomi.js per il controllo dei nomi)
const fs = require('fs'); const path = require('path'); const esbuild = require('esbuild'); const { execFileSync } = require('child_process');
const SRC = path.join(__dirname, 'src'); const DIST = path.join(__dirname, 'dist');
fs.mkdirSync(DIST, { recursive: true });
const moduli = fs.readdirSync(SRC).filter(f => /^\d\d_.*\.jsx?$/.test(f)).sort();
let js = '"use strict";\n'; const stili = {};
for (const f of moduli) {
  let codice = fs.readFileSync(path.join(SRC, f), 'utf8').replace(/^"use strict";\n/, '');
  if (f.endsWith('.jsx')) {
    const n = (codice.match(/style=\{\{/g) || []).length; if (n) stili[f] = n;
    try { codice = esbuild.transformSync(codice, { loader: 'jsx', jsx: 'transform', target: 'es2019', charset: 'utf8' }).code; }
    catch (e) { console.error('ERRORE in ' + f + '\n' + e.message); process.exit(1); }
  }
  js += '\n// ===== ' + f + ' =====\n' + codice;
}
const tmp = path.join(DIST, 'app.js'); fs.writeFileSync(tmp, js);
execFileSync('node', ['--check', tmp], { stdio: 'inherit' });
const libs = ['react.js', 'react-dom.js'].map(f => '<script>' + fs.readFileSync(path.join(SRC, 'lib', f), 'utf8') + '</script>').join('\n');
if (/<\/script/i.test(js)) { console.error('il codice contiene </script'); process.exit(1); }
const css = fs.readFileSync(path.join(SRC, 'style.css'), 'utf8');
let html = fs.readFileSync(path.join(SRC, 'app.html'), 'utf8');
html = html.replace('/*CSS*/', () => css).replace('<!--LIBRERIE-->', () => libs).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(DIST, 'index.html'), html);
for (const f of ['sw.js', 'manifest.json']) fs.copyFileSync(path.join(SRC, f), path.join(DIST, f));
const v = (js.match(/const APP_VERSION = '([^']+)'/) || [])[1];
const nst = Object.values(stili).reduce((a, b) => a + b, 0);
console.log(`fatto: ${moduli.length} moduli · ${(html.length / 1024).toFixed(0)} KB · versione ${v} · stili in riga: ${nst} ${JSON.stringify(stili)}`);
