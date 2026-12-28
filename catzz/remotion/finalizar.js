// Leva os masters do Remotion (out/*.mp4) para o site, em tamanho de web.
// Uso: node finalizar.js   (depois de node render.mjs videos). FFMPEG aponta outro ffmpeg.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FF = process.env.FFMPEG || 'ffmpeg';
const OUT = path.join(__dirname, 'out');
const V = process.env.SAIDA || path.join(__dirname, '../assets/video');

// [master, saída, largura, crf, teto de bitrate]
const pecas = [
  ['Abertura.mp4', 'abertura.mp4', 1920, 24, '5M'],
  ['AberturaVertical.mp4', 'abertura-v.mp4', 900, 25, '3M'],
];
for (const [ent, sai, w, crf, teto] of pecas) {
  const e = path.join(OUT, ent);
  if (!fs.existsSync(e)) { console.log('falta', ent); continue; }
  const s = path.join(V, sai);
  execFileSync(FF, ['-v', 'error', '-y', '-i', e, '-an', '-vf', `scale=${w}:-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', teto, '-bufsize', '6M',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', '60', '-movflags', '+faststart', s], { stdio: 'inherit' });
  console.log(sai, Math.round(fs.statSync(s).size / 1024) + ' KB');
}
