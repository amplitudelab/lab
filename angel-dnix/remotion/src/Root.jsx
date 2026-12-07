import { Composition, Still } from 'remotion';
import { Abertura, DURACAO } from './Abertura';
import { Compartilhar } from './Compartilhar';

export const RemotionRoot = () => (
  <>
    <Composition id="Abertura" component={Abertura} durationInFrames={DURACAO} fps={30} width={1920} height={1080} />
    <Composition id="AberturaVertical" component={Abertura} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
    <Still id="Compartilhar" component={Compartilhar} width={1200} height={630} />
  </>
);
