// Leva os masters do Remotion (out/) para o site: vídeos em tamanho de web, capas e miniaturas.
// Uso: node finalizar.js   (depois de node render.mjs tudo)
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FF = path.join(__dirname, 'node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe');
const OUT = path.join(__dirname, 'out');
const SITE = path.join(__dirname, '..');
const VID = path.join(SITE, 'video');
const PECAS = path.join(SITE, 'marca/pecas');
const MINI = path.join(PECAS, 'mini');
for (const d of [VID, PECAS, MINI]) fs.mkdirSync(d, { recursive: true });
const ff = (a) => execFileSync(FF, ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
const kb = (f) => Math.round(fs.statSync(f).size / 1024) + ' KB';
const h264 = (ent, sai, w, crf, teto) => {
  ff(['-i', path.join(OUT, ent), '-an', '-vf', `scale=${w}:-2`, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-maxrate', teto, '-bufsize', '6M',
    '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-g', '60', '-movflags', '+faststart', sai]);
  console.log(path.relative(SITE, sai), kb(sai));
};
const quadro = (ent, sai, seg, filtro) => {
  ff(['-ss', String(seg), '-i', path.join(OUT, ent), '-frames:v', '1', '-vf', filtro, '-q:v', '4', '-update', '1', sai]);
  console.log(path.relative(SITE, sai), kb(sai));
};
const imagem = (ent, sai, filtro) => {
  ff(['-i', path.join(OUT, ent), '-vf', filtro, '-q:v', filtro === 'null' ? '2' : '4', '-update', '1', sai]);
  console.log(path.relative(SITE, sai), kb(sai));
};

// Janela da primeira tela do site
h264('Fundo.mp4', path.join(VID, 'fundo.mp4'), 880, 25, '2.2M');
h264('Fundo.mp4', path.join(VID, 'fundo-m.mp4'), 560, 27, '1.1M');

// Peças para o Instagram e para o plano visual
h264('Abertura.mp4', path.join(PECAS, 'abertura.mp4'), 1280, 22, '3M');
h264('AberturaVertical.mp4', path.join(PECAS, 'abertura-vertical.mp4'), 1080, 21, '5M');
h264('ReelObra.mp4', path.join(PECAS, 'reel-obra.mp4'), 1080, 21, '6M');
quadro('Abertura.mp4', path.join(MINI, 'abertura.jpg'), 5.5, 'scale=960:-2');
quadro('AberturaVertical.mp4', path.join(MINI, 'abertura-vertical.jpg'), 5.5, 'scale=540:-2');
quadro('ReelObra.mp4', path.join(MINI, 'reel-obra.jpg'), 2.6, 'scale=540:-2');

// Capas dos destaques e foto de perfil: o arquivo inteiro para subir, e o miolo redondo em miniatura
const DEST = ['orcamento', 'obras', 'vinilico', 'laminado', 'escadas', 'comercial', 'reformas', 'antesdepois', 'clientes', 'loja'];
for (const id of DEST) {
  imagem(`destaque-${id}.png`, path.join(PECAS, `destaque-${id}.jpg`), 'null'); // JPG de alta qualidade: o PNG passa de 1,9 MB
  imagem(`destaque-${id}.png`, path.join(MINI, `destaque-${id}.jpg`), 'crop=1080:1080:0:420,scale=280:280');
}
imagem('perfil.png', path.join(PECAS, 'perfil.jpg'), 'null');
imagem('perfil.png', path.join(MINI, 'perfil.jpg'), 'scale=320:320');

// Modelos de post
for (const id of ['PostObra', 'PostDica', 'PostQuickStep']) {
  fs.copyFileSync(path.join(OUT, `${id}.jpg`), path.join(PECAS, `${id}.jpg`));
  imagem(`${id}.jpg`, path.join(MINI, `${id}.jpg`), 'scale=540:-2');
}
console.log('pronto');
