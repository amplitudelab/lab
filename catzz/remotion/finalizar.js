// Leva os masters do Remotion (out/*.mp4) para o site, em tamanho de web, e tira as capas.
// Uso: node finalizar.js   (depois de node render.mjs videos)
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FF = path.join(__dirname, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const OUT = path.join(__dirname, 'out');
const V = path.join(__dirname, '../assets/video');
const IMG = path.join(__dirname, '../assets/img');
const ff = (a) => execFileSync(FF, ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
const kb = (f) => Math.round(fs.statSync(f).size / 1024) + ' KB';

// [master, saída, largura, crf, teto de bitrate]
const pecas = [
  ['Abertura.mp4', 'abertura.mp4', 1920, 25, '4M'],
  ['AberturaVertical.mp4', 'abertura-v.mp4', 720, 26, '2.4M'],
  ['Picadeiro.mp4', 'picadeiro.mp4', 1600, 28, '2.4M'],
  ['PicadeiroVertical.mp4', 'picadeiro-m.mp4', 540, 30, '1M'],
];
for (const [ent, sai, w, crf, teto] of pecas) {
  const e = path.join(OUT, ent);
  if (!fs.existsSync(e)) { console.log('falta', ent); continue; }
  const s = path.join(V, sai);
  ff(['-i', e, '-an', '-vf', `scale=${w}:-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', teto, '-bufsize', '6M',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', '60', '-movflags', '+faststart', s]);
  console.log(sai, kb(s));
}
// Capas do picadeiro (a imagem antes do vídeo): o primeiro quadro do laço.
for (const [ent, sai, w] of [['Picadeiro.mp4', 'picadeiro.jpg', 1920], ['PicadeiroVertical.mp4', 'picadeiro-m.jpg', 720]]) {
  const e = path.join(OUT, ent);
  if (!fs.existsSync(e)) continue;
  const s = path.join(IMG, sai);
  ff(['-ss', '0.05', '-i', e, '-frames:v', '1', '-vf', `scale=${w}:-2`, '-q:v', '4', '-update', '1', s]);
  console.log(sai, kb(s), '(converta para .webp com o sharp: ver ../LEIAME.md)');
}
