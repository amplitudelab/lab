import { AbsoluteFill, continueRender, delayRender, random, staticFile } from 'remotion';
import { COR } from './ritmo';

// Fontes do site (as mesmas da pasta ../fonts): Bungee e Bungee Shade.
const espera = delayRender('fontes');
Promise.all([
  new FontFace('Bungee', `url(${staticFile('Bungee-Regular.ttf')})`).load(),
  new FontFace('Bungee Shade', `url(${staticFile('BungeeShade-Regular.ttf')})`).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(espera); }).catch(() => continueRender(espera));

// Lona do circo vista de baixo: gomos que giram. 24 gomos de 15°: girar 15° (ou múltiplo) fecha o laço.
export const Lona = ({ giro = 0, cx, cy, cor = COR.listra, fundo = COR.breu, alfa = 1 }) => (
  <AbsoluteFill style={{
    background: `repeating-conic-gradient(from ${giro}deg at ${cx}px ${cy}px, ${cor} 0deg 7.5deg, ${fundo} 7.5deg 15deg)`,
    opacity: alfa,
  }} />
);

// Canhões de luz que varrem a lona.
export const Holofotes = ({ f, L, W, H, forca = 1, cores = [COR.acido, COR.neon] }) => {
  const t = (f / L) * Math.PI * 2;
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', pointerEvents: 'none' }}>
      {cores.map((c, k) => {
        const ang = Math.sin(t * (k + 1) + k * 2) * 28 + (k ? 14 : -14);
        return (
          <div key={k} style={{
            position: 'absolute', left: k ? W * 0.82 : W * 0.18, top: H * 1.05, width: Math.max(W, H) * 0.5, height: Math.max(W, H) * 1.5,
            marginLeft: -Math.max(W, H) * 0.25, transformOrigin: '50% 100%', translate: `0 -100%`, rotate: `${ang}deg`,
            background: `linear-gradient(0deg, ${c}${Math.round(0.5 * forca * 255).toString(16).padStart(2, '0')}, transparent 85%)`,
            clipPath: 'polygon(46% 100%, 54% 100%, 100% 0, 0 0)', filter: 'blur(2px)',
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

// Moldura de lâmpadas: uma fileira em volta da tela que "corre" (acende de duas em duas).
export const Lampadas = ({ f, W, H, passo = 46, acesas = 1, fase = 0 }) => {
  const pontos = [];
  const m = passo / 2;
  const nx = Math.floor((W - 2 * m) / passo), ny = Math.floor((H - 2 * m) / passo);
  const pos = [];
  for (let i = 0; i <= nx; i++) pos.push([m + i * ((W - 2 * m) / nx), m]);
  for (let j = 1; j <= ny; j++) pos.push([W - m, m + j * ((H - 2 * m) / ny)]);
  for (let i = nx - 1; i >= 0; i--) pos.push([m + i * ((W - 2 * m) / nx), H - m]);
  for (let j = ny - 1; j >= 1; j--) pos.push([m, m + j * ((H - 2 * m) / ny)]);
  const limite = Math.round(pos.length * acesas);
  pos.forEach(([x, y], k) => {
    if (k >= limite) return;
    const liga = (k + Math.floor(f / 3) + fase) % 2 === 0;
    pontos.push(<div key={k} style={{
      position: 'absolute', left: x - 6, top: y - 6, width: 12, height: 12, borderRadius: '50%',
      background: liga ? COR.ouro : '#5a4520', boxShadow: liga ? `0 0 14px ${COR.ouro}, 0 0 30px rgba(255,207,74,.5)` : 'none',
    }} />);
  });
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{pontos}</AbsoluteFill>;
};

// Confete que cai. Cada pedaço desce um número inteiro de telas em L quadros (laço sem emenda).
export const Confete = ({ f, L, W, H, n = 60, desde = 0, semente = 'c', estouro = false }) => {
  const cores = [COR.acido, COR.neon, COR.ouro, COR.osso, COR.roxo];
  const pedacos = [];
  for (let i = 0; i < n; i++) {
    const r = (k) => random(`${semente}-${i}-${k}`);
    let x, y, giro;
    if (estouro) {
      // explode do centro e cai
      const t = (f - desde) / 30;
      if (t < 0) continue;
      const ang = r('a') * Math.PI * 2, vel = (0.4 + r('v') * 0.9) * Math.max(W, H);
      x = W / 2 + Math.cos(ang) * vel * Math.min(t, 1.2) * 0.8;
      y = H * 0.45 + Math.sin(ang) * vel * Math.min(t, 1.2) * 0.6 + 0.5 * 900 * t * t;
      giro = t * (r('g') - 0.5) * 1440;
    } else {
      const voltas = 1 + Math.floor(r('q') * 2);
      y = ((r('y') + (f / L) * voltas) % 1) * (H + 60) - 30;
      x = r('x') * W + Math.sin((f / L) * Math.PI * 2 * voltas + r('f') * 6) * 30;
      giro = (f / L) * 360 * voltas * (r('g') > 0.5 ? 1 : -1) + r('g0') * 360;
    }
    const fita = i % 3 === 0;
    pedacos.push(<div key={i} style={{
      position: 'absolute', left: x, top: y, width: fita ? 6 : 12, height: fita ? 30 : 18, borderRadius: 2,
      background: cores[i % cores.length], rotate: `${giro}deg`, opacity: 0.9,
    }} />);
  }
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{pedacos}</AbsoluteFill>;
};

// Ondas de choque a cada kick.
export const Choques = ({ f, desde, batida, cx, cy, raio, cor = COR.acido }) => {
  if (f < desde) return null;
  const k0 = Math.floor((f - desde) / batida);
  const aneis = [];
  for (let k = Math.max(0, k0 - 2); k <= k0; k++) {
    const t = (f - desde - k * batida) / (batida * 2.4);
    if (t < 0 || t > 1) continue;
    const r = raio * (0.2 + t * 0.8);
    aneis.push(<div key={k} style={{ position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${3 + (1 - t) * 6}px solid ${k % 2 ? COR.neon : cor}`, opacity: (1 - t) * 0.7 }} />);
  }
  return <AbsoluteFill style={{ pointerEvents: 'none' }}>{aneis}</AbsoluteFill>;
};
