import { AbsoluteFill, continueRender, delayRender, random, staticFile } from 'remotion';
import { COR } from './ritmo';

// Fontes do site (as mesmas da pasta ../fonts).
const espera = delayRender('fontes');
Promise.all([
  new FontFace('Fraunces', `url(${staticFile('Fraunces-VF.woff2')})`, { weight: '100 900' }).load(),
  new FontFace('Fraunces', `url(${staticFile('Fraunces-Italic-VF.woff2')})`, { weight: '100 900', style: 'italic' }).load(),
  new FontFace('IBM Plex Mono', `url(${staticFile('IBMPlexMono-Regular.woff2')})`).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(espera); }).catch(() => continueRender(espera));

// Raios de luz saindo do centro, como nos posts da marca. `giro` em graus.
export const Raios = ({ giro = 0, alfa = 1, cor = '143,220,255', n = 36, cx = '50%', cy = '50%', raio = '70%' }) => {
  const passo = 360 / n;
  return (
    <AbsoluteFill style={{
      opacity: alfa,
      background: `repeating-conic-gradient(from ${giro}deg at ${cx} ${cy}, rgba(${cor},0) 0deg, rgba(${cor},.55) ${passo * 0.18}deg, rgba(${cor},0) ${passo * 0.42}deg, rgba(${cor},0) ${passo}deg)`,
      WebkitMaskImage: `radial-gradient(circle at ${cx} ${cy}, #000 0, rgba(0,0,0,.6) 22%, transparent ${raio})`,
      maskImage: `radial-gradient(circle at ${cx} ${cy}, #000 0, rgba(0,0,0,.6) 22%, transparent ${raio})`,
    }} />
  );
};

// Brilho redondo (névoa de luz).
export const Brilho = ({ x = '50%', y = '50%', tam = 900, cor = COR.gelo, alfa = 1 }) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: tam, height: tam, marginLeft: -tam / 2, marginTop: -tam / 2,
    borderRadius: '50%', opacity: alfa, background: `radial-gradient(circle, ${cor} 0, transparent 68%)`,
  }} />
);

// Partículas de gelo subindo devagar. Cada uma sobe um número inteiro de telas em L quadros (laço sem emenda).
export const Particulas = ({ f, L, W, H, n = 70, semente = 'p', cor = '143,220,255', alfa = 1, escala = 1 }) => {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const r = (k) => random(`${semente}-${i}-${k}`);
    const voltas = 1 + Math.floor(r('v') * 2);
    const y = (1 - ((r('y') + (f / L) * voltas) % 1)) * (H + 40) - 20;
    const x = r('x') * W + Math.sin((f / L) * Math.PI * 2 * voltas + r('f') * 6) * 24;
    const t = (1.5 + r('t') * 4.5) * escala;
    const pisca = 0.35 + 0.65 * Math.abs(Math.sin((f / L) * Math.PI * 2 * (1 + Math.floor(r('p') * 3)) + r('q') * 6));
    pts.push(<div key={i} style={{
      position: 'absolute', left: x, top: y, width: t, height: t, borderRadius: '50%',
      background: `rgba(${cor},${(0.5 + r('a') * 0.5) * pisca * alfa})`, boxShadow: `0 0 ${t * 3}px rgba(${cor},${0.6 * pisca * alfa})`,
    }} />);
  }
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{pts}</AbsoluteFill>;
};

// Ruído finíssimo por cima dos degradês: evita faixas (banding) no vídeo de 8 bits.
export const Pontilhado = ({ f, alfa = 0.035 }) => (
  <AbsoluteFill style={{
    opacity: alfa, mixBlendMode: 'overlay',
    backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='${f % 7}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
  }} />
);
