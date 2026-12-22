#!/usr/bin/env node
// Gera os vídeos e áudios do site da Angel D-Nix a partir do press kit original (que não vai para o
// repositório). Documenta cada corte: de qual arquivo, de que segundo e com que qualidade.
// Uso: node angel-dnix/midia.js "<pasta 'Angel D-Nix PressKit'>" [--so=id1,id2]
// Precisa do ffmpeg que vem com o Remotion (cd angel-dnix/remotion && npm install).
//
// Qualidade: tudo sai de originais 4K ou 1080p, reduzido com lanczos (a redução de 4K para 1080p
// também limpa o ruído do sensor) e codificado em H.264 com preset slow e tune film. crf 22 ficou
// indistinguível do original na comparação quadro a quadro; o teto de bitrate só segura picos.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PK = process.argv[2];
if (!PK || !fs.existsSync(PK)) { console.error('Informe a pasta do press kit.'); process.exit(1); }
const so = ((process.argv.find((a) => a.startsWith('--so=')) || '').slice(5)).split(',').filter(Boolean);
const FF = path.join(__dirname, 'remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const A = path.join(__dirname, 'assets');
// Vídeos e áudios vão para o repositório de mídias, clonado ao lado do lab; as capas ficam aqui.
const MID = path.join(__dirname, '../../media-angel-dnix');
if (!fs.existsSync(MID)) { console.error('Clone amplitudelab/media-angel-dnix ao lado do lab.'); process.exit(1); }
const V = (r) => path.join(PK, 'Vídeos', r);
const M = (r) => path.join(PK, 'Músicas Angel D-Nix ', r);
const ff = (args) => execFileSync(FF, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const mb = (f) => (fs.statSync(f).size / 1048576).toFixed(1) + ' MB';
const quer = (id) => !so.length || so.includes(id);
fs.mkdirSync(path.join(MID, 'video/noites'), { recursive: true });
fs.mkdirSync(path.join(MID, 'video/filmes'), { recursive: true });
fs.mkdirSync(path.join(MID, 'audio'), { recursive: true });
fs.mkdirSync(path.join(A, 'img/quadros'), { recursive: true });

const X264 = (crf, teto, g) => ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'film', '-crf', String(crf), '-maxrate', teto,
  '-bufsize', String(parseFloat(teto) * 2) + 'M', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', String(g),
  '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart'];

// 143 BPM: 16 batidas = 6,713 s. Sayná no vídeo do Ted: o segundo t do vídeo é o segundo t + 34,665 da faixa
// (correlação dos graves, ver INVENTARIO.md). A entrada do site liga a faixa em 36,996 s → vídeo em 2,331 s.
const BAT = 60 / 143;
const SAYNA_DESLOC = 34.665;
const ENTRADA = 43.709 - 16 * BAT;

// [id, origem, início, duração, filtro de imagem, saída, crf, teto, gop]
const cortes = [
  // Primeira tela: da entrada do som (16 batidas antes do drop) até o segundo drop de Sayná (137,695 s),
  // 240 batidas, 1min40, no mesmo segundo do som. Mais curto que isso o vídeo repetia o mesmo trecho.
  ['heroi', V('VÍDEOS TOCANDO /pista noite ted /12_sayna.mp4'), ENTRADA - SAYNA_DESLOC, 240 * BAT, 'scale=1920:1080:flags=lanczos', 'video/heroi.mp4', 22, '4M', 24],
  // No celular a janela é um triângulo (quase quadrado): recorte 1:1 do centro.
  ['heroi', V('VÍDEOS TOCANDO /pista noite ted /12_sayna.mp4'), ENTRADA - SAYNA_DESLOC, 240 * BAT, 'crop=2160:2160,scale=1080:1080:flags=lanczos', 'video/heroi-m.mp4', 22, '3M', 24],
  // God is a Woman: o vídeo que aparece por dentro das letras.
  ['god', V('VÍDEOS TOCANDO /pista noite ted /01_godisawoman_v2.mp4'), 66, 10, 'scale=1600:900:flags=lanczos', 'video/god.mp4', 23, '3.5M', 48],
  ['god', V('VÍDEOS TOCANDO /pista noite ted /01_godisawoman_v2.mp4'), 66, 10, 'crop=1215:2160:1312:0,scale=720:1280:flags=lanczos', 'video/god-m.mp4', 23, '2M', 48],
  // Cinema: as duas filmagens profissionais em 4K, uma de noite e uma de dia.
  ['ted', V('VÍDEOS TOCANDO /pista noite ted /15_aria.mp4'), 18, 10, 'scale=1920:1080:flags=lanczos', 'video/ted.mp4', 22, '5M', 48],
  ['ted', V('VÍDEOS TOCANDO /pista noite ted /15_aria.mp4'), 18, 10, 'scale=1280:720:flags=lanczos', 'video/ted-m.mp4', 22, '2.5M', 48],
  ['horus', V('VÍDEOS TOCANDO /Horus /Drop 6 (2).mp4'), 8, 10, 'scale=1920:1080:flags=lanczos', 'video/horus.mp4', 22, '5M', 60],
  ['horus', V('VÍDEOS TOCANDO /Horus /Drop 6 (2).mp4'), 8, 10, 'scale=1280:720:flags=lanczos', 'video/horus-m.mp4', 22, '2.5M', 60],
  // Noites: laços de 6 s em pé (720 × 1280, o dobro do tamanho em que aparecem).
  ['noites', V('VÍDEOS TOCANDO /Anaya/Angel D-Nix Anaya.MOV'), 78, 6, 'scale=720:1280:flags=lanczos', 'video/noites/anaya.mp4', 22, '3M', 60],
  ['noites', V('AFTERMOVIE /AFTER_ANGEL_ARCADIA (1).mp4'), 48, 6, 'scale=720:1280:flags=lanczos', 'video/noites/arcadia.mp4', 22, '3M', 60],
  ['noites', V('AFTERMOVIE /ANGEL_CLUBIN 2.mp4'), 9, 6, 'scale=720:1280:flags=lanczos', 'video/noites/clubin.mp4', 22, '3M', 60],
  ['noites', V('VÍDEOS TOCANDO /Arena épico /Samaya.mov'), 4, 6, 'scale=720:1280:flags=lanczos', 'video/noites/arena.mp4', 22, '3M', 60],
  ['noites', V('VÍDEOS TOCANDO /holli/Sayna.mov'), 18, 6, 'scale=720:1280:flags=lanczos', 'video/noites/holli.mp4', 22, '3M', 60],
  ['noites', V('VÍDEOS TOCANDO /ted/Pvtad.mov'), 4, 6, 'scale=720:1280:flags=lanczos', 'video/noites/ted-dia.mp4', 22, '3M', 60],
];
for (const [id, ent, ini, dur, vf, sai, crf, teto, g] of cortes) {
  if (!quer(id)) continue;
  const s = path.join(MID, sai);
  // 60 fps de celular viram 30: metade do peso e o mesmo movimento na tela.
  const r = /noites|horus/.test(sai) ? ['-r', '30'] : [];
  ff(['-ss', ini.toFixed(3), '-i', ent, '-t', dur.toFixed(3), '-an', '-vf', vf + ',format=yuv420p', ...r, ...X264(crf, teto, g), s]);
  // capa: primeiro quadro, para aparecer antes do vídeo
  const capa = path.join(A, 'img/quadros', path.basename(sai, '.mp4') + '.jpg');
  ff(['-i', s, '-frames:v', '1', '-q:v', '3', '-update', '1', capa]);
  console.log(sai, mb(s));
}

// Filmes com som: os três aftermovies mais diferentes entre si, em 1080 × 1920.
const filmes = [
  ['anaya', 'AFTERMOVIE /ANGEL_ANAYA_OK (1).mp4', 21],
  ['arcadia', 'AFTERMOVIE /AFTER_ANGEL_ARCADIA (1).mp4', 30],
  ['clubin', 'AFTERMOVIE /ANGEL_CLUBIN 2.mp4', 12],
];
if (quer('filmes')) for (const [id, rel, capaEm] of filmes) {
  const s = path.join(MID, 'video/filmes', id + '.mp4');
  ff(['-i', V(rel), '-vf', 'scale=1080:1920:flags=lanczos,format=yuv420p', '-r', '30', ...X264(23, '3.8M', 60), '-c:a', 'libfdk_aac', '-b:a', '160k', s]);
  ff(['-ss', String(capaEm), '-i', s, '-frames:v', '1', '-vf', 'scale=720:1280:flags=lanczos', '-q:v', '3', '-update', '1', path.join(A, 'img/quadros', 'filme-' + id + '.jpg')]);
  console.log('filme', id, mb(s));
}

// Áudio: Sayná inteira (a música da página) e 40 s de cada faixa, a partir de 16 batidas antes do drop.
const aac = (ent, ini, dur, sai, fade) => {
  const vol = fade ? ['-af', `volume='if(lt(t,0.04),t/0.04,if(gt(t,${dur - 3}),max(0,(${dur}-t)/3),1))':eval=frame`] : [];
  ff([...(ini ? ['-ss', String(ini)] : []), '-i', ent, ...(dur ? ['-t', String(dur)] : []), ...vol, '-c:a', 'libfdk_aac', '-b:a', '192k', '-f', 'mp4', path.join(MID, 'audio', sai)]);
  console.log('audio', sai, mb(path.join(MID, 'audio', sai)));
};
if (quer('audio')) {
  aac(M('Angel D-Nix - Sayná (Original Mix).wav'), 0, 0, 'sayna.m4a', false);
  aac(M('Angel D-Nix - Aria.wav'), (53.783 - 16 * BAT).toFixed(3), 40, 'previa-aria.m4a', true);
  aac(M('Angel D-nix & Drop - Samaya 143 M24 (2).wav'), (53.790 - 16 * BAT).toFixed(3), 40, 'previa-samaya.m4a', true);
  aac(M('Ariana Grande - God is a Woman (Angel D-Nix Remix) master 2.wav'), (99.136 - 16 * BAT).toFixed(3), 40, 'previa-god.m4a', true);
  aac(M('Drogas e Rosas (Arcanne & Angel D-Nix Remix) [MASTER 5].wav'), (68.657 - 16 * 60 / 140).toFixed(3), 40, 'previa-drogas.m4a', true);
}
