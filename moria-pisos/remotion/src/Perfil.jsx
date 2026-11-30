import React from 'react';
// Foto de perfil do Instagram (1080 x 1080): o M sobre nogueira, sem texto (o nome já aparece no perfil).
import { AbsoluteFill } from 'remotion';
import { COR, Espinha, Monograma } from './marca';

export const Perfil = () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, #3A2A1F 0%, ${COR.nogueira} 45%, ${COR.breu} 85%)`, alignItems: 'center', justifyContent: 'center' }}>
    <Espinha cor={COR.latao} opacidade={0.05} tam={44} />
    <div style={{ position: 'absolute', inset: 70, borderRadius: '50%', border: `2px solid rgba(201,168,106,.45)` }} />
    <div style={{ transform: 'translateY(-10px)' }}>
      <Monograma largura={520} id="perfil" />
    </div>
  </AbsoluteFill>
);
