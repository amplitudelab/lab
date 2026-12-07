import { useEffect, useState } from 'react';
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile } from 'remotion';
import { Video } from '@remotion/media';
import { COR } from './ritmo';

// Fontes do site (copiadas para public/fontes por preparar.js). O quadro só sai depois que carregam.
const FONTES = [
  ['Archivo', 'Archivo-VF.woff2', { weight: '100 900', stretch: '62% 125%' }],
  ['Bodoni Moda', 'BodoniModa-VF.woff2', { weight: '400 900' }],
  ['Bodoni Moda', 'BodoniModa-Italic-VF.woff2', { weight: '400 900', style: 'italic' }],
  ['Martian Mono', 'MartianMono-VF.woff2', { weight: '100 800', stretch: '75% 112.5%' }],
];
let fontesProntas = null;
export const useFontes = () => {
  const [h] = useState(() => delayRender('fontes'));
  useEffect(() => {
    if (!fontesProntas) {
      fontesProntas = Promise.all(FONTES.map(([fam, arq, d]) => {
        const f = new FontFace(fam, `url(${staticFile('fontes/' + arq)})`, d);
        document.fonts.add(f);
        return f.load();
      }));
    }
    fontesProntas.then(() => continueRender(h));
  }, [h]);
};

// Um trecho de vídeo de pista, cobrindo a tela inteira, com a cor da Kay:
// contraste e saturação, sombras puxadas para o vinho e um rosa suave nas luzes.
// `inicio` é em quadros dentro do clipe; `zoom` e `x`/`y` deslocam o recorte.
export const Clipe = ({ nome, inicio = 0, zoom = 1, x = 0, y = 0, brilho = 0.82, style }) => (
  <AbsoluteFill style={{ overflow: 'hidden', background: COR.breu, ...style }}>
    <AbsoluteFill style={{ transform: `translate(${x}%, ${y}%) scale(${zoom})` }}>
      <Video src={staticFile(`clipes/${nome}.mp4`)} trimBefore={inicio} muted objectFit="cover"
        style={{ width: '100%', height: '100%', filter: `saturate(1.18) contrast(1.1) brightness(${brilho})` }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${COR.rosaEscuro}55, transparent 45%, ${COR.breu}aa)`, mixBlendMode: 'multiply' }} />
    <AbsoluteFill style={{ background: `radial-gradient(80% 70% at 50% 40%, ${COR.rosa}22, transparent 70%)`, mixBlendMode: 'screen' }} />
  </AbsoluteFill>
);

// Vinheta: escurece as bordas sem desenhar moldura.
export const Vinheta = ({ forca = 0.7 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 50%, transparent 45%, rgba(11,6,9,${forca}) 100%)` }} />
);

// Brasas: pontos que sobem e somem. `laco` (em quadros) faz o movimento fechar o ciclo, para o fundo
// repetir sem salto. `f` é o quadro atual.
export const Brasas = ({ f, n = 90, laco = 400, W, H, forca = 1, semente = 'b' }) => (
  <AbsoluteFill style={{ mixBlendMode: 'screen' }}>
    {Array.from({ length: n }, (_, i) => {
      const fase = random(`${semente}f${i}`);
      const p = ((f / laco) * (1 + Math.floor(random(`${semente}v${i}`) * 2)) + fase) % 1; // 1 ou 2 voltas por laço
      const x0 = random(`${semente}x${i}`) * W;
      const ondula = Math.sin((p * 2 + fase) * Math.PI * 2) * 28 * (W / 1920);
      const y = H * 1.05 - p * H * 1.15;
      const r = (1.2 + random(`${semente}r${i}`) * 2.8) * (Math.max(W, H) / 1920);
      const alfa = Math.sin(p * Math.PI) * (0.35 + random(`${semente}a${i}`) * 0.65) * forca;
      const cor = i % 7 === 0 ? COR.gelo : i % 3 === 0 ? COR.branco : COR.rosa;
      return <div key={i} style={{ position: 'absolute', left: x0 + ondula, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: cor, opacity: alfa, boxShadow: `0 0 ${r * 4}px ${cor}` }} />;
    })}
  </AbsoluteFill>
);

export const Logo = ({ largura, cor = 'rosa', style }) => (
  <Img src={staticFile(cor === 'rosa' ? 'logo-rosa.webp' : 'logo-branco.webp')} style={{ position: 'absolute', width: largura, height: largura * (820 / 956), ...style }} />
);
