import { Composition } from 'remotion';
import { Abertura, DURACAO } from './Abertura';

export const RemotionRoot = () => (
  <>
    <Composition id="Abertura" component={Abertura} durationInFrames={DURACAO} fps={30} width={1920} height={1080} />
    <Composition id="AberturaVertical" component={Abertura} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
  </>
);
