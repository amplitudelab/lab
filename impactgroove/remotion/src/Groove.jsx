import { useWindowedAudioData, visualizeAudio } from '@remotion/media-utils';
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { b, BATIDA, COR } from './ritmo';

// Fundo da seção Música: uma grade de pontos de retícula que respira com a faixa. O bumbo abre
// uma onda do centro para fora e as três notas de baixo de cada batida passam como ondulação
// (o "groove"). Lê o master a partir do segundo drop (158,823 s). Fundo preto: no site entra
// com mix-blend-mode: screen, então o preto some e só os pontos ficam.
export const INICIO_GROOVE = 158.823;
export const LOOP_GROOVE = b(16);

export const Groove = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame + Math.round(INICIO_GROOVE * fps);
  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({ src: staticFile('faixa.wav'), frame: t, fps, windowInSeconds: 10 });
  let grave = 0.5, medio = 0.3;
  if (audioData) {
    const freq = visualizeAudio({ fps, frame: t, audioData, numberOfSamples: 64, optimizeFor: 'speed', dataOffsetInSeconds, smoothing: true });
    const media = (a, z) => freq.slice(a, z).reduce((x, v) => x + v, 0) / (z - a);
    grave = Math.min(1, media(0, 3) * 2.2);
    medio = Math.min(1, media(6, 18) * 5);
  }
  const N = 26, passo = W / N;
  const fase = (frame % BATIDA) / BATIDA; // posição dentro da batida
  const pontos = [];
  for (let j = 0; j < Math.ceil(H / passo); j++) {
    for (let i = 0; i < N; i++) {
      const x = (i + 0.5) * passo, y = (j + 0.5) * passo;
      const d = Math.hypot(x - W / 2, y - H / 2) / (W * 0.7);
      // onda do bumbo saindo do centro + ondulação do baixo em diagonal
      const onda = Math.exp(-Math.pow((d - fase * 1.2) * 5, 2));
      const ondulacao = 0.5 + 0.5 * Math.sin((x + y) / passo * 0.7 - (frame / BATIDA) * Math.PI * 2 * 4);
      const r = passo * 0.5 * Math.min(1, 0.12 + grave * onda * 0.8 + medio * ondulacao * 0.35);
      const quente = Math.max(0, 1 - d * 1.4);
      const cor = quente > 0.5 ? COR.ouro : quente > 0.2 ? COR.fogo : '#7a2a0a';
      pontos.push(<circle key={`${i}-${j}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} fill={cor} />);
    }
  }
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{pontos}</svg>
    </AbsoluteFill>
  );
};
