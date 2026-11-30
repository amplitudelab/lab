import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Confete, Holofotes, Lampadas, Lona } from './comum';
import { b, COR } from './ritmo';

// Fundo da primeira tela: o picadeiro visto de baixo. A lona gira 30° por volta (dois gomos, laço
// sem emenda), dois canhões de luz varrem, as lâmpadas correm na borda e o confete cai devagar.
// 32 batidas a 168 BPM (11,4 s). Não pulsa sozinho: quem quica é a página, no som de verdade.
export const LOOP_PICADEIRO = b(32);

export const Picadeiro = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const L = LOOP_PICADEIRO;
  const cx = W / 2, cy = H * 0.5;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.breu, overflow: 'hidden' }}>
      <Lona giro={(f / L) * 30} cx={cx} cy={cy} />
      <Holofotes f={f} L={L} W={W} H={H} forca={0.8} />
      <AbsoluteFill style={{ background: `radial-gradient(${Math.max(W, H) * 0.42}px at ${cx}px ${cy}px, rgba(11,10,13,.55), ${COR.breu} 100%)` }} />
      <Confete f={f} L={L} W={W} H={H} n={H > W ? 26 : 44} semente="pic" />
      <Lampadas f={f} W={W} H={H} passo={H > W ? 52 : 50} />
    </AbsoluteFill>
  );
};
