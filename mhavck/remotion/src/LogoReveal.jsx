// A marca se forma: linha, letras por máscara, trajetória, repouso e preto. Nenhuma letra se deforma.
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { BATIDA, COR, chega, entre, suave } from './ritmo';
import { Logo } from './Logo';
import { Orbitas } from './Orbitas';

export const LogoReveal = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const b = f / BATIDA;
  const larg = W / H > 1.2 ? W * 0.74 : W * 0.9;
  const linha = chega(entre(b, 0.4, 4.5));
  const rev = { letras: suave(entre(b, 2.5, 8)), arcos: suave(entre(b, 6, 10.4)), estrelas: chega(entre(b, 5.5, 8.5)) };
  const some = 1 - suave(entre(b, 14.4, 15.1));
  // o eixo do logo (y 309,5) fica no meio da tela; a caixa do logo vai de 40 a 570
  const topo = H / 2 - ((309.5 - 40) / 1870) * larg;
  return (
    <AbsoluteFill style={{ background: COR.obsidiana, overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: some }}>
        <Orbitas v={b / 48} nasce={suave(entre(b, 1.5, 12))} forca={1.4} />
        <AbsoluteFill style={{ background: 'radial-gradient(48% 26% at 50% 50%, rgba(5,5,5,.8) 40%, transparent 100%)' }} />
        {/* a linha nasce no centro e passa das bordas; quando o eixo do logo chega, ela recua para um fio */}
        <div style={{ position: 'absolute', left: W / 2 - (W / 2) * linha, width: W * linha, top: H / 2 - 0.75, height: Math.max(1.5, H / 900), opacity: 1 - 0.72 * suave(entre(b, 6, 9)),
          background: `linear-gradient(90deg, transparent, ${COR.osso} 30%, #fff 50%, ${COR.osso} 70%, transparent)` }} />
        <Logo width={larg} rev={rev} brilho={entre(b, 5, 15)} style={{ position: 'absolute', left: (W - larg) / 2, top: topo }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// alternativa sem movimento (e para quem pede movimento reduzido)
export const LogoEstatico = () => {
  const { width: W, height: H } = useVideoConfig();
  const larg = W / H > 1.2 ? W * 0.74 : W * 0.9;
  return (
    <AbsoluteFill style={{ background: COR.obsidiana }}>
      <Orbitas v={0.25} forca={1.4} />
      <AbsoluteFill style={{ background: 'radial-gradient(48% 26% at 50% 50%, rgba(5,5,5,.8) 40%, transparent 100%)' }} />
      <Logo width={larg} style={{ position: 'absolute', left: (W - larg) / 2, top: H / 2 - ((309.5 - 40) / 1870) * larg }} />
    </AbsoluteFill>
  );
};
