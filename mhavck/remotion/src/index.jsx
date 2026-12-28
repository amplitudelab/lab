import { registerRoot, Composition, Still } from 'remotion';
import { Palco } from './Palco';
import { LogoReveal, LogoEstatico } from './LogoReveal';
import { Compartilhar } from './Compartilhar';
import { q, SUBIDA, DROP, FPS } from './ritmo';
const H = { fps: FPS, width: 1920, height: 1080 }, V = { fps: FPS, width: 1080, height: 1920 }, Q = { fps: FPS, width: 1080, height: 1080 };
registerRoot(() => (
  <>
    <Composition id="LogoReveal" component={LogoReveal} durationInFrames={q(SUBIDA)} {...H} />
    <Composition id="LogoRevealVertical" component={LogoReveal} durationInFrames={q(SUBIDA)} {...V} />
    <Composition id="LogoRevealQuadrado" component={LogoReveal} durationInFrames={q(SUBIDA)} {...Q} />
    <Composition id="Palco" component={Palco} durationInFrames={q(SUBIDA + DROP)} {...H} />
    <Composition id="PalcoVertical" component={Palco} durationInFrames={q(SUBIDA + DROP)} {...V} />
    <Still id="LogoEstatico" component={LogoEstatico} width={1920} height={1080} />
    <Still id="Compartilhar" component={Compartilhar} width={1200} height={630} />
  </>
));
