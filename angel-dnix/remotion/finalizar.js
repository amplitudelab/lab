// Leva os masters do Remotion (out/*.mp4, crf 16) para o site e copia a imagem de compartilhamento.
// Uso: node finalizar.js   (depois de node render.mjs)
// A abertura é toda de gradiente e luz: crf 20 e "tune animation" evitam faixas e granulado.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FF = path.join(__dirname, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const OUT = path.join(__dirname, 'out');
const V = path.join(__dirname, '../../../media-angel-dnix/video');
const IMG = path.join(__dirname, '../assets/img');
const ff = (a) => execFileSync(FF, ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
const kb = (f) => Math.round(fs.statSync(f).size / 1024) + ' KB';

// [master, saída, largura, crf, teto de bitrate]
const pecas = [
  ['Abertura.mp4', 'abertura.mp4', 1920, 20, '6M'],
  ['AberturaVertical.mp4', 'abertura-v.mp4', 1080, 20, '6M'],
];
for (const [ent, sai, w, crf, teto] of pecas) {
  const e = path.join(OUT, ent);
  if (!fs.existsSync(e)) { console.log('falta', ent); continue; }
  const s = path.join(V, sai);
  ff(['-i', e, '-an', '-vf', `scale=${w}:-2:flags=lanczos`, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation',
    '-crf', String(crf), '-maxrate', teto, '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', '60',
    '-movflags', '+faststart', s]);
  console.log(sai, kb(s));
}
const comp = path.join(OUT, 'compartilhar.jpg');
if (fs.existsSync(comp)) { fs.copyFileSync(comp, path.join(IMG, 'compartilhar.jpg')); console.log('compartilhar.jpg', kb(comp)); }
else console.log('falta compartilhar.jpg (node render.mjs stills)');
