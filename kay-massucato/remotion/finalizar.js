#!/usr/bin/env node
// Leva os masters do Remotion (out/) para ../assets, no tamanho e na qualidade do site.
// Uso: node kay-massucato/remotion/finalizar.js
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FF = process.env.FFMPEG || path.join(__dirname, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const out = path.join(__dirname, 'out');
const A = path.join(__dirname, '../assets');
const ff = (args) => execFileSync(FF, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const X264 = (crf, teto) => ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'film', '-crf', String(crf), '-maxrate', teto,
  '-bufsize', String(parseFloat(teto) * 2) + 'M', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '30', '-movflags', '+faststart', '-an'];

// [master, saída, escala, crf, teto]
const LISTA = [
  ['Abertura.mp4', 'video/abertura.mp4', '1920:1080', 20, '9M'],
  ['AberturaVertical.mp4', 'video/abertura-v.mp4', '720:1280', 21, '5M'],
  ['Fundo.mp4', 'video/fundo.mp4', '1920:1080', 23, '6M'],
  ['Fundo.mp4', 'video/fundo-m.mp4', '1280:720', 24, '3M'],
  ['FundoVertical.mp4', 'video/fundo-v.mp4', '720:1280', 24, '3M'],
];
for (const [m, o, esc, crf, teto] of LISTA) {
  const src = path.join(out, m);
  if (!fs.existsSync(src)) { console.log('falta', m); continue; }
  const dst = path.join(A, o);
  ff(['-i', src, '-vf', `scale=${esc}:flags=lanczos`, ...X264(crf, teto), dst]);
  console.log(o, (fs.statSync(dst).size / 1048576).toFixed(1) + ' MB');
}
// capas (o primeiro quadro de cada fundo, antes de o vídeo carregar)
for (const [m, o] of [['Fundo.mp4', 'img/quadros/fundo.jpg'], ['FundoVertical.mp4', 'img/quadros/fundo-v.jpg']]) {
  const src = path.join(out, m);
  if (!fs.existsSync(src)) continue;
  ff(['-i', src, '-frames:v', '1', '-vf', 'scale=960:-2:flags=lanczos', '-q:v', '4', '-update', '1', path.join(A, o)]);
  console.log(o);
}
