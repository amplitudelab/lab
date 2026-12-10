// Copia fotos, som e fontes para public/ (fora do repositório). Rode depois do npm install.
const fs = require('fs');
const path = require('path');

const aqui = __dirname;
const site = path.join(aqui, '..');
const pub = path.join(aqui, 'public');
fs.mkdirSync(path.join(pub, 'fonts'), {recursive: true});

const copiar = (de, para) => {
  fs.copyFileSync(de, path.join(pub, para));
  console.log('ok', para);
};

copiar(path.join(site, 'img', 'sala.webp'), 'sala.webp');
copiar(path.join(site, 'img', 'sessao.webp'), 'sessao.webp');
copiar(path.join(site, 'audio', 'ambiente.mp3'), 'ambient.mp3');

const fontes = [
  ['fraunces', ['latin-300-normal', 'latin-400-normal', 'latin-300-italic', 'latin-400-italic']],
  ['manrope', ['latin-300-normal', 'latin-400-normal', 'latin-600-normal']],
];
for (const [familia, cortes] of fontes) {
  for (const c of cortes) {
    const nome = `${familia}-${c}.woff2`;
    copiar(path.join(aqui, 'node_modules', '@fontsource', familia, 'files', nome), path.join('fonts', nome));
  }
}
