import React from 'react';
import { Composition, Still } from 'remotion';
import { Abertura, DURACAO_ABERTURA } from './Abertura';
import { DESTAQUES, Destaque } from './Destaque';
import { Fundo, LOOP_FUNDO } from './Fundo';
import { Perfil } from './Perfil';
import { PostDica, PostObra, PostQuickStep } from './Posts';
import { FOTOS_OBRA, Reel, duracaoReel } from './Reel';

export const RemotionRoot = () => (
  <>
    <Composition id="Abertura" component={Abertura} durationInFrames={DURACAO_ABERTURA} fps={30} width={1920} height={1080} />
    <Composition id="AberturaVertical" component={Abertura} durationInFrames={DURACAO_ABERTURA} fps={30} width={1080} height={1920} />
    <Composition id="ReelObra" component={Reel} durationInFrames={duracaoReel(FOTOS_OBRA.length)} fps={30} width={1080} height={1920} />
    <Composition id="Fundo" component={Fundo} durationInFrames={LOOP_FUNDO} fps={30} width={880} height={1100} />
    <Still id="Perfil" component={Perfil} width={1080} height={1080} />
    {DESTAQUES.map(([id]) => (
      <Still key={id} id={'Destaque-' + id} component={Destaque} defaultProps={{ icone: id }} width={1080} height={1920} />
    ))}
    <Still id="PostObra" component={PostObra} width={1080} height={1350} />
    <Still id="PostDica" component={PostDica} width={1080} height={1350} />
    <Still id="PostQuickStep" component={PostQuickStep} width={1080} height={1350} />
  </>
);
