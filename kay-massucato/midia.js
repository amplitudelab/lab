#!/usr/bin/env node
// Gera vídeos, áudio e quadros do site da Kay Massucato a partir do press kit original (que não vai
// para o repositório). Cada corte fica documentado aqui: de qual arquivo, de que segundo e com que
// qualidade.
// Uso: node kay-massucato/midia.js "<pasta 'KAY MASSUCATO - PRESSKIT'>" [--so=id1,id2]
// Precisa de um ffmpeg completo (libx264, libfdk_aac, zscale). Neste repositório o que serve é o que
// vem com o Remotion: rode com FFMPEG=<caminho do ffmpeg.exe> ou deixe o padrão abaixo.
//
// Qualidade: H.264 preset slow, crf 22 (cortes) e 23 (aftermovie inteiro), redução com lanczos.
// O IMG_2401.MOV é HDR (HLG, BT.2020, 10 bits): passa por tonemap para SDR antes, senão fica lavado.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PK = process.argv[2];
if (!PK || !fs.existsSync(PK)) { console.error('Informe a pasta do press kit.'); process.exit(1); }
const so = ((process.argv.find((a) => a.startsWith('--so=')) || '').slice(5)).split(',').filter(Boolean);
const FF = process.env.FFMPEG || path.join(__dirname, '../arcanne/remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const A = path.join(__dirname, 'assets');
const V = (r) => path.join(PK, 'VIDEOS', r);
const FAIXA = path.join(PK, 'Tracks Flyers _ Motions', 'Track 2..wav');
const ff = (args) => execFileSync(FF, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const mb = (f) => (fs.statSync(f).size / 1048576).toFixed(1) + ' MB';
const quer = (id) => !so.length || so.includes(id);
for (const d of ['video', 'audio', 'img/quadros']) fs.mkdirSync(path.join(A, d), { recursive: true });

const X264 = (crf, teto, g) => ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'film', '-crf', String(crf), '-maxrate', teto,
  '-bufsize', String(parseFloat(teto) * 2) + 'M', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', String(g),
  '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart'];

// HLG → SDR (BT.709). Sem isso o vídeo do iPhone sai cinza e sem contraste.
const HDR = 'zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,' +
  'tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,';
const EM_PE = 'scale=720:1280:flags=lanczos';
const EM_PE_M = 'scale=540:960:flags=lanczos';

// A faixa do press kit ("Track 2"): 142,9 BPM, primeiro drop em 66,083 s (bumbo volta depois do
// breakdown), segundo em 185,25 s. Medido em scratchpad com autocorrelação dos graves.
const BPM = 142.9;
const BAT = 60 / BPM;
const DROP = 66.083;
// O trecho da página começa 32 batidas antes do drop (o breakdown) e termina 448 batidas depois,
// na entrada do breakdown seguinte: ao repetir, a música volta para um breakdown, sem tranco.
const T_INI = DROP - 32 * BAT;
const T_DUR = (32 + 448) * BAT;

// [id, origem, início, duração, filtro, saída, crf, teto, gop]
const cortes = [
  // Primeira tela: a Kay de costas, de frente para a tenda cheia.
  ['heroi', V('Aftermovie.mov'), 0.4, 8, EM_PE, 'video/heroi.mp4', 22, '3.5M', 60],
  ['heroi', V('Aftermovie.mov'), 0.4, 8, EM_PE_M, 'video/heroi-m.mp4', 23, '2M', 60],
  // Pista: seis laços de 6 s que se revezam no tempo da música.
  ['pista', V('Aftermovie.mov'), 19, 6, EM_PE, 'video/pista-1.mp4', 22, '3.5M', 60],
  ['pista', V('IMG_2401.MOV'), 20, 6, HDR + EM_PE, 'video/pista-2.mp4', 22, '3.5M', 60],
  ['pista', V('VID_20251011_232806_00_001.mp4'), 20, 6, EM_PE, 'video/pista-3.mp4', 22, '3.5M', 60],
  ['pista', V('kay 1.mp4'), 1, 6, EM_PE, 'video/pista-4.mp4', 22, '3.5M', 60],
  ['pista', V('Aftermovie.mov'), 66, 6, EM_PE, 'video/pista-5.mp4', 22, '3.5M', 60],
  ['pista', V('IMG_2401.MOV'), 55, 6, HDR + EM_PE, 'video/pista-6.mp4', 22, '3.5M', 60],
  ['pista-m', V('Aftermovie.mov'), 19, 6, EM_PE_M, 'video/pista-1-m.mp4', 23, '2M', 60],
  ['pista-m', V('IMG_2401.MOV'), 20, 6, HDR + EM_PE_M, 'video/pista-2-m.mp4', 23, '2M', 60],
  ['pista-m', V('VID_20251011_232806_00_001.mp4'), 20, 6, EM_PE_M, 'video/pista-3-m.mp4', 23, '2M', 60],
  ['pista-m', V('kay 1.mp4'), 1, 6, EM_PE_M, 'video/pista-4-m.mp4', 23, '2M', 60],
  ['pista-m', V('Aftermovie.mov'), 66, 6, EM_PE_M, 'video/pista-5-m.mp4', 23, '2M', 60],
  ['pista-m', V('IMG_2401.MOV'), 55, 6, HDR + EM_PE_M, 'video/pista-6-m.mp4', 23, '2M', 60],
];

for (const [id, src, ini, dur, vf, out, crf, teto, g] of cortes) {
  if (!quer(id)) continue;
  const o = path.join(A, out);
  ff(['-ss', String(ini), '-t', String(dur), '-i', src, '-an', '-vf', vf, ...X264(crf, teto, g), o]);
  console.log(out, mb(o));
}

// Quadros (capa de cada vídeo, antes de carregar): primeiro quadro de cada corte de 720 px.
if (quer('quadros')) {
  for (const c of cortes.filter((c) => c[0] === 'heroi' || c[0] === 'pista')) {
    if (c[5].endsWith('-m.mp4')) continue;
    const nome = path.basename(c[5], '.mp4');
    const o = path.join(A, 'img/quadros', nome + '.jpg');
    ff(['-i', path.join(A, c[5]), '-frames:v', '1', '-vf', 'scale=360:640:flags=lanczos', '-q:v', '4', '-update', '1', o]);
    console.log('img/quadros/' + nome + '.jpg', mb(o));
  }
}

// Aftermovie inteiro (93 s), com som, só carrega quando a pessoa aperta o play.
if (quer('aftermovie')) {
  const o = path.join(A, 'video/aftermovie.mp4');
  ff(['-i', V('Aftermovie.mov'), '-vf', EM_PE, ...X264(23, '3M', 60), '-c:a', 'libfdk_aac', '-b:a', '128k', o]);
  console.log('video/aftermovie.mp4', mb(o));
  const q = path.join(A, 'img/quadros/aftermovie.jpg');
  ff(['-ss', '45', '-i', o, '-frames:v', '1', '-vf', 'scale=540:960:flags=lanczos', '-q:v', '4', '-update', '1', q]);
}

// Som da página: o trecho da faixa, com 30 ms de rampa nas pontas para a repetição não estalar.
if (quer('audio')) {
  const o = path.join(A, 'audio/kaybaile.m4a');
  ff(['-ss', T_INI.toFixed(3), '-t', T_DUR.toFixed(3), '-i', FAIXA,
    // o ffmpeg do Remotion não tem afade: a rampa sai do volume com expressão
    '-af', `volume=eval=frame:volume='min(1,t/0.03)*min(1,(${T_DUR.toFixed(3)}-t)/0.03)'`,
    '-c:a', 'libfdk_aac', '-b:a', '160k', '-f', 'mp4', o]);
  console.log('audio/kaybaile.m4a', mb(o), `drop do trecho em ${(DROP - T_INI).toFixed(3)} s`);
}
