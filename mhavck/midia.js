#!/usr/bin/env node
// Gera a mídia do site a partir da pasta do Drive do artista (baixada com o caminho no nome:
// "DJ__Videos__MVI_6418.MP4", "DJ__Fotos__IMG_9671.jpg"...).
// Uso: NODE_PATH=<pasta com sharp>/node_modules node mhavck/midia.js <pasta> [clipes|globo|audio|fotos ...]
'use strict';
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const [, , SRC, ...partes] = process.argv;
if (!SRC || !fs.existsSync(SRC)) { console.error('Informe a pasta do material.'); process.exit(1); }
const quer = (p) => !partes.length || partes.includes(p);
const A = path.join(__dirname, 'assets');
const ff = (...a) => new Promise((ok, no) => execFile('ffmpeg', ['-v', 'error', '-y', ...a], (e, _, s) => (e ? no(new Error(s)) : ok())));
const fila = async (itens, n, fn) => { const q = [...itens]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
const dois = (n) => String(n).padStart(2, '0');
const V = (n) => path.join(SRC, n);
const M = (n) => V(`DJ__Videos__MVI_${n}.MP4`);
const W = (n) => V(`DJ__Videos__WhatsApp Video 2026-12-27 at ${n}.mp4`);

// [arquivo, início em s, giro]. Os MVI foram filmados com a câmera em pé, para um lado ou para o outro.
const CLIPES = [
  [M(6418), 5, 1], [M(6551), 20, 2], [M(6552), 12, 2], [M(6554), 10, 1], [M(6555), 2.5, 2], [M(6556), 0, 2], [M(6557), 0, 1], [M(6558), 5, 2],
  [V('DJ__Videos__WhatsApp Video 2025-07-22 at 09.37.06_a67bc030.mp4'), 7],
  [W('16.35.29'), 6], [W('16.36.17'), 10], [W('16.38.04'), 15], [W('16.43.03'), 28], [W('16.43.58'), 18], [W('16.45.46'), 28],
  [W('16.47.28'), 27], [W('16.48.24'), 26], [W('16.50.09'), 36], [W('16.51.08'), 22], [W('16.53.39'), 8], [W('16.57.04 (1)'), 0],
  [W('16.57.04'), 18], [W('16.57.50'), 10], [W('16.58.45'), 14], [W('17.04.27 (1)'), 2], [W('17.04.27'), 5], [W('17.04.28 (1)'), 10],
  [W('17.04.28 (2)'), 5], [W('17.04.28 (3)'), 4], [W('17.04.28'), 22], [W('17.06.31'), 38], [W('17.07.40'), 28], [W('18.45.40'), 6],
  [W('18.47.52'), 47], [W('18.50.11'), 44], [W('18.54.45'), 83], [W('18.55.48'), 13], [V('Reels__Tiktok.mov'), 13],
];
const DUR = 8;

// Projeto "1ST 2027" gravado do Ableton: 130 BPM, drop medido em 47,650 s. O corte vai do compasso 73
// ao 111 (38 compassos exatos), então a repetição emenda no tempo. No corte o drop fica em 44,308 s.
const LIVE = V('DJ__Videos__2026-12-27 11-05-54.mp4');
const COMPASSO = 240 / 130;
const INI = 47.650 - 24 * COMPASSO;
const TOTAL = 38 * COMPASSO;

(async () => {
  if (quer('clipes')) await fila(CLIPES.map((c, i) => [...c, dois(i + 1)]), 4, async ([src, ini, giro, n]) => {
    if (n === undefined) { n = giro; giro = 0; }
    const alto = /MVI|Reels/.test(src) ? '1080:1920' : '720:1280';
    const g = giro ? `transpose=${giro},` : '';
    const o = path.join(A, `video/clipes/${n}.mp4`);
    await ff('-ss', String(ini), '-t', String(DUR), '-i', src, '-vf', `${g}scale=${alto}:force_original_aspect_ratio=increase:flags=lanczos,crop=${alto},fps=30,setsar=1`,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', /MVI|Reels/.test(src) ? '25' : '26', '-maxrate', /MVI|Reels/.test(src) ? '2.4M' : '1.4M', '-bufsize', '3M', '-pix_fmt', 'yuv420p', '-g', '60',
      '-af', `loudnorm=I=-15:TP=-1.5,afade=t=in:d=0.15,afade=t=out:st=${DUR - 0.4}:d=0.4`, '-c:a', 'aac', '-ar', '48000', '-b:a', '112k', '-movflags', '+faststart', o);
    await ff('-ss', '1', '-i', o, '-frames:v', '1', '-vf', 'scale=270:-2:flags=lanczos', '-c:v', 'libwebp', '-quality', '74', path.join(A, `img/quadros/${n}.webp`));
  });

  if (quer('globo')) { // os 38 clipes num mosaico 8 × 5: um vídeo só alimenta todos os espelhos do globo
    const cel = 240, ent = [], fl = [];
    for (let i = 0; i < 40; i++) {
      ent.push('-t', String(DUR), '-i', path.join(A, `video/clipes/${dois((i % 38) + 1)}.mp4`));
      fl.push(`[${i}:v]crop=iw*.9:iw*.9:(iw-ow)/2:(ih-oh)*.42,scale=${cel}:${cel}:flags=lanczos,fps=24[c${i}]`);
    }
    const pos = Array.from({ length: 40 }, (_, i) => `${(i % 8) * cel}_${Math.floor(i / 8) * cel}`).join('|');
    fl.push(`${Array.from({ length: 40 }, (_, i) => `[c${i}]`).join('')}xstack=inputs=40:layout=${pos}[v]`);
    const g = path.join(A, 'video/globo.mp4');
    await ff(...ent, '-filter_complex', fl.join(';'), '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '25', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-g', '48', '-movflags', '+faststart', g);
    await ff('-i', g, '-vf', 'scale=960:600:flags=lanczos', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-pix_fmt', 'yuv420p', '-g', '48', '-movflags', '+faststart', path.join(A, 'video/globo-m.mp4'));
    await ff('-ss', '1', '-i', g, '-frames:v', '1', '-vf', 'scale=960:600', '-c:v', 'libwebp', '-quality', '70', path.join(A, 'img/globo.webp'));
  }

  if (quer('audio')) {
    await ff('-ss', String(INI), '-t', String(TOTAL), '-i', LIVE, '-vn', '-af', 'volume=11dB,alimiter=limit=0.9:level=disabled:attack=2:release=60', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(A, 'audio/1st-2027.m4a'));
    await ff('-ss', String(INI), '-t', String(TOTAL), '-i', LIVE, '-an', '-vf', 'crop=295:166:985:554,scale=590:332:flags=lanczos,fps=30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-g', '30', '-movflags', '+faststart', path.join(A, 'video/estudio.mp4'));
    await ff('-ss', '32.5', '-i', path.join(A, 'video/estudio.mp4'), '-frames:v', '1', '-c:v', 'libwebp', '-quality', '78', path.join(A, 'img/estudio.webp'));
    // energia por meia batida, para a linha do tempo do rodapé
    const raw = path.join(__dirname, 'onda.f32');
    await ff('-i', path.join(A, 'audio/1st-2027.m4a'), '-ac', '1', '-ar', '12000', '-f', 'f32le', raw);
    const b = fs.readFileSync(raw), f = new Float32Array(b.buffer, b.byteOffset, b.length >> 2), n = 304;
    const e = Array.from({ length: n }, (_, i) => { let s = 0; const a = Math.floor(i * f.length / n), z = Math.floor((i + 1) * f.length / n); for (let k = a; k < z; k++) s += f[k] * f[k]; return Math.sqrt(s / (z - a)); });
    const m = Math.max(...e);
    fs.writeFileSync(path.join(__dirname, 'onda.json'), JSON.stringify(e.map((x) => +(x / m).toFixed(2))));
    fs.unlinkSync(raw);
  }

  if (quer('fotos')) {
    const sharp = require('sharp');
    const F = (n) => V(`DJ__Fotos__${n}`), L = (n, u = '') => F(`Foto por @luansloboda-${n}${u}.JPG`), Z = (n) => F(`WhatsApp Image 2026-12-27 at ${n}.jpeg`);
    const lista = {
      azul: F('IMG_9671.jpg'), magenta: F('IMG_9592.jpg'), verde: F('IMG_9654.jpg'), ambar: F('IMG_9484.jpg'), ciano: F('IMG_9688.jpg'),
      'cobalto-neon': F('IMG_9523.jpg'), 'azul-perfil': F('IMG_9669.jpg'), 'azul-fone': F('IMG_9497.jpg'), 'azul-mesa': F('IMG_9707.jpg'), 'azul-toque': F('IMG_9502.jpg'),
      'azul-neon': F('IMG_9493.jpg'), 'magenta-frente': F('IMG_9582.jpg'), 'magenta-mao': F('IMG_9551.jpg'), 'ambar-riso': F('IMG_9471.jpg'),
      'clube-costas': L(20, ' (1)'), 'clube-teto': L(25, ' (1)'), 'clube-bracos': L(11, ' (1)'), 'clube-vertical': L(12, ' (1)'), 'clube-mao': L(16), 'clube-perfil': L(13, ' (1)'),
      'clube-chuva': L('04', ' (1)'), 'clube-ouro': L('03', ' (1)'), 'clube-roxo': L('02', ' (1)'), 'clube-circulo': L('07', ' (1)'), 'clube-pb': L('05', ' (1)'), 'clube-verde': L('08', ' (1)'),
      'clube-pista': L(22, ' (1)'), 'clube-telao': L(29, ' (1)'),
      'vinil-pb': Z('16.40.44'), 'vinil-riso': Z('16.40.44 (3)'), 'vinil-olhar': Z('16.40.44 (1)'), 'vinil-alto': Z('16.40.44 (4)'),
      'neon-rosa': Z('18.52.54'), 'neon-mesa': Z('18.53.12'), 'jardim': Z('17.04.27'), 'bambu': Z('16.36.30'),
    };
    const dim = {};
    await fila(Object.entries(lista), 4, async ([n, src]) => {
      const base = sharp(src).rotate();
      const g = await base.clone().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(A, `img/fotos/${n}.webp`));
      await base.clone().resize({ width: 900, height: 900, fit: 'inside' }).webp({ quality: 78 }).toFile(path.join(A, `img/fotos/${n}-p.webp`));
      dim[n] = [g.width, g.height];
    });
    fs.writeFileSync(path.join(__dirname, 'fotos.json'), JSON.stringify(Object.fromEntries(Object.keys(lista).map((k) => [k, dim[k]])), null, 1));
  }

  console.log('pronto', partes.join(' '));
})().catch((e) => { console.error(e.message); process.exit(1); });
