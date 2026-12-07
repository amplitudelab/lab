// Renderiza as peças do site da Angel D-Nix num processo só (o bundle sai uma vez).
// Uso: node render.mjs [stills|videos|tudo] [--so=Id1,Id2] [--novo-bundle]
// As cópias de trabalho em public/ saem sozinhas de ../fonts e ../assets.
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const modo = args.find((a) => !a.startsWith('--')) || 'tudo';
const so = (args.find((a) => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
const out = path.join(aqui, 'out');
fs.mkdirSync(out, { recursive: true });

// Cópias de trabalho em public/, tiradas de ../fonts e ../assets (public/ não vai para o repositório).
const site = path.join(aqui, '..');
const copias = [
  ...['Fraunces-VF', 'Fraunces-Italic-VF', 'InstrumentSans-VF', 'IBMPlexMono-Regular'].map((f) => [`fonts/${f}.woff2`, `${f}.woff2`]),
  ...['logo-branco', 'logo-gelo', 'logo-preto', 'simbolo-3d', 'simbolo-branco', 'simbolo-preto'].map((f) => [`assets/img/marca/${f}.webp`, `${f}.webp`]),
  ...['01-largo', '03'].map((f) => [`assets/img/fotos/${f}.webp`, `fotos/${f}.webp`]),
];
for (const [de, para] of copias) {
  const alvo = path.join(aqui, 'public', para);
  if (fs.existsSync(alvo)) continue;
  fs.mkdirSync(path.dirname(alvo), { recursive: true });
  fs.copyFileSync(path.join(site, de), alvo);
}

// Se o Chrome que vem com o renderizador não abrir, aponte outro em REMOTION_CHROME
// (o chrome-headless-shell do Playwright funciona).
const browserExecutable = process.env.REMOTION_CHROME || null;
const t0 = Date.now();
const marca = path.join(out, 'bundle.txt');
let serveUrl = !args.includes('--novo-bundle') && fs.existsSync(marca) ? fs.readFileSync(marca, 'utf8').trim() : '';
if (!serveUrl || !fs.existsSync(serveUrl)) {
  serveUrl = await bundle({ entryPoint: path.join(aqui, 'src/index.jsx'), publicDir: path.join(aqui, 'public') });
  fs.writeFileSync(marca, serveUrl);
}
console.log('bundle', ((Date.now() - t0) / 1000).toFixed(0) + 's');

const pega = (id) => selectComposition({ serveUrl, id, browserExecutable, timeoutInMilliseconds: 180000 });
const quer = (id) => !so.length || so.includes(id);

if (modo === 'stills' || modo === 'tudo') {
  const lista = [
    ['Abertura', [40, 70, 95, 130, 175, 196, 204, 214]],
    ['AberturaVertical', [95, 175, 204]],
  ];
  for (const [id, quadros] of lista) {
    if (!quer(id)) continue;
    const composition = await pega(id);
    for (const frame of quadros) {
      const arq = path.join(out, `${id}-${frame}.jpg`);
      await renderStill({ composition, serveUrl, output: arq, frame, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.4, browserExecutable, timeoutInMilliseconds: 180000 });
      console.log('still', path.basename(arq));
    }
  }
}

if (quer('Compartilhar') && (modo === 'stills' || modo === 'tudo')) {
  const composition = await pega('Compartilhar');
  await renderStill({ composition, serveUrl, output: path.join(out, 'compartilhar.jpg'), imageFormat: 'jpeg', jpegQuality: 90, browserExecutable, timeoutInMilliseconds: 180000 });
  console.log('still compartilhar.jpg');
}

if (modo === 'videos' || modo === 'tudo') {
  for (const id of ['Abertura', 'AberturaVertical']) {
    if (!quer(id)) continue;
    const composition = await pega(id);
    const arq = path.join(out, `${id}.mp4`);
    const t = Date.now();
    await renderMedia({
      composition, serveUrl, codec: 'h264', crf: 16, muted: true, outputLocation: arq,
      concurrency: Number(process.env.CONCORRENCIA || 3), browserExecutable, timeoutInMilliseconds: 600000,
      onProgress: ({ progress }) => process.stdout.write(`${id} ${Math.round(progress * 100)}%   \r`),
    });
    console.log(`\nvideo ${id} ${((Date.now() - t) / 1000).toFixed(0)}s`);
  }
}
console.log('FIM', ((Date.now() - t0) / 1000).toFixed(0) + 's');
