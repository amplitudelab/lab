import { AbsoluteFill } from 'remotion';
import { COR } from './ritmo';
import { Logo } from './Logo';
import { Orbitas } from './Orbitas';
export const Compartilhar = () => (
  <AbsoluteFill style={{ background: COR.obsidiana }}>
    <Orbitas v={0.25} forca={1.3} />
    <AbsoluteFill style={{ background: 'radial-gradient(52% 36% at 50% 50%, rgba(5,5,5,.8) 40%, transparent)' }} />
    <Logo width={1080} style={{ position: 'absolute', left: 60, top: 160 }} />
  </AbsoluteFill>
);
