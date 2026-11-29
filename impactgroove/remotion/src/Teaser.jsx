import { Audio } from '@remotion/media';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Abertura, DURACAO } from './Abertura';
import { clamp, Fita, Logo, Reticula } from './comum';
import { Viagem } from './Viagem';
import { b, bumbo, COR, FAIXA } from './ritmo';
import { LOGO_PROP } from './pecas';

// Teaser vertical de divulgação do lançamento (36 batidas, 14,9 s, com som). Não vai para o
// site: é para o Instagram do artista. A faixa começa no mesmo ponto da entrada do site:
// contagem, explosão no drop, a viagem e o cartão final com o nome da faixa.
export const DURACAO_TEASER = b(36);
const mola = Easing.bezier(0.16, 1, 0.3, 1);

const Cartao = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const LW = W * 0.78;
  const linha = (txt, i, tam, cor, estica = '70%') => (
    <div style={{
      fontFamily: 'Archivo', fontWeight: 900, fontStretch: estica, fontSize: tam, lineHeight: 0.92, color: cor, textAlign: 'center',
      translate: `0px ${interpolate(f, [i * 3, i * 3 + 8], [H * 0.06, 0], { ...clamp, easing: mola }).toFixed(1)}px`,
      opacity: interpolate(f, [i * 3, i * 3 + 5], [0, 1], clamp),
    }}>{txt}</div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: COR.tinta, alignItems: 'center', justifyContent: 'center', gap: H * 0.018 }}>
      <Reticula cor="rgba(255,214,10,.1)" passo={18} forca={0.3 + bumbo(f) * 0.4} />
      <Fita W={W} H={H} y={H * 0.12} giro={-8} alto={H * 0.05} corre={f * 8} />
      <Fita W={W} H={H} y={H * 0.9} giro={6} alto={H * 0.05} corre={-f * 8 + 300} texto="MY LSD SONG" />
      <div style={{ width: LW, height: LW * LOGO_PROP, position: 'relative', scale: String(1 + bumbo(f) * 0.03) }}>
        <Logo largura={LW} x={0} y={0} />
      </div>
      {linha('NOVO REMIX', 1, W * 0.06, COR.fita, '100%')}
      {linha('MY LSD SONG', 2, W * 0.16, COR.papel)}
      {linha('BLiSS · IMPACT GROOVE REMIX', 3, W * 0.055, COR.papel, '85%')}
      {linha('SOUNDCLOUD · DOWNLOAD GRÁTIS', 5, W * 0.045, COR.ouro, '85%')}
      <Img src={staticFile('estrela-mascara.png')} style={{ position: 'absolute', width: W * 0.001, opacity: 0 }} />
    </AbsoluteFill>
  );
};

export const Teaser = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.tinta }}>
      <Audio src={staticFile('faixa.wav')} trimBefore={Math.round(FAIXA.entrada * fps)} />
      <Sequence name="Abertura" from={0} durationInFrames={DURACAO}><Abertura /></Sequence>
      <Sequence name="Viagem" from={DURACAO} durationInFrames={b(12)}><Viagem /></Sequence>
      <Sequence name="Cartão" from={DURACAO + b(12)} durationInFrames={DURACAO_TEASER - DURACAO - b(12)}><Cartao /></Sequence>
    </AbsoluteFill>
  );
};
