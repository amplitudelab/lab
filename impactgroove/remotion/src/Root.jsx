import { Composition } from 'remotion';
import { Abertura, DURACAO } from './Abertura';
import { Groove, LOOP_GROOVE } from './Groove';
import { Impacto, LOOP } from './Impacto';
import { DURACAO_TEASER, Teaser } from './Teaser';
import { LOOP_VIAGEM, Viagem } from './Viagem';

export const RemotionRoot = () => (
  <>
    <Composition id="Abertura" component={Abertura} durationInFrames={DURACAO} fps={30} width={1920} height={1080} />
    <Composition id="AberturaVertical" component={Abertura} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
    <Composition id="Impacto" component={Impacto} durationInFrames={LOOP} fps={30} width={1920} height={1080} />
    <Composition id="ImpactoVertical" component={Impacto} durationInFrames={LOOP} fps={30} width={720} height={1280} />
    <Composition id="Viagem" component={Viagem} durationInFrames={LOOP_VIAGEM} fps={30} width={1920} height={1080} />
    <Composition id="ViagemVertical" component={Viagem} durationInFrames={LOOP_VIAGEM} fps={30} width={720} height={1280} />
    <Composition id="Groove" component={Groove} durationInFrames={LOOP_GROOVE} fps={30} width={900} height={900} />
    <Composition id="Teaser" component={Teaser} durationInFrames={DURACAO_TEASER} fps={30} width={1080} height={1920} />
  </>
);
