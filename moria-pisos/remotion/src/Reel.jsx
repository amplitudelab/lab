import React from 'react';
// Reels "Obra entregue" (1080 x 1920, 15 s). As fotos entram por uma cortina em forma de chevron,
// com aproximação lenta; embaixo, a ficha da obra; no fim, o cartão de orçamento.
// Para outra obra, troque FOTOS e FICHA (as fotos vão em public/fotos/).
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { COR, Espinha, Monograma, Nome, Rotulo, SANS, SERIFA } from './marca';

export const FOTOS_OBRA = ['apto-nobile.webp', 'apto-nobile-quarto.webp', 'apto-nobile-quarto2.webp', 'apto-nobile-sala.webp'];
export const FICHA_OBRA = {
  titulo: 'Obra entregue',
  linha1: 'Piso vinílico Ruffino 2 mm',
  linha2: 'Coleção Nobre · instalação completa',
};
const INTRO = 36;
const POR = 78;
const FIM = 90;
export const duracaoReel = (n) => INTRO + n * POR + FIM;

const Foto = ({ src, local, total }) => {
  const zoom = interpolate(local, [0, total], [1.12, 1.0]);
  const x = interpolate(local, [0, total], [-1.5, 1.5]);
  return (
    <Img
      src={staticFile('fotos/' + src)}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom}) translateX(${x}%)` }}
    />
  );
};

export const Reel = ({ fotos = FOTOS_OBRA, ficha = FICHA_OBRA }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const fimIni = INTRO + fotos.length * POR;

  // abertura curta: o M se monta sobre a primeira foto escurecida
  const prog = [0, 1, 2, 3].map((i) => spring({ frame: f - 2 - i * 5, fps, config: { damping: 20 } }));
  const introSai = interpolate(f, [INTRO - 10, INTRO + 6], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const ficha1 = spring({ frame: f - INTRO - 10, fps, config: { damping: 22 } });
  const fimEntra = interpolate(f, [fimIni - 14, fimIni + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const progFim = [0, 1, 2, 3].map((i) => spring({ frame: f - fimIni - 2 - i * 5, fps, config: { damping: 20 } }));

  return (
    <AbsoluteFill style={{ background: COR.breu }}>
      {fotos.map((src, i) => {
        const ini = INTRO + i * POR - (i === 0 ? INTRO : 14);
        const local = f - ini;
        if (local < 0 || f > fimIni + 12) return null;
        // cortina em chevron: o V sobe de baixo para cima
        const t = i === 0 ? 1 : interpolate(local, [0, 22], [0, 1], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
        const y = interpolate(t, [0, 1], [125, -25]);
        const clip = `polygon(0% ${y + 25}%, 50% ${y}%, 100% ${y + 25}%, 100% 100%, 0% 100%)`;
        return (
          <AbsoluteFill key={src} style={{ clipPath: t >= 1 ? 'none' : clip }}>
            <Foto src={src} local={local} total={POR + 40} />
          </AbsoluteFill>
        );
      })}
      {/* sombra para a ficha */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(26,20,16,.55) 0%, rgba(26,20,16,0) 18%, rgba(26,20,16,0) 58%, rgba(26,20,16,.88) 100%)' }} />
      {/* selo no topo */}
      <div style={{ position: 'absolute', top: 96, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: 1 - introSai }}>
        <Monograma largura={64} id="topo" />
        <div style={{ fontFamily: SERIFA, fontWeight: 600, fontSize: 46, letterSpacing: '0.08em', color: COR.linho }}>MORIÁ</div>
      </div>
      {/* ficha da obra */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          right: 84,
          bottom: 210,
          opacity: ficha1 * (1 - fimEntra),
          transform: `translateY(${(1 - ficha1) * 40}px)`,
        }}
      >
        <Rotulo tam={30} espaco={0.42}>{ficha.titulo}</Rotulo>
        <div style={{ height: 2, width: 120, background: COR.latao, margin: '26px 0 30px' }} />
        <div style={{ fontFamily: SERIFA, fontWeight: 500, fontSize: 84, lineHeight: 1.02, color: COR.linho }}>{ficha.linha1}</div>
        <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 36, color: COR.areia, marginTop: 22 }}>{ficha.linha2}</div>
      </div>
      {/* contador de fotos */}
      <div style={{ position: 'absolute', bottom: 120, left: 84, display: 'flex', gap: 12, opacity: 1 - fimEntra }}>
        {fotos.map((_, i) => {
          const ativo = f >= INTRO + i * POR - 14 && (i === fotos.length - 1 || f < INTRO + (i + 1) * POR - 14);
          return <div key={i} style={{ width: ativo ? 64 : 22, height: 4, borderRadius: 2, background: ativo ? COR.latao : 'rgba(243,238,230,.4)' }} />;
        })}
      </div>
      {/* abertura */}
      <AbsoluteFill style={{ background: COR.breu, opacity: introSai, alignItems: 'center', justifyContent: 'center' }}>
        <Monograma largura={300} progresso={prog} id="intro" />
      </AbsoluteFill>
      {/* cartão final */}
      <AbsoluteFill style={{ background: COR.breu, opacity: fimEntra, alignItems: 'center', justifyContent: 'center' }}>
        <Espinha cor={COR.latao} opacidade={0.05} tam={54} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Monograma largura={260} progresso={progFim} id="fim" />
          <Nome tam={150} estilo={{ marginTop: 60, marginRight: '-0.06em' }} />
          <Rotulo tam={34} espaco={0.62} estilo={{ marginTop: 26, marginRight: '-0.62em' }}>Pisos</Rotulo>
          <div style={{ height: 1, width: 360, background: COR.latao, opacity: 0.7, margin: '70px 0 60px' }} />
          <div style={{ fontFamily: SERIFA, fontStyle: 'italic', fontWeight: 500, fontSize: 64, color: COR.linho }}>Peça seu orçamento</div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 44, color: COR.latao, marginTop: 28, letterSpacing: '0.04em' }}>(11) 94707-9887</div>
          <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 32, color: '#B3A592', marginTop: 16, letterSpacing: '0.08em' }}>@moriapisos1 · Tatuapé, SP</div>
        </div>
      </AbsoluteFill>
      {f > durationInFrames ? null : null}
    </AbsoluteFill>
  );
};
