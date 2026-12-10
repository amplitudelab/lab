// Renderiza as peças da identidade em out/ e, com "site", refaz os vídeos que o site usa.
//   node render.mjs          -> tudo em out/ (vídeos, posts, destaques, cartão, og)
//   node render.mjs site     -> só Fundo, FundoVertical e Manifesto, já otimizados em ../video/
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(aqui, 'out');
const so = process.argv[2];
const browserExecutable = process.env.REMOTION_CHROME || null;
fs.mkdirSync(out, {recursive: true});

const serveUrl = await bundle({entryPoint: path.join(aqui, 'src/index.ts')});
const comp = (id, inputProps = {}) => selectComposition({serveUrl, id, inputProps, browserExecutable});

const video = async (id, arquivo, crf = 18) => {
  const c = await comp(id);
  await renderMedia({composition: c, serveUrl, codec: 'h264', crf, outputLocation: path.join(out, arquivo), browserExecutable});
  console.log('ok', arquivo);
};
const still = async (id, arquivo, inputProps = {}, scale = 1) => {
  const c = await comp(id, inputProps);
  await renderStill({composition: c, serveUrl, output: path.join(out, arquivo), inputProps, scale, browserExecutable});
  console.log('ok', arquivo);
};

// ffmpeg do próprio Remotion, para não depender do sistema
const ffmpeg = (args) => execFileSync('npx', ['remotion', 'ffmpeg', '-loglevel', 'error', '-y', ...args], {cwd: aqui, stdio: 'inherit'});

if (so === 'site') {
  await video('Fundo', 'fundo.mp4', 20);
  await video('FundoVertical', 'fundo-v.mp4', 22);
  await video('Manifesto', 'Manifesto.mp4');
  const v = path.join(aqui, '..', 'video');
  ffmpeg(['-i', path.join(out, 'fundo.mp4'), '-vf', 'scale=1600:-2', '-c:v', 'libx264', '-crf', '26', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', path.join(v, 'fundo.mp4')]);
  ffmpeg(['-i', path.join(out, 'fundo-v.mp4'), '-vf', 'scale=720:-2', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', path.join(v, 'fundo-m.mp4')]);
  ffmpeg(['-i', path.join(out, 'Manifesto.mp4'), '-vf', 'scale=720:-2', '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', path.join(v, 'manifesto.mp4')]);
  console.log('vídeos do site atualizados em ../video/');
} else {
  for (const id of ['LogoReveal', 'Manifesto', 'AgendaAberta', 'Fundo', 'FundoVertical']) await video(id, `${id}.mp4`);
  for (const id of ['PostCapa', 'PostFrase', 'PostFoto', 'PostServicos', 'OG']) await still(id, `${id}.png`);
  for (const t of ['drenagem', 'relaxante', 'terapeutica', 'agenda', 'sobre']) await still('Destaque', `destaque-${t}.png`, {tipo: t});
  await still('CartaoFrente', 'cartao-frente.png', {}, 2);
  await still('CartaoVerso', 'cartao-verso.png', {}, 2);
}
