import { AbsoluteFill, Img, random, staticFile } from 'remotion';
import { COR } from './ritmo';

// Aurora do jardim: três nuvens de luz que andam em laço fechado (período L, sem emenda).
export const Aurora = ({ f, L, W, H, forca = 1 }) => {
  const t = (f / L) * Math.PI * 2;
  const nuvem = (cx, cy, r, cor, a) => `radial-gradient(${r}px ${r * 0.8}px at ${cx}px ${cy}px, ${cor}${Math.round(a * 255).toString(16).padStart(2, '0')}, transparent 70%)`;
  const D = Math.max(W, H);
  const fundo = [
    nuvem(W * (0.25 + Math.sin(t) * 0.08), H * (0.3 + Math.cos(t) * 0.08), D * 0.55, COR.lotus, 0.28 * forca),
    nuvem(W * (0.78 + Math.cos(t + 1) * 0.07), H * (0.35 + Math.sin(t * 2) * 0.05), D * 0.45, COR.agua, 0.2 * forca),
    nuvem(W * (0.6 + Math.sin(t + 2) * 0.1), H * (0.85 + Math.cos(t + 2) * 0.05), D * 0.5, COR.rosa, 0.18 * forca),
  ].join(',');
  return <AbsoluteFill style={{ background: fundo }} />;
};

// Pólen: pontos de luz que sobem devagar. Cada um percorre a tela um número inteiro de vezes
// em L quadros, então o laço fecha sem salto.
export const Polen = ({ f, L, W, H, n = 70, brilho = 1, semente = 'p' }) => {
  const pontos = [];
  for (let i = 0; i < n; i++) {
    const r = (k) => random(`${semente}-${i}-${k}`);
    const voltas = 1 + Math.floor(r('v') * 2);
    const y = ((r('y') - (f / L) * voltas) % 1 + 1) % 1;
    const x = r('x') + Math.sin((f / L) * Math.PI * 2 * voltas + r('f') * 6) * 0.015;
    const tam = 1.5 + r('t') * 3.5;
    const a = (0.25 + r('a') * 0.6) * brilho * Math.sin(y * Math.PI);
    pontos.push(
      <div key={i} style={{
        position: 'absolute', left: x * W, top: (y * 1.1 - 0.05) * H, width: tam, height: tam, borderRadius: '50%',
        background: i % 3 === 0 ? COR.agua : i % 3 === 1 ? COR.lotus : COR.perola,
        opacity: Math.max(0, a), boxShadow: `0 0 ${tam * 3}px ${i % 3 === 0 ? COR.agua : COR.lotus}`,
      }} />,
    );
  }
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{pontos}</AbsoluteFill>;
};

// Mandala: oito lótus em roda. Gira 45° por laço, o que a devolve à mesma posição.
export const Mandala = ({ f, L, cx, cy, raio, alfa = 0.07 }) => {
  const giro = (f / L) * 45;
  const tam = raio * 0.62;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, rotate: `${giro}deg` }}>
      {Array.from({ length: 8 }, (_, k) => (
        <Img key={k} src={staticFile('lotus.webp')} style={{
          position: 'absolute', width: tam, height: tam * (489 / 437), left: -tam / 2, top: -raio,
          transformOrigin: `${tam / 2}px ${raio}px`, rotate: `${k * 45}deg`, opacity: alfa,
        }} />
      ))}
    </div>
  );
};

// Ondas de luz que saem do centro a cada bumbo.
export const Aneis = ({ f, desde, batida, cx, cy, raio, cor = COR.lotus }) => {
  if (f < desde) return null;
  const aneis = [];
  const k0 = Math.floor((f - desde) / batida);
  for (let k = Math.max(0, k0 - 3); k <= k0; k++) {
    const t = (f - desde - k * batida) / (batida * 3.2);
    if (t < 0 || t > 1) continue;
    const r = raio * (0.15 + t * 0.85);
    aneis.push(<div key={k} style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${2 + (1 - t) * 3}px solid ${cor}`, opacity: (1 - t) * 0.45 }} />);
  }
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{aneis}</AbsoluteFill>;
};
