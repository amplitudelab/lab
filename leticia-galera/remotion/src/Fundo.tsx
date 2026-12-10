import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from './brand';
import {Grain} from './Atmos';

// Janela da primeira tela do site: a sala respirando, em loop perfeito (16 s).
export const Fundo: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames: D, width, height} = useVideoConfig();
  const ph = (f / D) * Math.PI * 2;
  const vertical = height > width;
  const z = 1.1 + 0.05 * Math.sin(ph);
  const glow = 0.5 + 0.5 * Math.sin(ph * 2); // duas respirações por volta (8 s cada)
  return (
    <AbsoluteFill style={{background: C.noite}}>
      <Img src={staticFile('sala.webp')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: vertical ? '42% 40%' : '50% 32%', transform: `scale(${z}) translateY(${Math.sin(ph) * 8}px)`, filter: `brightness(${0.85 + 0.15 * glow}) saturate(1.1)`}} />
      <AbsoluteFill style={{background: `radial-gradient(40% 35% at 45% 38%, ${C.ambar}${Math.round(40 + 50 * glow).toString(16)} 0%, transparent 70%)`, mixBlendMode: 'screen'}} />
      <AbsoluteFill>
        {new Array(36).fill(0).map((_, i) => {
          const x = random('x' + i) * 100;
          const laps = 1 + Math.floor(random('l' + i) * 2);
          const y = ((random('y' + i) * 110 - (f / D) * 110 * laps) % 110 + 110) % 110 - 5;
          const s = 2 + random('r' + i) * 4;
          const o = 0.2 + 0.4 * Math.abs(Math.sin(ph * laps + i));
          return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: s, height: s, borderRadius: s, background: C.mel, opacity: o, filter: 'blur(1px)'}} />;
        })}
      </AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
};
