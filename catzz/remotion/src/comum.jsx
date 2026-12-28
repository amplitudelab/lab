import { AbsoluteFill, continueRender, delayRender, random, staticFile } from 'remotion';
import { COR } from './ritmo';

// Letra dos títulos do site (a mesma de ../fonts): Grenze Gotisch.
const espera = delayRender('fontes');
new FontFace('Grenze Gotisch', `url(${staticFile('GrenzeGotisch.woff2')})`, { weight: '100 900' }).load()
  .then((f) => { document.fonts.add(f); continueRender(espera); }).catch(() => continueRender(espera));

// Lona do circo vista de baixo: gomos que giram.
export const Lona = ({ giro = 0, cx, cy, a = COR.breu, b = COR.roxo }) => (
  <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${giro}deg at ${cx}px ${cy}px, ${a} 0deg 7.5deg, ${b} 7.5deg 15deg)` }} />
);

// Barra da lona: gomos listrados pendurados no alto.
export const Barra = ({ W, r, y = 0, a = COR.neon, b = COR.osso }) => {
  const n = Math.ceil(W / (r * 2)) + 1, x0 = (W - n * r * 2) / 2;
  return (
    <svg width={W} height={r * 1.8} style={{ position: 'absolute', left: 0, top: y }}>
      {Array.from({ length: n }, (_, i) => <path key={i} fill={i % 2 ? b : a} d={`M${x0 + i * r * 2} 0h${r * 2 + 0.6}v${r * 0.75}a${r} ${r} 0 0 1 ${-r * 2} 0z`} />)}
    </svg>
  );
};

// Aro de lâmpadas: acende uma volta e depois alterna de duas em duas.
export const Aro = ({ f, cx, cy, raio, acesas = 1, disco = 0 }) => {
  const n = 44;
  return (
    <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {disco > 0 ? <circle cx={cx} cy={cy} r={raio * 0.915 * disco} fill={COR.acido} /> : null}
      <circle cx={cx} cy={cy} r={raio} fill="none" stroke={COR.breu} strokeWidth={raio * 0.107} />
      {Array.from({ length: n }, (_, i) => {
        if (i >= Math.round(n * acesas)) return null;
        const ang = (i / n) * Math.PI * 2 - Math.PI / 2;
        const liga = acesas < 1 || (i + Math.floor(f / 5)) % 2 === 0;
        return <circle key={i} cx={cx + Math.cos(ang) * raio} cy={cy + Math.sin(ang) * raio} r={raio * 0.029} fill={COR.ouro} opacity={liga ? 1 : 0.22} />;
      })}
    </svg>
  );
};

// Confete que explode do centro e cai.
export const Confete = ({ f, desde, W, H, n = 60, semente = 'c' }) => {
  const cores = [COR.acido, COR.neon, COR.ouro, COR.osso];
  const t = (f - desde) / 30;
  if (t < 0) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const r = (k) => random(`${semente}-${i}-${k}`);
        const ang = r('a') * Math.PI * 2, vel = (0.4 + r('v') * 0.9) * Math.max(W, H);
        const x = W / 2 + Math.cos(ang) * vel * Math.min(t, 1.2) * 0.8;
        const y = H * 0.4 + Math.sin(ang) * vel * Math.min(t, 1.2) * 0.6 + 450 * t * t;
        const fita = i % 3 === 0;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: fita ? 9 : 18, height: fita ? 46 : 26, background: cores[i % 4], rotate: `${t * (r('g') - 0.5) * 1440}deg` }} />;
      })}
    </AbsoluteFill>
  );
};
