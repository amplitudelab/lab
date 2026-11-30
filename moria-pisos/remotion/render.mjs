// Renderiza as peças da Moriá num processo só (o bundle sai uma vez).
// Uso: node render.mjs [stills|videos|previa|tudo] [--novo-bundle]   (padrão: tudo)
// Neste PC: REMOTION_CHROME aponta o chrome-headless-shell do Playwright (o Chrome do Remotion não responde).
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const modo = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'tudo';
const out = path.join(aqui, 'out');
fs.mkdirSync(out, { recursive: true });
const browserExecutable = process.env.REMOTION_CHROME || null;
const t0 = Date.now();
const marca = path.join(out, 'bundle.txt');
let serveUrl = !process.argv.includes('--novo-bundle') && fs.existsSync(marca) ? fs.readFileSync(marca, 'utf8').trim() : '';
if (!serveUrl || !fs.existsSync(serveUrl)) {
  serveUrl = await bundle({ entryPoint: path.join(aqui, 'src/index.jsx'), publicDir: path.join(aqui, 'public') });
  fs.writeFileSync(marca, serveUrl);
}
console.log('bundle', ((Date.now() - t0) / 1000).toFixed(0) + 's');
const pega = (id) => selectComposition({ serveUrl, id, browserExecutable, timeoutInMilliseconds: 120000 });
const still = async (id, arq, frame = 0, scale = 1, fmt = 'png') => {
  const composition = await pega(id);
  await renderStill({ composition, serveUrl, output: path.join(out, arq), frame, imageFormat: fmt, ...(fmt === 'jpeg' ? { jpegQuality: 82 } : {}), scale, browserExecutable, timeoutInMilliseconds: 120000 });
  console.log('still', arq);
};

if (modo === 'previa') {
  for (const [id, fr] of [['Abertura', 30], ['Abertura', 90], ['Abertura', 170], ['ReelObra', 20], ['ReelObra', 100], ['ReelObra', 160], ['ReelObra', 420], ['Fundo', 0], ['Fundo', 108]]) {
    await still(id, `previa-${id}-${fr}.jpg`, fr, 0.4, 'jpeg');
  }
}
if (modo === 'stills' || modo === 'tudo') {
  await still('Perfil', 'perfil.png');
  for (const id of ['orcamento', 'obras', 'vinilico', 'laminado', 'escadas', 'comercial', 'reformas', 'antesdepois', 'clientes', 'loja']) {
    await still('Destaque-' + id, `destaque-${id}.png`);
  }
  for (const id of ['PostObra', 'PostDica', 'PostQuickStep']) await still(id, `${id}.jpg`, 0, 1, 'jpeg');
}
if (modo === 'videos' || modo === 'tudo') {
  for (const id of ['Abertura', 'AberturaVertical', 'ReelObra', 'Fundo']) {
    const composition = await pega(id);
    const t = Date.now();
    await renderMedia({
      composition, serveUrl, codec: 'h264', crf: 18, muted: true,
      outputLocation: path.join(out, `${id}.mp4`), concurrency: 4, browserExecutable, timeoutInMilliseconds: 180000,
    });
    console.log(`video ${id} ${((Date.now() - t) / 1000).toFixed(0)}s`);
  }
}
console.log('FIM', ((Date.now() - t0) / 1000).toFixed(0) + 's');
