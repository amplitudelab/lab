// Monta a pasta public/ do Remotion a partir do site: fontes de ../fonts e fotos de ../img.
// A pasta public/ não vai para o repositório. Uso: node preparar.js
'use strict';
const fs = require('fs');
const path = require('path');
const pub = path.join(__dirname, 'public');
for (const d of ['fonts', 'fotos']) fs.mkdirSync(path.join(pub, d), { recursive: true });
for (const f of fs.readdirSync(path.join(__dirname, '../fonts')).filter((f) => f.endsWith('.woff2'))) {
  fs.copyFileSync(path.join(__dirname, '../fonts', f), path.join(pub, 'fonts', f));
}
// só as versões grandes (sem o sufixo -p)
for (const f of fs.readdirSync(path.join(__dirname, '../img')).filter((f) => f.endsWith('.webp') && !f.endsWith('-p.webp'))) {
  fs.copyFileSync(path.join(__dirname, '../img', f), path.join(pub, 'fotos', f));
}
console.log('public/ pronta');
