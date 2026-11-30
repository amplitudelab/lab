import React from 'react';
// Identidade da Moriá Pisos dentro do Remotion: cores, fontes e o monograma em réguas de chevron.
import { continueRender, delayRender, staticFile } from 'remotion';
import geo from './geo.json';

export const COR = {
  nogueira: '#2B1F17',
  breu: '#1A1410',
  carvalho: '#B8875A',
  mel: '#C99A69',
  latao: '#C9A86A',
  linho: '#F3EEE6',
  areia: '#E4D8C6',
  cinza: '#8C7B6A',
};
export const SERIFA = "'Cormorant Garamond', Georgia, serif";
export const SANS = "'Manrope', system-ui, sans-serif";

// Fontes locais (as mesmas do site), carregadas antes do primeiro quadro.
const FONTES = [
  ['Cormorant Garamond', 'cormorant-garamond-latin-500-normal.woff2', '500', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-600-normal.woff2', '600', 'normal'],
  ['Cormorant Garamond', 'cormorant-garamond-latin-500-italic.woff2', '500', 'italic'],
  ['Manrope', 'manrope-latin-400-normal.woff2', '400', 'normal'],
  ['Manrope', 'manrope-latin-500-normal.woff2', '500', 'normal'],
  ['Manrope', 'manrope-latin-600-normal.woff2', '600', 'normal'],
];
if (typeof document !== 'undefined' && !window.__moriaFontes) {
  window.__moriaFontes = true;
  const h = delayRender('fontes');
  Promise.all(
    FONTES.map(([fam, arq, weight, style]) =>
      new FontFace(fam, `url(${staticFile('fonts/' + arq)})`, { weight, style }).load().then((f) => document.fonts.add(f)),
    ),
  ).then(() => continueRender(h), () => continueRender(h));
}

// ---- monograma ----
// geo.json sai de marca/gerar-logo.js: quatro polígonos (as réguas) no sistema do desenho.
export const MW = geo.MW;
export const MH = geo.MH;
const P = geo.planks.map((pl) => pl.map(([x, y]) => [x - geo.mx0, y - geo.my0]));
const centro = (pl) => [(pl[0][0] + pl[1][0] + pl[2][0] + pl[3][0]) / 4, (pl[0][1] + pl[1][1] + pl[2][1] + pl[3][1]) / 4];
const dir = (pl) => {
  const a = [(pl[0][0] + pl[3][0]) / 2, (pl[0][1] + pl[3][1]) / 2];
  const b = [(pl[1][0] + pl[2][0]) / 2, (pl[1][1] + pl[2][1]) / 2];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
export const TONS = ['#B8875A', '#8A5F3C', '#C99A69', '#9C6D45'];
export const TONS_ESCURO = ['#D4AA74', '#A97C4E', '#E0BA86', '#B98C5C'];

// progresso: lista de 4 números de 0 a 1 (cada régua entra deslizando no próprio eixo).
export const Monograma = ({ largura, progresso = [1, 1, 1, 1], tons = TONS_ESCURO, brilho = -1, id = 'm' }) => {
  const esc = largura / MW;
  return (
    <svg width={largura} height={MH * esc} viewBox={`0 0 ${MW} ${MH}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`${id}-brilho`} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset={Math.max(0, brilho - 0.12)} stopColor="#fff" stopOpacity="0" />
          <stop offset={Math.max(0, brilho)} stopColor="#fff" stopOpacity="0.55" />
          <stop offset={Math.min(1, brilho + 0.12)} stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-reguas`}>
          {P.map((pl, i) => (
            <path key={i} d={'M' + pl.map((p) => p.join(' ')).join('L') + 'Z'} />
          ))}
        </clipPath>
      </defs>
      {P.map((pl, i) => {
        const t = progresso[i];
        const d = dir(pl);
        const off = (1 - t) * 60 * (i % 2 ? -1 : 1);
        const c = centro(pl);
        return (
          <g key={i} opacity={Math.min(1, t * 1.6)} transform={`translate(${d[0] * off} ${d[1] * off})`}>
            <path d={'M' + pl.map((p) => p.join(' ')).join('L') + 'Z'} fill={tons[i % tons.length]} />
            <path
              d={`M${c[0] - d[0] * 18 + (i % 2 ? 1 : -1) * 2.6} ${c[1] - d[1] * 18}L${c[0] + d[0] * 18 + (i % 2 ? 1 : -1) * 2.6} ${c[1] + d[1] * 18}`}
              stroke="#000"
              strokeOpacity=".12"
              strokeWidth=".7"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {brilho > -0.2 && brilho < 1.2 ? <rect x="0" y="0" width={MW} height={MH} fill={`url(#${id}-brilho)`} clipPath={`url(#${id}-reguas)`} /> : null}
    </svg>
  );
};

// Padrão de espinha de peixe bem discreto, para fundos.
export const Espinha = ({ cor = '#fff', opacidade = 0.05, tam = 46, desloc = 0 }) => (
  <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <pattern id="espinha" width={tam} height={tam} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${desloc}) rotate(45)`}>
        <rect x="0" y="0" width={tam} height={tam / 2} fill="none" stroke={cor} strokeWidth="1" />
        <rect x="0" y={tam / 2} width={tam / 2} height={tam / 2} fill="none" stroke={cor} strokeWidth="1" />
        <rect x={tam / 2} y={tam / 2} width={tam / 2} height={tam / 2} fill="none" stroke={cor} strokeWidth="1" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#espinha)" opacity={opacidade} />
  </svg>
);

export const Nome = ({ tam, cor = COR.linho, espaco = 0.06, estilo = {} }) => (
  <div style={{ fontFamily: SERIFA, fontWeight: 600, fontSize: tam, letterSpacing: `${espaco}em`, color: cor, lineHeight: 1, ...estilo }}>MORIÁ</div>
);
export const Rotulo = ({ tam, cor = COR.latao, espaco = 0.5, children, estilo = {} }) => (
  <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: tam, letterSpacing: `${espaco}em`, color: cor, textTransform: 'uppercase', ...estilo }}>{children}</div>
);
