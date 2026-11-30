import { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, continueRender, delayRender, Img, random, staticFile } from 'remotion';
import { COR } from './ritmo';

// Fontes do site (as mesmas da pasta ../fonts).
const espera = delayRender('fontes');
Promise.all([
  new FontFace('Anybody', `url(${staticFile('anybody.woff2')})`, { weight: '100 900', stretch: '50% 150%' }).load(),
  new FontFace('Anybody', `url(${staticFile('anybody-italic.woff2')})`, { weight: '100 900', stretch: '50% 150%', style: 'italic' }).load(),
  new FontFace('Dela Gothic One', `url(${staticFile('dela-gothic-one.woff2')})`).load(),
  new FontFace('Martian Mono', `url(${staticFile('martian-mono.woff2')})`, { weight: '100 800', stretch: '75% 112.5%' }).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(espera); }).catch(() => continueRender(espera));

// Grão do papel (o mesmo do site).
const GRAO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .22 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23g)'/%3E%3C/svg%3E")`;
export const Papel = ({ cor = COR.papel }) => <AbsoluteFill style={{ background: `${GRAO}, ${cor}` }} />;

// Borda rasgada do lambe-lambe: pontos a cada ~3% em cada lado, mordida irregular para dentro.
export const rasgo = (semente) => {
  let n = 0;
  const r = () => random(`${semente}-${n++}`);
  const fundo = () => (r() < 0.15 ? 1.6 + r() * 1.6 : r() * 1.1);
  const p = [];
  for (let x = 0; x <= 100; x += 2.5 + r() * 2) p.push(`${x.toFixed(1)}% ${fundo().toFixed(2)}%`);
  for (let y = 0; y <= 100; y += 2 + r() * 1.6) p.push(`${(100 - fundo() * 0.9).toFixed(2)}% ${y.toFixed(1)}%`);
  for (let x = 100; x >= 0; x -= 2.5 + r() * 2) p.push(`${x.toFixed(1)}% ${(100 - fundo()).toFixed(2)}%`);
  for (let y = 100; y >= 0; y -= 2 + r() * 1.6) p.push(`${(fundo() * 0.9).toFixed(2)}% ${y.toFixed(1)}%`);
  return `polygon(${p.join(', ')})`;
};
// Os vincos da cola e a textura do papel (os mesmos do site).
const VINCOS = `linear-gradient(96deg, transparent 0 18%, rgba(255,255,255,.3) 19%, transparent 21.5% 57%, rgba(0,0,0,.16) 58%, transparent 60%),
  linear-gradient(4deg, transparent 0 34%, rgba(255,255,255,.22) 35%, transparent 37% 71%, rgba(0,0,0,.12) 72%, transparent 73.5%),
  linear-gradient(130deg, rgba(255,255,255,.16), transparent 42%, rgba(0,0,0,.1)), ${GRAO}`;

