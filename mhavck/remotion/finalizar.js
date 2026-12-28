#!/usr/bin/env node
// Leva os masters de out/ para ../assets no tamanho do site. Uso: node finalizar.js
'use strict';
const { execFileSync } = require('child_process'), path = require('path'), fs = require('fs');
const O = path.join(__dirname, 'out'), SITE = process.env.SITE || path.join(__dirname, '..'), A = path.join(SITE, 'assets');
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
// quadro-chave a cada 15 quadros: o site busca o ponto do drop sem engasgar
for (const [m, o, esc, crf, teto] of [['Palco', 'palco', '1920:1080', 22, 8], ['PalcoVertical', 'palco-v', '720:1280', 23, 4]]) {
  ff('-i', path.join(O, m + '.mp4'), '-vf', `scale=${esc}:flags=lanczos`, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', teto + 'M', '-bufsize', teto * 2 + 'M', '-pix_fmt', 'yuv420p', '-g', '15', '-movflags', '+faststart', path.join(A, `video/${o}.mp4`));
  ff('-ss', '7.6', '-i', path.join(O, m + '.mp4'), '-frames:v', '1', '-vf', `scale=${esc}`, '-c:v', 'libwebp', '-quality', '76', path.join(A, `img/${o}.webp`));
}
// a marca em movimento, para o artista usar em telão, reels e intros
const B = path.join(SITE, 'brand/motion');
fs.mkdirSync(B, { recursive: true });
for (const [m, o] of [['LogoReveal', '1920x1080'], ['LogoRevealVertical', '1080x1920'], ['LogoRevealQuadrado', '1080x1080']])
  ff('-i', path.join(O, m + '.mp4'), '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(B, `mhavck-reveal-${o}.mp4`));
fs.copyFileSync(path.join(O, 'logo-estatico.jpg'), path.join(B, 'mhavck-estatico.jpg'));
fs.copyFileSync(path.join(O, 'compartilhar.jpg'), path.join(A, 'img/compartilhar.jpg'));
