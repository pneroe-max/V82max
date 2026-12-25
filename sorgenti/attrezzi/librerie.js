// Riprende react.js e react-dom.js dall'app pubblicata (primi due <script> grandi). uso: node attrezzi/librerie.js ../index.html
const fs = require('fs'), path = require('path');
const h = fs.readFileSync(process.argv[2], 'utf8'), pezzi = []; const re = /<script>([\s\S]*?)<\/script>/g; let m;
while ((m = re.exec(h))) if (m[1].length > 9000) pezzi.push(m[1]);
const d = path.join(__dirname, '..', 'src', 'lib'); fs.mkdirSync(d, { recursive: true });
fs.writeFileSync(path.join(d, 'react.js'), pezzi[0]); fs.writeFileSync(path.join(d, 'react-dom.js'), pezzi[1]); console.log('librerie', pezzi[0].length, pezzi[1].length);
