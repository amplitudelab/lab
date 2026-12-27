#!/usr/bin/env node
// Gera os vídeos das noites do Impact Groove a partir dos originais do artista (que não vão para o
// repositório). Vídeos vão para o repositório de mídia, clonado ao lado do lab (media-impactgroove);
// as capas ficam aqui, em assets/img/quadros.
// Uso: FFMPEG=<ffmpeg com libx264 e zscale> node impactgroove/midia.js "<pasta dos originais>" [--so=id1,id2]
//
// Filme: 1080p, H.264 crf 22, preset slow, som original copiado sem recodificar.
// Laço: 6 s sem som, em pé (720 x 1280 e 540 x 960 no celular).
// Metadados (localização, aparelho, data) são sempre removidos: o repositório de mídia é público.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PK = process.argv[2], FF = process.env.FFMPEG;
if (!PK || !fs.existsSync(PK) || !FF) { console.error('Informe FFMPEG e a pasta dos originais.'); process.exit(1); }
const so = ((process.argv.find((a) => a.startsWith('--so=')) || '').slice(5)).split(',').filter(Boolean);
const MID = path.join(__dirname, '../../media-impactgroove');
const CAPAS = path.join(__dirname, 'assets/img/quadros');
for (const d of ['video/noites', 'video/filmes']) fs.mkdirSync(path.join(MID, d), { recursive: true });
const ff = (args) => execFileSync(FF, ['-v', 'error', '-nostdin', '-y', ...args], { stdio: 'inherit' });
const mb = (f) => (fs.statSync(f).size / 1048576).toFixed(1) + ' MB';

// iPhone em HDR (HLG, BT.2020, 10 bits) passa para SDR; sem isso a cor sai lavada.
const HDR = 'zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:rin=tv:t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,';
const X264 = (crf, teto, fps) => ['-r', String(fps), '-c:v', 'libx264', '-preset', 'slow', '-tune', 'film', '-crf', String(crf), '-maxrate', teto + 'M', '-bufsize', teto * 2 + 'M',
  '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', String(fps * 2), '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
  '-map_metadata', '-1', '-map_chapters', '-1', '-movflags', '+faststart'];

// id, arquivo, HDR, quadros por segundo, início do laço (s), centro do recorte em pé (só nos horizontais)
const V = [
  ['psy-festival', 'IMG_6575.MP4', false, 30, 48],
  ['equinox', 'IMG_6192.MOV', true, 30, 19],
  ['full-trance', 'IMG_4444.MOV', true, 30, 22],
  ['alissera', 'IMG_2063.MOV', false, 30, 40],
  ['psylove', 'IMG_2042.MP4', false, 30, 13],
  ['ted-1', 'IMG_4082.MOV', true, 25, 11, 0.72],
  ['ted-2', 'IMG_4083.MOV', true, 25, 22, 0.6],
  ['missao-marte', 'IMG_0911.MOV', true, 30, 2],
  ['soft-trance', '0167735C-4FB7-4E34-8AC3-5462FADBE226.MOV', false, 30, 3],
];
for (const [id, arq, hdr, fps, ini, cx] of V) {
  if (so.length && !so.includes(id)) continue;
  const ent = path.join(PK, arq), cor = hdr ? HDR : '';
  const filme = path.join(MID, 'video/filmes', id + '.mp4');
  const temp = filme.replace('.mp4', '.tmp.mp4');
  ff(['-i', ent, '-map', '0:v:0', '-map', '0:a:0', '-vf', `scale=${cx ? '1920:1080' : '1080:1920'}:flags=lanczos,${cor}format=yuv420p`, ...X264(22, 6, fps), '-c:a', 'copy', temp]);
  fs.renameSync(temp, filme);
  for (const [suf, w, h, crf, teto] of [['', 720, 1280, 22, 3], ['-m', 540, 960, 23, 1.8]]) {
    const corte = cx ? `crop=ih*9/16:ih:iw*${cx}-ih*9/32:0,` : '';
    ff(['-ss', String(ini), '-i', ent, '-t', '6', '-map', '0:v:0', '-an', '-vf', `${corte}scale=${w}:${h}:flags=lanczos,${cor}format=yuv420p`, ...X264(crf, teto, fps), path.join(MID, 'video/noites', id + suf + '.mp4')]);
  }
  ff(['-i', path.join(MID, 'video/noites', id + '.mp4'), '-frames:v', '1', '-q:v', '3', '-update', '1', path.join(CAPAS, `capa-${id}.jpg`)]);
  console.log(id, mb(filme), '· laço', mb(path.join(MID, 'video/noites', id + '.mp4')));
}
