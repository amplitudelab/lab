import React from 'react';
// Capas dos destaques do Instagram (1080 x 1920). O Instagram mostra só o círculo central,
// então o ícone fica no meio e o resto da tela é o mesmo fundo de nogueira com espinha de peixe.
import { AbsoluteFill } from 'remotion';
import { COR, Espinha } from './marca';

// Ícones de traço, num quadro de 64 x 64.
export const ICONES = {
  orcamento: (
    <>
      <rect x="15" y="10" width="34" height="46" rx="3" />
      <path d="M26 10v-3h12v3" />
      <path d="M22 24h20M22 32h20M22 40h12" />
      <path d="M38 47l4 4 8-9" />
    </>
  ),
  obras: (
    <>
      <path d="M9 30L32 11l23 19" />
      <path d="M15 26v28h34V26" />
      <path d="M15 54l8-8 8 8 8-8 8 8 2-2" />
      <path d="M15 46l8-8 8 8 8-8 8 8" opacity=".55" />
    </>
  ),
  vinilico: (
    <>
      <rect x="8" y="14" width="34" height="9" rx="1.5" />
      <rect x="22" y="27.5" width="34" height="9" rx="1.5" />
      <rect x="8" y="41" width="34" height="9" rx="1.5" />
      <path d="M46 18.5h10M8 32h10M46 45.5h10" opacity=".55" />
    </>
  ),
  laminado: (
    <>
      <path d="M8 38l24-12 24 12-24 12z" />
      <path d="M8 38v5l24 12 24-12v-5" />
      <path d="M8 30l24-12 24 12" opacity=".55" />
      <path d="M20 32l24 12" opacity=".55" />
    </>
  ),
  escadas: (
    <>
      <path d="M8 54h12V44h12V34h12V24h12V14" />
      <path d="M8 54h48" opacity=".55" />
      <path d="M20 44h2M32 34h2M44 24h2" />
    </>
  ),
  comercial: (
    <>
      <rect x="16" y="9" width="32" height="46" rx="1.5" />
      <path d="M24 18h4M36 18h4M24 27h4M36 27h4M24 36h4M36 36h4" />
      <path d="M28 55v-9h8v9" />
      <path d="M8 55h48" opacity=".55" />
    </>
  ),
  reformas: (
    <>
      <rect x="10" y="10" width="34" height="12" rx="3" />
      <path d="M44 16h8v12H30v8" />
      <rect x="26" y="36" width="8" height="18" rx="2" />
    </>
  ),
  antesdepois: (
    <>
      <rect x="9" y="11" width="46" height="42" rx="3" />
      <path d="M32 11v42" />
      <path d="M15 45l6-6 5 5M38 45l4-4 4 4 4-4" />
      <path d="M27 22h10M33 18l4 4-4 4" />
    </>
  ),
  clientes: (
    <path d="M32 9l6.8 14.2 15.6 2-11.4 10.8 2.9 15.4L32 44l-13.9 7.4 2.9-15.4L9.6 25.2l15.6-2z" />
  ),
  loja: (
    <>
      <path d="M32 56s17-15.5 17-29a17 17 0 1 0-34 0c0 13.5 17 29 17 29z" />
      <circle cx="32" cy="27" r="6" />
    </>
  ),
};

export const DESTAQUES = [
  ['orcamento', 'Orçamento'],
  ['obras', 'Obras'],
  ['vinilico', 'Vinílico'],
  ['laminado', 'Laminado'],
  ['escadas', 'Escadas'],
  ['comercial', 'Comercial'],
  ['reformas', 'Reformas'],
  ['antesdepois', 'Antes e depois'],
  ['clientes', 'Clientes'],
  ['loja', 'Loja'],
];

export const Icone = ({ nome, tam, cor = COR.latao, traco = 2 }) => (
  <svg width={tam} height={tam} viewBox="0 0 64 64" fill="none" stroke={cor} strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round">
    {ICONES[nome]}
  </svg>
);

export const Destaque = ({ icone }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, #3A2A1F 0%, ${COR.nogueira} 34%, ${COR.breu} 80%)` }}>
    <Espinha cor={COR.latao} opacidade={0.06} tam={54} />
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          width: 640,
          height: 640,
          borderRadius: '50%',
          border: `3px solid ${COR.latao}`,
          boxShadow: `inset 0 0 0 14px ${COR.nogueira}, inset 0 0 0 15px rgba(201,168,106,.35)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `radial-gradient(circle at 50% 38%, rgba(201,168,106,.10), rgba(0,0,0,0) 70%)`,
        }}
      >
        <Icone nome={icone} tam={410} traco={2.5} />
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
