import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Janela, OndasNoBumbo, Painel, Raios, Reticula } from './comum';
import { CENAS_JANELA, medidas } from './Abertura';
import { b, baixo, bumbo, COR } from './ritmo';

// Fundo da primeira tela: a janela em forma de explosão aberta para os aftermovies, em loop de
// 16 batidas sem emenda. É o último estado da abertura sem o logo (o logo do site é HTML, por
// cima, e pulsa com a música de verdade). Cortes a cada 4 batidas; soco no bumbo, balanço no baixo.
export const LOOP = b(16);

export const Impacto = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const { tam, jx, jy } = medidas(W, H);
  const balanco = Math.sin((f / LOOP) * Math.PI * 2 * 4) * 1.6 + baixo(f) * 0.8; // graus
  return (
    <AbsoluteFill style={{ backgroundColor: COR.tinta, overflow: 'hidden' }}>
      {/* o padrão dos raios se repete a cada 10°: girar 10° por loop fecha sem emenda */}
      <Raios cx={jx} cy={jy} W={W} H={H} giro={(f / LOOP) * 20} />
      <Janela tam={tam} cx={jx} cy={jy} style={{ scale: String(1 + bumbo(f) * 0.035), rotate: `${balanco.toFixed(2)}deg` }}>
        <Painel cenas={CENAS_JANELA} dur={b(4)} off={0} L={LOOP} />
        <Reticula cor="rgba(10,10,11,.38)" passo={Math.round(H / 90)} forca={0.25 + bumbo(f) * 0.35} />
      </Janela>
      <OndasNoBumbo cx={jx} cy={jy} raio={Math.hypot(W, H) * 0.42} desde={0} cor="rgba(255,214,10,.42)" />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(10,10,11,.7) 100%)` }} />
    </AbsoluteFill>
  );
};
