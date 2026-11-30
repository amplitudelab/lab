import React from 'react';
// Abertura do logo: as quatro réguas entram uma a uma, um brilho de verniz corre pelo M e o nome
// assenta com o espaçamento fechando. Serve de vinheta para Reels, Stories e para a entrada do site.
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COR, Espinha, Monograma, Nome, Rotulo, SANS } from './marca';

export const DURACAO_ABERTURA = 180;

export const Abertura = () => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const vertical = height > width;
  const base = Math.min(width, height);

  const prog = [0, 1, 2, 3].map((i) => spring({ frame: f - 8 - i * 9, fps, config: { damping: 18, mass: 0.9 } }));
  const brilho = interpolate(f, [62, 104], [-0.2, 1.2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const nome = interpolate(f, [68, 112], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const linha = interpolate(f, [96, 130], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const sub = interpolate(f, [108, 138], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const zoom = interpolate(f, [0, DURACAO_ABERTURA], [1.04, 1], { easing: Easing.out(Easing.quad) });
  const luz = interpolate(f, [0, 60], [0, 1], { extrapolateRight: 'clamp' });

  const mono = vertical ? base * 0.42 : base * 0.3;
  const tamNome = vertical ? base * 0.17 : base * 0.13;

  return (
    <AbsoluteFill style={{ background: COR.breu, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% ${vertical ? 42 : 46}%, rgba(201,154,105,${0.22 * luz}) 0%, rgba(43,31,23,${0.9 * luz}) 38%, ${COR.breu} 75%)`,
        }}
      />
      <Espinha cor={COR.latao} opacidade={0.05 * luz} tam={base * 0.05} desloc={f * 0.15} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `scale(${zoom})` }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: base * (vertical ? 0.06 : 0.045) }}>
          <Monograma largura={mono} progresso={prog} brilho={brilho} id="abertura" />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Nome
              tam={tamNome}
              espaco={interpolate(nome, [0, 1], [0.4, 0.07])}
              estilo={{ opacity: nome, transform: `translateY(${(1 - nome) * base * 0.02}px)`, marginRight: `-${interpolate(nome, [0, 1], [0.4, 0.07])}em` }}
            />
            <div style={{ height: 1, width: base * 0.34 * linha, background: COR.latao, opacity: 0.8, margin: `${base * 0.028}px 0 ${base * 0.024}px` }} />
            <Rotulo tam={base * (vertical ? 0.034 : 0.028)} espaco={0.62} estilo={{ opacity: sub, marginRight: '-0.62em' }}>
              Pisos
            </Rotulo>
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 400,
                fontSize: base * (vertical ? 0.022 : 0.018),
                letterSpacing: '0.42em',
                marginRight: '-0.42em',
                color: '#B3A592',
                marginTop: base * 0.018,
                opacity: interpolate(f, [124, 150], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
              }}
            >
              DESDE 2012
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
