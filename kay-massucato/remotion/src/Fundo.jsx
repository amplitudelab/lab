import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Brasas, Clipe, Vinheta } from './comum';
import { b, BATIDA, bumbo, clamp, COR } from './ritmo';

// O vídeo que roda atrás do site inteiro: 32 batidas (13,4 s), oito cortes de 4 batidas, sempre na
// cabeça da batida. Cada corte entra com um clarão rosa que cai durante a batida e o recorte avança
// devagar. Fecha o laço: o último quadro emenda no primeiro num corte, como os outros.
export const LACO_FUNDO = b(32);

// [clipe, quadro inicial dentro do clipe, deslocamento vertical do recorte no horizontal (%)]
const CORTES = [
  ['cabine', 90, -4], // a Abertura termina neste mesmo clipe, 76 quadros antes: a passagem não tem corte
  ['mural', 30, 2],
  ['mao', 10, -6],
  ['paete', 20, 0],
  ['palco', 12, -8],
  ['mixando', 40, 6],
  ['tenda', 8, -4],
  ['vermelho', 30, 4],
];

export const Fundo = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const vertical = H > W;
  const k = bumbo(f);
  const dentro = (f % b(4)) / b(4); // 0–1 dentro de cada corte
  const clarao = interpolate(f % b(4), [0, BATIDA * 0.9], [0.55, 0], clamp);

  return (
    <AbsoluteFill style={{ background: COR.breu }}>
      {CORTES.map(([nome, ini, dy], i) => (
        <Sequence key={i} from={b(i * 4)} durationInFrames={b(i * 4 + 4) - b(i * 4)}>
          <Clipe nome={nome} inicio={ini} zoom={1.04 + dentro * 0.06 + k * 0.006} y={vertical ? 0 : dy} brilho={0.78} />
        </Sequence>
      ))}
      <Brasas f={f} laco={LACO_FUNDO} W={W} H={H} n={vertical ? 60 : 80} forca={0.75} />
      {/* clarão do corte, vindo de cima como luz de palco */}
      <AbsoluteFill style={{ background: `radial-gradient(70% 55% at 50% 0%, ${COR.rosa}, transparent 70%)`, opacity: clarao, mixBlendMode: 'screen' }} />
      <Vinheta forca={0.75} />
    </AbsoluteFill>
  );
};
