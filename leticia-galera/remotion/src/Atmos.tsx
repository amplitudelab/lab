import React from 'react';
import {AbsoluteFill, useCurrentFrame, random} from 'remotion';
import {C} from './brand';

// Fundo: escuridão quente + halo respirando + grão analógico + poeira de luz
export const Atmos: React.FC<{glowX?: string; glowY?: string; intensity?: number; children?: React.ReactNode}> = ({glowX = '50%', glowY = '40%', intensity = 1, children}) => {
  const f = useCurrentFrame();
  const breathe = 0.85 + 0.15 * Math.sin(f / 30 * Math.PI * 2 / 5); // ~5s respiração
  return (
    <AbsoluteFill style={{background: C.noite}}>
      <AbsoluteFill style={{background: `radial-gradient(60% 45% at ${glowX} ${glowY}, ${C.brasa}${Math.round(110 * intensity * breathe).toString(16).padStart(2, '0')} 0%, ${C.vinho}88 45%, transparent 80%)`}} />
      {children}
      <Dust />
      <Grain />
      <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
    </AbsoluteFill>
  );
};

export const Dust: React.FC<{n?: number}> = ({n = 28}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {new Array(n).fill(0).map((_, i) => {
        const x = random('x' + i) * 100;
        const speed = 0.02 + random('s' + i) * 0.05;
        const y = (random('y' + i) * 110 - f * speed + 220) % 110 - 5;
        const s = 2 + random('r' + i) * 4;
        const o = 0.15 + 0.35 * Math.abs(Math.sin(f / 40 + i));
        return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: s, height: s, borderRadius: s, background: C.mel, opacity: o, filter: 'blur(1px)'}} />;
      })}
    </AbsoluteFill>
  );
};

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.22, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id="g">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 6} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};
