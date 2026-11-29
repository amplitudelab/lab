import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Aurora, Mandala, Polen } from './comum';
import { b, COR } from './ritmo';

// Fundo da primeira tela: o jardim à noite. Aurora em laço, pólen subindo e uma mandala de
// oito lótus que gira 45° por volta. 32 batidas a 145 BPM (13,2 s), laço sem emenda.
// Não pulsa sozinho: quem pulsa é a página, no som de verdade.
export const LOOP_JARDIM = b(32);

export const Jardim = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const retrato = H > W;
  const L = LOOP_JARDIM;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.noite, overflow: 'hidden' }}>
      <Aurora f={f} L={L} W={W} H={H} forca={1} />
      <Mandala f={f} L={L} cx={retrato ? W * 0.5 : W * 0.72} cy={retrato ? H * 0.38 : H * 0.5} raio={retrato ? W * 0.62 : H * 0.62} alfa={0.075} />
      <Mandala f={L - f} L={L} cx={retrato ? W * 0.5 : W * 0.72} cy={retrato ? H * 0.38 : H * 0.5} raio={retrato ? W * 0.34 : H * 0.34} alfa={0.06} />
      <Polen f={f} L={L} W={W} H={H} n={retrato ? 45 : 90} brilho={0.9} semente="j" />
      <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 50%, transparent 55%, ${COR.noite} 100%)` }} />
    </AbsoluteFill>
  );
};
