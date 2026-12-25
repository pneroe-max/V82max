// Controllo dei nomi: niente variabili non definite o doppie nel codice unito (dist/app.js)
const ts = require('typescript'); const fs = require('fs'); const path = require('path');
const f = path.join(__dirname, '..', 'dist', 'app.js'); const d = path.join(__dirname, '..', 'dist', 'glob.d.ts');
fs.writeFileSync(d, 'declare const React: any; declare const ReactDOM: any; declare const documentPictureInPicture: any;');
const prog = ts.createProgram([f, d], { allowJs: true, checkJs: true, noEmit: true, target: ts.ScriptTarget.ES2020, lib: ['lib.es2020.d.ts', 'lib.dom.d.ts'], strict: false, noImplicitAny: false });
const CODICI = new Set([2304, 2552, 2448, 2451, 2300, 2393, 2454]);
const righe = fs.readFileSync(f, 'utf8').split('\n');
const modDi = n => { for (let i = n; i >= 0; i--) { const m = /^\/\/ ===== (.+) =====$/.exec(righe[i]); if (m) return m[1]; } return '?'; };
const visti = new Set(); let n = 0;
for (const x of ts.getPreEmitDiagnostics(prog)) {
  if (!x.file || x.file.fileName !== f || !CODICI.has(x.code)) continue;
  const { line } = x.file.getLineAndCharacterOfPosition(x.start); const msg = ts.flattenDiagnosticMessageText(x.messageText, ' ');
  const k = modDi(line) + ' · ' + msg; if (visti.has(k)) continue; visti.add(k); n++;
  console.log(k + '  (riga ' + (line + 1) + ')');
}
console.log(n ? n + ' nomi da sistemare' : 'nomi a posto');
process.exit(n ? 1 : 0);