// Foto colada como lambe-lambe. revela: 0..1, a folha desce do topo com a faixa brilhante do pincel de cola.
export const Lambe = ({ foto, w, h, semente = 'a', revela = 1, posicao = '50% 14%', style }) => {
  const corte = (1 - revela) * 100;
  return (
    <div style={{ position: 'absolute', width: w, height: h, filter: 'drop-shadow(5px 8px 0 rgba(22,21,20,.22))', ...style }}>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 ${corte}% 0)` }}>
        <div style={{ position: 'absolute', inset: 0, clipPath: rasgo(semente), background: '#f5f0e4', padding: Math.round(w * 0.018) }}>
          <Img src={staticFile(`fotos/${foto}.jpg`)} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: posicao }} />
          <div style={{ position: 'absolute', inset: 0, opacity: 0.55, background: VINCOS, backgroundSize: 'auto, auto, auto, 180px' }} />
        </div>
      </div>
      {revela > 0 && revela < 1 && (
        <div style={{ position: 'absolute', left: -w * 0.04, right: -w * 0.04, top: h * revela - h * 0.05, height: h * 0.07,
          background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.55) 70%, rgba(255,255,255,.15))', transform: 'rotate(-1.5deg)' }} />
      )}
    </div>
  );
};

// Disco amarelo em retícula (o sol do smiley), raio em pixels.
export const DiscoAmarelo = ({ tam, raio, passo = 16, style }) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const cv = ref.current;
    cv.width = tam; cv.height = tam;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, tam, tam);
    g.fillStyle = COR.amarelo;
    g.beginPath();
    const a = (30 * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), c = tam / 2;
    for (let u = -c * 1.5; u <= c * 1.5; u += passo) {
      for (let v = -c * 1.5; v <= c * 1.5; v += passo) {
        const x = c + u * co - v * si, y = c + u * si + v * co;
        const d = Math.hypot(x - c, y - c) / raio;
        const dens = d < 0.82 ? 1 : d < 1.25 ? Math.pow(1 - (d - 0.82) / 0.43, 1.4) : 0;
        const r = passo * 0.62 * Math.sqrt(dens);
        if (r < 0.4) continue;
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    g.fill();
  });
  return <canvas ref={ref} style={{ position: 'absolute', width: tam, height: tam, mixBlendMode: 'multiply', ...style }} />;
};

// O smiley do logo em vetor.
export const Smiley = ({ tam, style }) => (
  <svg viewBox="0 0 100 100" width={tam} height={tam} style={{ position: 'absolute', overflow: 'visible', ...style }}>
    <circle cx="50" cy="50" r="47.5" fill={COR.amarelo} stroke={COR.preto} strokeWidth="2" />
    <ellipse cx="33" cy="36" rx="7.2" ry="13.5" transform="rotate(10 33 36)" fill={COR.preto} />
    <ellipse cx="56" cy="29.5" rx="7.2" ry="13.5" transform="rotate(10 56 29.5)" fill={COR.preto} />
    <path d="M13.5 52.5C20 84 60 96 81 31" fill="none" stroke={COR.preto} strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

// Logo do Macedo numa tinta só (a máscara é o PNG preto). Proporção 2621 × 558.
export const LOGO_PROP = 558 / 2621;
export const LogoTinta = ({ largura, cor, style }) => (
  <div style={{
    position: 'absolute', width: largura, height: largura * LOGO_PROP, background: cor,
    WebkitMaskImage: `url(${staticFile('logo-preto.png')})`, WebkitMaskSize: '100% 100%', maskImage: `url(${staticFile('logo-preto.png')})`, maskSize: '100% 100%',
    mixBlendMode: 'multiply', ...style,
  }} />
);
export const LogoPreto = ({ largura, style }) => (
  <Img src={staticFile('logo-preto.png')} style={{ position: 'absolute', width: largura, height: largura * LOGO_PROP, ...style }} />
);

// Marca de registro de gráfica (a cruz no círculo).
export const Registro = ({ x, y, tam = 34, cor = COR.preto, alfa = 1 }) => (
  <svg width={tam} height={tam} viewBox="0 0 34 34" style={{ position: 'absolute', left: x - tam / 2, top: y - tam / 2, opacity: alfa }}>
    <circle cx="17" cy="17" r="9" fill="none" stroke={cor} strokeWidth="1.5" />
    <path d="M17 0v34M0 17h34" stroke={cor} strokeWidth="1.5" />
  </svg>
);

// Tira de controle de cor (o que a gráfica imprime na sobra do papel).
export const BarraCores = ({ x, y, lado = 26, vertical = false }) => {
  const tintas = [COR.amarelo, COR.rosa, COR.azul, COR.preto, '#7a3fa0', '#2a7a4f'];
  const pct = ['100', '100', '100', '100', 'R+A', 'A+Am'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: vertical ? 'column' : 'row', gap: 0, border: `1.5px solid ${COR.preto}` }}>
      {tintas.map((c, i) => (
        <div key={i} style={{ width: lado, height: lado, background: c, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 2, bottom: 1, font: `600 ${lado * 0.26}px 'Martian Mono'`, color: i === 3 || i > 3 ? COR.papel : COR.preto }}>{pct[i]}</span>
        </div>
      ))}
    </div>
  );
};

// Linha de texto de gráfica (a "slug line" na margem).
export const Slug = ({ x, y, texto, vertical = false, tam = 13, cor = COR.preto, style }) => (
  <div style={{
    position: 'absolute', left: x, top: y, font: `600 ${tam}px 'Martian Mono'`, letterSpacing: '.14em', textTransform: 'uppercase', color: cor,
    whiteSpace: 'nowrap', transformOrigin: '0 0', transform: vertical ? 'rotate(90deg)' : 'none', ...style,
  }}>{texto}</div>
);
