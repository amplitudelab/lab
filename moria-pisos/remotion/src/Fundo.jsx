import React from 'react';
// Janela da primeira tela do site (4:5, em loop). As obras se revezam com a mesma cortina em chevron
// do Reels e uma aproximação lenta. O último quadro emenda no primeiro.
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { COR } from './marca';

const FOTOS = ['sala-painel.webp', 'apto-nobile.webp', 'recepcao.webp', 'sala-sanca.webp'];
const POR = 120;
const TRANS = 26;
export const LOOP_FUNDO = FOTOS.length * POR;

export const Fundo = () => {
  const f = useCurrentFrame();
  const camadas = [];
  FOTOS.forEach((src, i) => {
    // cada foto vive de (i*POR - TRANS) até ((i+1)*POR); a 0 também aparece no fim, para emendar
    for (const base of [i * POR, i * POR + LOOP_FUNDO]) {
      const ini = base - TRANS;
      const local = f - ini;
      const vida = POR + TRANS;
      if (local < 0 || local > vida) continue;
      const t = interpolate(local, [0, TRANS], [0, 1], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
      const y = interpolate(t, [0, 1], [125, -25]);
      const zoom = interpolate(local, [0, vida], [1.1, 1.0]);
      camadas.push(
        <AbsoluteFill key={src + base} style={{ zIndex: base, clipPath: t >= 1 ? 'none' : `polygon(0% ${y + 25}%, 50% ${y}%, 100% ${y + 25}%, 100% 100%, 0% 100%)` }}>
          <Img src={staticFile('fotos/' + src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }} />
        </AbsoluteFill>,
      );
    }
  });
  return (
    <AbsoluteFill style={{ background: COR.breu }}>
      {camadas}
      <AbsoluteFill style={{ zIndex: 99999, background: 'linear-gradient(180deg, rgba(26,20,16,0) 55%, rgba(26,20,16,.35) 100%)' }} />
    </AbsoluteFill>
  );
};
