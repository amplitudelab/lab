import { Composition } from 'remotion';
import { Abertura, DURACAO } from './Abertura';
import { Fundo, LACO_FUNDO } from './Fundo';
import { useFontes } from './comum';

const ComFontes = (C) => (props) => { useFontes(); return <C {...props} />; };
const A = ComFontes(Abertura);
const F = ComFontes(Fundo);

export const RemotionRoot = () => (
  <>
    <Composition id="Abertura" component={A} durationInFrames={DURACAO} fps={30} width={1920} height={1080} />
    <Composition id="AberturaVertical" component={A} durationInFrames={DURACAO} fps={30} width={1080} height={1920} />
    <Composition id="Fundo" component={F} durationInFrames={LACO_FUNDO} fps={30} width={1920} height={1080} />
    <Composition id="FundoVertical" component={F} durationInFrames={LACO_FUNDO} fps={30} width={1080} height={1920} />
  </>
);
