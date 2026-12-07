import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Brilho, Raios } from './comum';
import { COR, LOGO_PROP, SIMBOLO_PROP } from './ritmo';

// Imagem de 1200 × 630 para quando o link é compartilhado.
export const Compartilhar = () => (
  <AbsoluteFill style={{ background: COR.papel, overflow: 'hidden' }}>
    <Brilho x="28%" y="44%" tam={900} cor={COR.gelo2} alfa={0.9} />
    <Raios giro={8} alfa={0.35} cx="28%" cy="40%" raio="55%" n={36} />
    <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 560, overflow: 'hidden' }}>
      <Img src={staticFile('fotos/01-largo.webp')} style={{ position: 'absolute', height: '118%', top: '-2%', left: -150, mixBlendMode: 'multiply' }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${COR.papel} 0, rgba(243,246,250,0) 30%)` }} />
    </div>
    <Img src={staticFile('simbolo-3d.webp')} style={{ position: 'absolute', left: 230, top: 92, width: 200, height: 200 * SIMBOLO_PROP, filter: 'drop-shadow(0 0 24px rgba(143,220,255,.9))' }} />
    <Img src={staticFile('logo-preto.webp')} style={{ position: 'absolute', left: 70, top: 330, width: 520, height: 520 * LOGO_PROP }} />
    <p style={{ position: 'absolute', left: 70, top: 410, width: 560, margin: 0, fontFamily: 'Fraunces', fontStyle: 'italic', fontWeight: 300, fontSize: 40, lineHeight: 1.1, color: COR.tinta, textAlign: 'center' }}>
      Progressive Trance
    </p>
    <p style={{ position: 'absolute', left: 70, top: 470, width: 520, margin: 0, fontFamily: 'IBM Plex Mono', fontSize: 15, letterSpacing: '.3em', textTransform: 'uppercase', color: COR.azul, textAlign: 'center' }}>
      DJ e produtora · Brasil
    </p>
  </AbsoluteFill>
);
