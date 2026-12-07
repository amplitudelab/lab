#!/usr/bin/env node
// Monta remotion/public/ a partir do press kit original (public/ não vai para o repositório).
// Uso: FFMPEG=<ffmpeg.exe> node kay-massucato/remotion/preparar.js "<pasta 'KAY MASSUCATO - PRESSKIT'>"
// Os vídeos do press kit são HEVC (e um é HDR): o Chrome do Remotion não lê, então cada trecho usado
// vira uma cópia de trabalho em H.264 (crf 16, sem som). Os dois vídeos 4K saem em 1440 × 2560, para
// o recorte horizontal do fundo não perder nitidez; os de 1080 saem em 1080 × 1920.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PK = process.argv[2];
if (!PK || !fs.existsSync(PK)) { console.error('Informe a pasta do press kit.'); process.exit(1); }
const FF = process.env.FFMPEG || path.join(__dirname, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const P = path.join(__dirname, 'public');
const site = path.join(__dirname, '..');
fs.mkdirSync(path.join(P, 'clipes'), { recursive: true });
fs.mkdirSync(path.join(P, 'fontes'), { recursive: true });
const V = (r) => path.join(PK, 'VIDEOS', r);
const ff = (args) => execFileSync(FF, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });

const HDR = 'zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,' +
  'tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,';
const HD = 'scale=1080:1920:flags=lanczos';
const UHD = 'scale=1440:2560:flags=lanczos';

// [nome, origem, início, duração, filtro] — o que cada trecho mostra está em ../LEIAME.md
const CLIPES = [
  ['cabine', V('Aftermovie.mov'), 0, 12, HD],          // de costas, a tenda cheia à frente
  ['mao', V('Aftermovie.mov'), 18, 12, HD],            // mão para o alto, o público
  ['vermelho', V('Aftermovie.mov'), 40, 12, HD],       // ela de perto, luz rosa e vermelha
  ['palco', V('Aftermovie.mov'), 64, 12, HD],          // o palco visto da pista, gente dançando
  ['mixando', V('IMG_2401.MOV'), 18, 12, HDR + HD],    // ela no mixer, decoração laranja
  ['mixando2', V('IMG_2401.MOV'), 50, 12, HDR + HD],
  ['mural', V('VID_20251011_232806_00_001.mp4'), 18, 12, UHD], // 4K, ela diante do painel pintado
  ['tenda', V('VID_20251011_232806_00_001.mp4'), 2, 10, UHD],  // 4K, o palco inteiro em verde
  ['paete', V('kay 1.mp4'), 0, 12, UHD],               // 4K, a mão de paetê rosa no mixer
  ['luzes', V('kay 1.mp4'), 12, 12, UHD],              // 4K, luzes do teto, fora de foco
];

const so = ((process.argv.find((a) => a.startsWith('--so=')) || '').slice(5)).split(',').filter(Boolean);
for (const [nome, src, ini, dur, vf] of CLIPES) {
  if (so.length && !so.includes(nome)) continue;
  const o = path.join(P, 'clipes', nome + '.mp4');
  ff(['-ss', String(ini), '-t', String(dur), '-i', src, '-an', '-vf', vf, '-r', '30', // o ffmpeg do Remotion não tem o filtro fps
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-g', '15', '-movflags', '+faststart', o]);
  console.log('clipes/' + nome + '.mp4', (fs.statSync(o).size / 1048576).toFixed(1) + ' MB');
}

// logo, fotos e fontes do site
for (const f of ['logo-rosa.webp', 'logo-branco.webp']) fs.copyFileSync(path.join(site, 'assets/img', f), path.join(P, f));
fs.mkdirSync(path.join(P, 'fotos'), { recursive: true });
for (const f of fs.readdirSync(path.join(site, 'assets/img/fotos'))) if (!f.includes('-p.')) fs.copyFileSync(path.join(site, 'assets/img/fotos', f), path.join(P, 'fotos', f));
for (const f of fs.readdirSync(path.join(site, 'fonts'))) if (f.endsWith('.woff2')) fs.copyFileSync(path.join(site, 'fonts', f), path.join(P, 'fontes', f));
console.log('public/ pronto');
