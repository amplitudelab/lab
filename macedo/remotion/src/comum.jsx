import { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from 'remotion';
import G from './grades.json';
import { COR } from './ritmo';

// Fontes do site (as mesmas da pasta ../fonts).
const espera = delayRender('fontes');
Promise.all([
  new FontFace('Anybody', `url(${staticFile('anybody.woff2')})`, { weight: '100 900', stretch: '50% 150%' }).load(),
  new FontFace('Anybody', `url(${staticFile('anybody-italic.woff2')})`, { weight: '100 900', stretch: '50% 150%', style: 'italic' }).load(),
  new FontFace('Dela Gothic One', `url(${staticFile('dela-gothic-one.woff2')})`).load(),
  new FontFace('Martian Mono', `url(${staticFile('martian-mono.woff2')})`, { weight: '100 800', stretch: '75% 112.5%' }).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(espera); }).catch(() => continueRender(espera));

// Grades de luminância das fotos (120 × 180, 0 a 255), decodificadas uma vez.
const GRADES = {};
for (const [id, b64] of Object.entries(G.grades)) {
  const bin = atob(b64);
  const a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  GRADES[id] = a;
}
export const COLS = G.cols, ROWS = G.rows;

// Grão do papel (o mesmo do site).
const GRAO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .22 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23g)'/%3E%3C/svg%3E")`;
export const Papel = ({ cor = COR.papel }) => <AbsoluteFill style={{ background: `${GRAO}, ${cor}` }} />;

// Tintas da retícula: azul a 45° nas sombras, rosa fluorescente a 15° nos meios-tons.
export const TINTAS = {
  azul: { ang: 45, cor: COR.azul, dens: (l) => Math.pow(Math.min(1, Math.max(0, (0.95 - l) / 0.95)), 1.5) * 0.8 },
  rosa: { ang: 15, cor: COR.rosa, dens: (l) => Math.min(1, Math.max(0, 1 - Math.abs(l - 0.5) / 0.5)) * 0.78 + (l < 0.2 ? 0.14 : 0.04) },
};

// Retrato impresso em retícula, desenhado num canvas a cada quadro.
// fotos: [idA, idB], mistura: 0..1 entre elas; desvio: deslocamento de cada chapa (fora de registro);
// cresce: 0..1 (os pontos nascem na abertura); alinhaY: 0 = topo da foto.
export const Reticula = ({ w, h, fotos, mistura = 0, passo = 12, desvio = { azul: [0, 0], rosa: [0, 0] }, cresce = 1, chapas = ['azul', 'rosa'], alinhaY = 0.15, zoom = 1, style }) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const cv = ref.current;
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, w, h);
    const A = GRADES[fotos[0]], B = GRADES[fotos[1] || fotos[0]];
    const k = Math.max(w / COLS, h / ROWS) * zoom;
    const ox = (w - COLS * k) / 2, oy = (h - ROWS * k) * alinhaY;
    const lum = (x, y) => {
      const gx = Math.floor((x - ox) / k), gy = Math.floor((y - oy) / k);
      if (gx < 0 || gy < 0 || gx >= COLS || gy >= ROWS) return 0.02;
      const i = gy * COLS + gx;
      return (A[i] * (1 - mistura) + B[i] * mistura) / 255;
    };
    const diag = Math.sqrt(w * w + h * h) / 2;
    g.globalCompositeOperation = 'multiply';
    for (const nome of chapas) {
      const t = TINTAS[nome];
      const [dx, dy] = desvio[nome] || [0, 0];
      const a = (t.ang * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
      g.fillStyle = t.cor;
      g.beginPath();
      for (let u = -diag; u <= diag; u += passo) {
        for (let v = -diag; v <= diag; v += passo) {
          const x = w / 2 + u * co - v * si, y = h / 2 + u * si + v * co;
          if (x < -passo || y < -passo || x > w + passo || y > h + passo) continue;
          const r = passo * 0.6 * Math.sqrt(t.dens(lum(x, y))) * cresce;
          if (r < 0.4) continue;
          g.moveTo(x + dx + r, y + dy);
          g.arc(x + dx, y + dy, r, 0, Math.PI * 2);
        }
      }
      g.fill();
    }
  });
  return <canvas ref={ref} style={{ position: 'absolute', width: w, height: h, mixBlendMode: 'multiply', ...style }} />;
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
