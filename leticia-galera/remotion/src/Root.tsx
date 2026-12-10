import React from 'react';
import {Composition, Still} from 'remotion';
import {LogoReveal} from './LogoReveal';
import {Manifesto} from './Manifesto';
import {Agenda} from './Agenda';
import {Fundo} from './Fundo';
import {PostCapa, PostFrase, PostFoto, PostServicos, Destaque, CartaoFrente, CartaoVerso, OG} from './Stills';

export const Root: React.FC = () => (
  <>
    <Composition id="LogoReveal" component={LogoReveal} width={1080} height={1080} fps={30} durationInFrames={180} />
    <Composition id="Manifesto" component={Manifesto} width={1080} height={1920} fps={30} durationInFrames={540} />
    <Composition id="AgendaAberta" component={Agenda} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{mes: 'Dezembro · Horários limitados', preco: '', nota: 'Sessões de 1h · atendimento com hora marcada'}} />
    <Composition id="Fundo" component={Fundo} width={1920} height={1080} fps={30} durationInFrames={480} />
    <Composition id="FundoVertical" component={Fundo} width={1080} height={1920} fps={30} durationInFrames={480} />
    <Still id="PostCapa" component={PostCapa} width={1080} height={1350} />
    <Still id="PostFrase" component={PostFrase} width={1080} height={1350} defaultProps={{frase: 'Seu corpo também precisa', destaque: 'de silêncio.'}} />
    <Still id="PostFoto" component={PostFoto} width={1080} height={1350} />
    <Still id="PostServicos" component={PostServicos} width={1080} height={1350} />
    <Still id="Destaque" component={Destaque} width={1080} height={1080} defaultProps={{tipo: 'drenagem' as const}} />
    <Still id="CartaoFrente" component={CartaoFrente} width={1050} height={600} />
    <Still id="OG" component={OG} width={1200} height={630} />
    <Still id="CartaoVerso" component={CartaoVerso} width={1050} height={600} />
  </>
);
