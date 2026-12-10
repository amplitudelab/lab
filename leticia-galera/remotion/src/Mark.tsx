import React from 'react';
import {interpolate, Easing} from 'remotion';
import {C} from './brand';

// Símbolo "Portal Âmbar": o arco do oratório (o santuário da sala),
// o sol/lâmpada que acolhe e três ondas = drena · relaxa · alivia
// (também ondas sonoras: a música que a Letícia ama, e o fluxo linfático).
export const wave = (y: number, amp: number, phase: number, x0 = 58, x1 = 142) => {
  let d = '';
  for (let x = x0; x <= x1; x += 2) {
    const t = (x - x0) / (x1 - x0);
    const env = Math.sin(Math.PI * t); // pontas tranquilas
    const yy = y + Math.sin(t * Math.PI * 2 + phase) * amp * env;
    d += `${x === x0 ? 'M' : 'L'}${x.toFixed(1)} ${yy.toFixed(2)} `;
  }
  return d;
};

type Props = {
  size?: number;
  progress?: number; // 0..1 desenho
  breath?: number; // fase da ondulação
  color?: string;
  sun?: string;
  glow?: boolean;
  stroke?: number;
};

export const Mark: React.FC<Props> = ({size = 300, progress = 1, breath = 0, color = C.mel, sun = C.ambar, glow = true, stroke = 3}) => {
  const p = (a: number, b: number) => interpolate(progress, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.45, 0, 0.2, 1)});
  const arch = p(0, 0.45);
  const sunP = p(0.3, 0.65);
  const w = [p(0.5, 0.78), p(0.6, 0.88), p(0.7, 1)];
  const ARCH_LEN = 520;
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 200 240" style={{overflow: 'visible'}}>
      <defs>
        <radialGradient id="sunG" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={C.mel} />
          <stop offset="55%" stopColor={sun} />
          <stop offset="100%" stopColor={C.brasa} />
        </radialGradient>
        <filter id="soft" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      {glow && <circle cx={100} cy={108} r={40 * sunP} fill={sun} opacity={0.55 * sunP} filter="url(#soft)" />}
      <path
        d="M44 226 L44 104 A56 56 0 0 1 156 104 L156 226"
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={ARCH_LEN}
        strokeDashoffset={ARCH_LEN * (1 - arch)}
      />
      <line x1={30} x2={170} y1={226} y2={226} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={140} strokeDashoffset={140 * (1 - arch)} />
      <circle cx={100} cy={108} r={20 * sunP} fill="url(#sunG)" />
      {[156, 178, 200].map((y, i) => (
        <path
          key={y}
          d={wave(y, 6 - i, breath + i * 0.9)}
          fill="none"
          stroke={color}
          strokeWidth={stroke * 0.85}
          strokeLinecap="round"
          strokeDasharray={120}
          strokeDashoffset={120 * (1 - w[i])}
          opacity={w[i]}
        />
      ))}
    </svg>
  );
};
