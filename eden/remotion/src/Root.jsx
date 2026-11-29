import { Composition } from 'remotion';
import { Abertura, DURACAO } from './Abertura';
import { Jardim, LOOP_JARDIM } from './Jardim';

export const RemotionRoot = () => (
  <>
    <Composition id="Abertura" component={Abertura} durationInFrames={DURACAO} fps={30} width={1920} height={1080} />
    <Composition id="AberturaVertical" component={Abertura} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
    <Composition id="Jardim" component={Jardim} durationInFrames={LOOP_JARDIM} fps={30} width={1920} height={1080} />
    <Composition id="JardimVertical" component={Jardim} durationInFrames={LOOP_JARDIM} fps={30} width={720} height={1280} />
  </>
);
