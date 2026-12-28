#!/usr/bin/env node
// Monta public/ a partir de ../assets e copia o desenho do logo para src/ (nada disso vai para o repositório).
// Rode ../midia.js antes.
'use strict';
const fs = require('fs'), path = require('path');
const SITE = process.env.SITE || path.join(__dirname, '..');
const P = path.join(__dirname, 'public'), A = path.join(SITE, 'assets');
fs.rmSync(P, { recursive: true, force: true });
fs.mkdirSync(P, { recursive: true });
fs.cpSync(path.join(A, 'video/clipes'), path.join(P, 'clipes'), { recursive: true });
fs.cpSync(path.join(A, 'img/fotos'), path.join(P, 'fotos'), { recursive: true, filter: (f) => !f.endsWith('-p.webp') });
fs.copyFileSync(path.join(SITE, 'js/orbitas.js'), path.join(__dirname, 'src/orbitas.gerado.js'));
const d = require(path.join(SITE, 'brand/desenho.js'));
fs.writeFileSync(path.join(__dirname, 'src/desenho.gerado.js'), Object.entries(d).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`).join('\n') + '\n');
console.log('public/ pronto');
