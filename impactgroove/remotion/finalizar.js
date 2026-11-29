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
  ['Impacto.mp4', 'impacto.mp4', 1600, 27, '2.6M'],
  ['ImpactoVertical.mp4', 'impacto-m.mp4', 540, 29, '1.1M'],
  ['Viagem.mp4', 'viagem.mp4', 1600, 27, '3M'],
  ['ViagemVertical.mp4', 'viagem-m.mp4', 540, 29, '1.3M'],
  ['Groove.mp4', 'groove.mp4', 720, 30, '700k'],
];
for (const [ent, sai, w, crf, teto] of pecas) {
  const e = path.join(OUT, ent);
  if (!fs.existsSync(e)) { console.log('falta', ent); continue; }
  const s = path.join(V, sai);
  ff(['-i', e, '-an', '-vf', `scale=${w}:-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', teto, '-bufsize', '6M',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', '60', '-movflags', '+faststart', s]);
  console.log(sai, kb(s));
}

// Teaser de divulgação (com som): fica em out/, não vai para o site.
const teaser = path.join(OUT, 'Teaser.mp4');
if (fs.existsSync(teaser)) {
  const s = path.join(OUT, 'impactgroove-my-lsd-song-teaser.mp4');
  ff(['-i', teaser, '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', s]);
  console.log('teaser', kb(s));
}

// Capas (a imagem antes do vídeo): o primeiro quadro de cada loop e da última cena da abertura.
for (const [ent, sai, w, t] of [
  ['Impacto.mp4', 'impacto.jpg', 1920, '0.05'], ['ImpactoVertical.mp4', 'impacto-m.jpg', 720, '0.05'],
  ['Viagem.mp4', 'viagem.jpg', 1600, '2.4'], ['ViagemVertical.mp4', 'viagem-m.jpg', 720, '2.4'],
]) {
  const e = path.join(OUT, ent);
  if (!fs.existsSync(e)) continue;
  const s = path.join(IMG, sai);
  ff(['-ss', t, '-i', e, '-frames:v', '1', '-vf', `scale=${w}:-2`, '-q:v', '5', '-update', '1', s]);
  console.log(sai, kb(s));
}
