// Renderiza as peças do site. Uso: node render.mjs [stills|videos] [Id]
// Precisa de public/ (preparar.js). REMOTION_CHROME aponta um chrome-headless-shell, se preciso.
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const aqui = path.dirname(fileURLToPath(import.meta.url));
const [modo = 'videos', so] = process.argv.slice(2);
const out = path.join(aqui, 'out');
fs.mkdirSync(out, { recursive: true });
const browserExecutable = process.env.REMOTION_CHROME || null;
const serveUrl = await bundle({ entryPoint: path.join(aqui, 'src/index.jsx'), publicDir: path.join(aqui, 'public') });
const pega = (id) => selectComposition({ serveUrl, id, browserExecutable });
if (modo === 'stills') {
  for (const [id, qs] of [['LogoReveal', [30, 55, 80, 105, 130, 180, 205]], ['LogoRevealVertical', [90, 180]], ['Palco', [240, 300, 345, 400, 425, 460, 510, 535, 570, 640]], ['PalcoVertical', [240, 400, 640]]]) {
    const composition = await pega(id);
    await Promise.all(qs.map((frame) => renderStill({ composition, serveUrl, browserExecutable, frame, scale: 0.33, imageFormat: 'jpeg', output: path.join(out, `${id}-${String(frame).padStart(3, '0')}.jpg`) })));
  }
  for (const [id, n] of [['Compartilhar', 'compartilhar'], ['LogoEstatico', 'logo-estatico']]) await renderStill({ composition: await pega(id), serveUrl, browserExecutable, imageFormat: 'jpeg', jpegQuality: 86, output: path.join(out, n + '.jpg') });
} else {
  for (const id of ['LogoReveal', 'LogoRevealVertical', 'LogoRevealQuadrado', 'Palco', 'PalcoVertical']) {
    if (so && so !== id) continue;
    const t = Date.now();
    await renderMedia({ composition: await pega(id), serveUrl, browserExecutable, codec: 'h264', crf: 16, muted: true, concurrency: Number(process.env.CONCORRENCIA || 2), outputLocation: path.join(out, `${id}.mp4`), timeoutInMilliseconds: 180000 });
    console.log(id, Math.round((Date.now() - t) / 1000) + 's');
  }
}
