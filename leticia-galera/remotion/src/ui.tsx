import React from 'react';
import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {C, serif, serifItalic, sans} from './brand';

const ease = Easing.bezier(0.22, 1, 0.36, 1);

// Texto que "sobe da névoa": blur -> nítido, como olhos se acostumando à luz baixa
export const Rise: React.FC<{from: number; dur?: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; y?: number}> = ({from, dur = 30, out, children, style, y = 30}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [from, from + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const o = out !== undefined ? interpolate(f, [out, out + 20], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  return <div style={{opacity: t * o, transform: `translateY(${(1 - t) * y}px)`, filter: `blur(${(1 - t) * 12}px)`, ...style}}>{children}</div>;
};

export const Wordmark: React.FC<{scale?: number; color?: string; sub?: boolean; from?: number}> = ({scale = 1, color = C.linho, sub = true, from = 0}) => (
  <div style={{textAlign: 'center', color}}>
    <Rise from={from}>
      <div style={{fontFamily: serif, fontWeight: 300, fontSize: 96 * scale, letterSpacing: -1 * scale, lineHeight: 1}}>
        Letícia <span style={{fontFamily: serifItalic, fontStyle: "italic"}}>Galera</span>
      </div>
    </Rise>
    {sub && (
      <Rise from={from + 12}>
        <div style={{fontFamily: sans, fontWeight: 400, fontSize: 22 * scale, letterSpacing: 9 * scale, marginTop: 22 * scale, textTransform: 'uppercase', color: C.mel}}>
          Massoterapia Humanizada
        </div>
      </Rise>
    )}
  </div>
);

export const Eyebrow: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = C.mel, size = 24}) => (
  <div style={{fontFamily: sans, fontWeight: 600, fontSize: size, letterSpacing: size * 0.4, textTransform: 'uppercase', color}}>{children}</div>
);

export const Big: React.FC<{children: React.ReactNode; size?: number; italic?: boolean; color?: string}> = ({children, size = 150, italic, color = C.linho}) => (
  <div style={{fontFamily: serif, fontStyle: italic ? "italic" : "normal", fontWeight: 300, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.02, color}}>{children}</div>
);

// Ícones de linha para os 3 serviços
export const Icon: React.FC<{kind: 'drenagem' | 'relaxante' | 'terapeutica'; size?: number; color?: string}> = ({kind, size = 80, color = C.mel}) => {
  const s = {fill: 'none', stroke: color, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {kind === 'drenagem' && (<>
        <path {...s} d="M32 8 C24 22 18 29 18 38 a14 14 0 0 0 28 0 C46 29 40 22 32 8Z" />
        <path {...s} d="M24 40 q4 4 8 0 t8 0" />
      </>)}
      {kind === 'relaxante' && (<>
        <path {...s} d="M32 50 C22 44 18 34 20 24 C27 28 31 36 32 50 Z" />
        <path {...s} d="M32 50 C42 44 46 34 44 24 C37 28 33 36 32 50 Z" />
        <path {...s} d="M32 50 C28 38 28 24 32 14 C36 24 36 38 32 50 Z" />
      </>)}
      {kind === 'terapeutica' && (<>
        <path {...s} d="M22 54 V34 c0-3 4-3 4 0 V24 c0-3 4-3 4 0 v-4 c0-3 4-3 4 0 v4 c0-3 4-3 4 0 v14 c3-3 7-1 5 3 l-7 13" />
        <circle {...s} cx="32" cy="9" r="3" />
      </>)}
    </svg>
  );
};

export const SERVICOS = [
  {k: 'drenagem' as const, t: 'Drenagem Linfática', d: 'Desincha, modela e ajuda o intestino'},
  {k: 'relaxante' as const, t: 'Massagem Relaxante', d: 'Solta a mente e o corpo'},
  {k: 'terapeutica' as const, t: 'Massagem Terapêutica', d: 'Alivia dores e tensões'},
];
