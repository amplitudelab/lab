#!/usr/bin/env node
// Gera fotos, logos, ícone, imagem de compartilhamento e a pasta do press kit a partir do press kit
// original. Uso (sharp instalado em qualquer pasta, apontada por NODE_PATH):
//   NODE_PATH=<pasta>/node_modules node kay-massucato/imagens.js "<pasta 'KAY MASSUCATO - PRESSKIT'>"
// Depois, o ZIP do press kit: compacte a pasta kit/ que este script deixa em
// <press kit>/../kay-massucato-presskit e salve como assets/press/kay-massucato-presskit.zip.
'use strict';
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const PK = process.argv[2];
if (!PK || !fs.existsSync(PK)) { console.error('Informe a pasta do press kit.'); process.exit(1); }
const A = path.join(__dirname, 'assets/img');
const KIT = path.join(PK, '..', 'kay-massucato-presskit');
for (const d of [A, path.join(A, 'fotos'), path.join(KIT, 'fotos'), path.join(KIT, 'logos'), path.join(KIT, 'release')]) fs.mkdirSync(d, { recursive: true });
const F = (n) => path.join(PK, 'FOTOS NOVAS ', n);
const L = (n) => path.join(PK, 'LOGO', n);
const kb = (f) => Math.round(fs.statSync(f).size / 1024) + ' KB';

// [arquivo do press kit, nome no site, corte da base (fração da altura que fica)]
// IMG_7654 e IMG_8856 vieram com a marca "Dola AI" no canto de baixo: o corte tira a faixa.
const FOTOS = [
  ['95C2E54D-4D3A-4096-AFC1-80F6BA547D7A.png', 'oculos', 1], // é um JPEG com extensão .png
  ['IMG_4970.PNG', 'trench', 1],
  ['IMG_5045.PNG', 'fone', 1],
  ['IMG_5324_edt.jpeg', 'prata', 1],
  ['IMG_7654.png', 'gelo', 0.925],
  ['IMG_8856.png', 'braco', 0.925],
];

(async () => {
  for (const [orig, nome, h] of FOTOS) {
    const img = sharp(F(orig)).rotate();
    const m = await img.metadata();
    const alt = Math.round(m.height * h);
    const base = sharp(F(orig)).rotate().extract({ left: 0, top: 0, width: m.width, height: alt }).flatten({ background: '#ffffff' });
    for (const [w, suf, q] of [[860, '', 80], [480, '-p', 74]]) {
      const o = path.join(A, 'fotos', `${nome}${suf}.webp`);
      await base.clone().resize({ width: Math.min(w, m.width), withoutEnlargement: true }).webp({ quality: q, smartSubsample: true }).toFile(o);
      console.log(`fotos/${nome}${suf}.webp`, kb(o));
    }
    await base.clone().jpeg({ quality: 92, mozjpeg: true }).toFile(path.join(KIT, 'fotos', `kay-massucato-${nome}.jpg`));
  }

  // Logos: a fênix rosa é a marca; a branca entra sobre foto e vídeo.
  for (const [orig, nome] of [['kaymassucato_logo.png', 'logo-rosa'], ['kay_massucato_branco.png', 'logo-branco'], ['kay_massucato_LOGO_PTBRN.png', 'logo-pb']]) {
    for (const [w, suf] of [[956, ''], [520, '-m']]) {
      const o = path.join(A, `${nome}${suf}.webp`);
      await sharp(L(orig)).resize({ width: w }).webp({ quality: 88, alphaQuality: 90 }).toFile(o);
      console.log(`${nome}${suf}.webp`, kb(o));
    }
    fs.copyFileSync(L(orig), path.join(KIT, 'logos', `kay-massucato-${nome}.png`));
  }
  // Máscara da fênix para as partículas da abertura: só o alfa, pequena.
  await sharp(L('kaymassucato_logo.png')).resize({ width: 240 }).png().toFile(path.join(A, 'logo-mapa.png'));

  // Ícone: as duas fênix e o K, sem o resto do nome, sobre o breu.
  const ic = await sharp(L('kaymassucato_logo.png')).extract({ left: 110, top: 20, width: 370, height: 370 }).resize(160, 160).png().toBuffer();
  await sharp({ create: { width: 180, height: 180, channels: 4, background: '#0b0609' } }).composite([{ input: ic, left: 10, top: 12 }]).png().toFile(path.join(A, 'icone-180.png'));
  await sharp(path.join(A, 'icone-180.png')).resize(48, 48).png().toFile(path.join(A, 'favicon.png'));

  // Compartilhamento (1200 × 630): foto de óculos à direita, logo à esquerda, breu.
  const foto = await sharp(F('95C2E54D-4D3A-4096-AFC1-80F6BA547D7A.png')).resize({ height: 630, width: 520, fit: 'cover', position: 'top' }).toBuffer();
  const logo = await sharp(L('kaymassucato_logo.png')).resize({ width: 600 }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#0b0609' } })
    .composite([{ input: foto, left: 680, top: 0 }, { input: logo, left: 50, top: 57 }])
    .jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(A, 'compartilhar.jpg'));
  console.log('compartilhar.jpg', kb(path.join(A, 'compartilhar.jpg')));

  fs.copyFileSync(path.join(PK, 'RELEASE', 'RELEASE - DJ KAY MASSUCATO.docx'), path.join(KIT, 'release', 'release-kay-massucato.docx'));
  console.log('kit em', KIT);
})();
