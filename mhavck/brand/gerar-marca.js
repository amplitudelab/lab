#!/usr/bin/env node
// Gera as versões do logo em SVG, PNG transparente e PDF vetorial a partir de desenho.js.
// Uso: NODE_PATH=<node_modules com sharp e playwright> node mhavck/brand/gerar-marca.js
'use strict';
const fs = require('fs'), path = require('path');
const { LETRAS, ORBITA, CAIXA } = require('./desenho.js');
const OSSO = '#F1F0EC', OBS = '#050505';
const p = (o, extra = '') => Object.entries(o).map(([k, d]) => `  <path id="${k}" d="${d}"${extra}/>`).join('\n');
const svg = (cx, corpo, cor) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx.join(' ')}" fill="${cor}" role="img" aria-label="MHAVCK">\n${corpo}\n</svg>\n`;
const S = {
  'mhavck-primary': svg(CAIXA.primary, p(LETRAS) + '\n' + p(ORBITA), OSSO),
  'mhavck-primary-black': svg(CAIXA.primary, p(LETRAS) + '\n' + p(ORBITA), OBS),
  'mhavck-core': svg(CAIXA.core, p(LETRAS), OSSO),
  'mhavck-white': svg(CAIXA.core, p(LETRAS), '#FFFFFF'),
  'mhavck-black': svg(CAIXA.core, p(LETRAS), '#000000'),
  'mhavck-monogram': svg(CAIXA.monogram, p({ M: LETRAS.M }), OSSO),
  'mhavck-monogram-black': svg(CAIXA.monogram, p({ M: LETRAS.M }), OBS),
  // bordado: contorno de reforço, para nenhuma ponta ficar mais fina que a linha
  'mhavck-stitch': svg([310, 216, 1476, 200], p(LETRAS, ` stroke="${OSSO}" stroke-width="7" stroke-linejoin="round"`), OSSO),
};
for (const [n, s] of Object.entries(S)) fs.writeFileSync(path.join(__dirname, n + '.svg'), s);
(async () => {
  const sharp = require('sharp');
  fs.mkdirSync(path.join(__dirname, 'png'), { recursive: true });
  for (const [n, s] of Object.entries(S)) await sharp(Buffer.from(s), { density: 200 }).resize({ width: n.includes('monogram') ? 2000 : 4000 }).png({ compressionLevel: 9, palette: true }).toFile(path.join(__dirname, 'png', n + '.png'));
  const { chromium } = require('playwright');
  const b = await chromium.launch(), pg = await b.newPage();
  fs.mkdirSync(path.join(__dirname, 'pdf'), { recursive: true });
  for (const n of ['mhavck-primary-black', 'mhavck-black', 'mhavck-monogram-black']) {
    await pg.setContent(`<style>@page{size:300mm 120mm;margin:0}body{margin:0;height:120mm;display:grid;place-items:center}svg{width:${n.includes('mono') ? 100 : 260}mm;height:auto;max-height:100mm}</style>${S[n]}`);
    await pg.pdf({ path: path.join(__dirname, 'pdf', n + '.pdf'), width: '300mm', height: '120mm', printBackground: true });
  }
  await b.close();
  console.log('marca pronta');
})();
