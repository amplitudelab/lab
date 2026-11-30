import { Composition } from 'remotion';
import { Abertura, DURACAO } from './Abertura';
import { Compartilhar } from './Compartilhar';
import { LOOP_PRENSA, Prensa } from './Prensa';

export const RemotionRoot = () => (
  <>
    <Composition id="Abertura" component={Abertura} durationInFrames={DURACAO} fps={30} width={1920} height={1080} />
    <Composition id="AberturaVertical" component={Abertura} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
    <Composition id="Prensa" component={Prensa} durationInFrames={LOOP_PRENSA} fps={30} width={1920} height={1080} />
    <Composition id="PrensaVertical" component={Prensa} durationInFrames={LOOP_PRENSA} fps={30} width={720} height={1280} />
    <Composition id="Compartilhar" component={Compartilhar} durationInFrames={1} fps={30} width={1200} height={630} />
  </>
);
