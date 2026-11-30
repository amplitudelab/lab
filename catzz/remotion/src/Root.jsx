import { Composition } from 'remotion';
import { Abertura, DURACAO } from './Abertura';
import { LOOP_PICADEIRO, Picadeiro } from './Picadeiro';

export const RemotionRoot = () => (
  <>
    <Composition id="Abertura" component={Abertura} durationInFrames={DURACAO} fps={30} width={1920} height={1080} />
    <Composition id="AberturaVertical" component={Abertura} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
    <Composition id="Picadeiro" component={Picadeiro} durationInFrames={LOOP_PICADEIRO} fps={30} width={1920} height={1080} />
    <Composition id="PicadeiroVertical" component={Picadeiro} durationInFrames={LOOP_PICADEIRO} fps={30} width={720} height={1280} />
  </>
);
