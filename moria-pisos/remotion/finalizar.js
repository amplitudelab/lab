// Leva o fundo da primeira tela (out/Fundo.mp4) para o site, em tamanho de web.
// Uso: node finalizar.js   (depois de node render.mjs tudo)
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FF = path.join(__dirname, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const OUT = path.join(__dirname, 'out');
const SITE = path.join(__dirname, '..');
const VID = path.join(SITE, 'video');
for (const d of [VID]) fs.mkdirSync(d, { recursive: true });
const ff = (a) => execFileSync(FF, ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
const kb = (f) => Math.round(fs.statSync(f).size / 1024) + ' KB';
const h264 = (ent, sai, w, crf, teto) => {
  ff(['-i', path.join(OUT, ent), '-an', '-vf', `scale=${w}:-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', teto, '-bufsize', '6M',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', '60', '-movflags', '+faststart', sai]);
  console.log(path.relative(SITE, sai), kb(sai));
};

// Janela da primeira tela do site
h264('Fundo.mp4', path.join(VID, 'fundo.mp4'), 880, 25, '2.2M');
h264('Fundo.mp4', path.join(VID, 'fundo-m.mp4'), 560, 27, '1.1M');

// As peças da identidade (vinheta, Reels, capas, perfil e posts) ficam em out/: vão para o cliente
// direto, fora do site e do repositório.
console.log('pronto');
