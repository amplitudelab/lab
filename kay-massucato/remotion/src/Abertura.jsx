import { AbsoluteFill, interpolate, random, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Brasas, Clipe, Logo, Vinheta } from './comum';
import { b, BATIDA, bumbo, clamp, COR, sai, suave } from './ritmo';

// A Abertura começa exatamente no drop (a tela de segurar, na página, leva até ele) e dura 16 batidas:
//   0–2    renascimento: clarão, a fênix gigante abrindo e uma explosão de brasas;
//   2–5    o nome em letras do tamanho da tela, com a pista passando por dentro delas (KAY · MASSU · CATO);
//   5–10   um corte por batida, a pista inteira, com as palavras do release em itálico rosa;
//   10–16  pouso: o mesmo clipe e o mesmo recorte com que o fundo do site começa, e a fênix no centro.
export const DURACAO = b(16);

const PALAVRAS = ['envolvente', 'provocante', 'magnética', 'carismática', 'hipnótica'];
const CORTES = ['paete', 'mao', 'vermelho', 'palco', 'mixando'];
const LETRAS = ['KAY', 'MASSU', 'CATO'];
const DENTRO = ['mural', 'tenda', 'mixando2'];

export const Abertura = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const vertical = H > W;
  const s = Math.min(W, H) / 1080;
  const bt = f / BATIDA;
  const k = bumbo(f);
  const nb = Math.floor(bt);
  const batidaLocal = bt - nb;

  // clarão de cada corte (forte no drop, leve nos outros)
  const clarao = interpolate(batidaLocal, [0, 0.3], [nb === 0 ? 1 : nb < 10 ? 0.35 : 0, 0], clamp);

  // ── 0–2: renascimento
  const nasce = sai(interpolate(bt, [0, 2], [0, 1], clamp));
  const logoGrande = vertical ? W * 1.1 : H * 1.25;
  const abre = interpolate(bt, [0, 1.2], [0, 1], { ...clamp, easing: sai });

  // ── 10–16: pouso
  const pouso = suave(interpolate(bt, [10, 12.5], [0, 1], clamp));
  const logoFinal = vertical ? W * 0.84 : W * 0.4;
  const escuro = interpolate(bt, [10, 13], [0, 0.35], clamp);

  return (
    <AbsoluteFill style={{ background: COR.breu, overflow: 'hidden' }}>
      {/* 0–2: a tenda ao fundo, quase no escuro */}
      <Sequence durationInFrames={b(2)}>
        <Clipe nome="tenda" inicio={30} zoom={1.25 - nasce * 0.15} brilho={0.35} />
      </Sequence>

      {/* 2–5: o nome com a pista por dentro das letras */}
      {LETRAS.map((p, i) => (
        <Sequence key={p} from={b(2 + i)} durationInFrames={b(3 + i) - b(2 + i)}>
          <Clipe nome={DENTRO[i]} inicio={60 + i * 20} zoom={1.15} brilho={1.05} />
          <AbsoluteFill style={{ background: '#000', mixBlendMode: 'multiply', display: 'grid', placeItems: 'center' }}>
            <div style={{
              // a palavra ocupa ~78 % da largura (cada letra larga tem ~0,95 em), sem passar de 62 % da altura;
              // a batida começa 10 % maior, então sobra margem para o tapa não cortar as pontas
              font: `900 ${Math.min(H * 0.62, (W * 0.78) / (p.length * 0.95))}px/0.82 'Archivo'`, fontStretch: '125%',
              color: '#fff', letterSpacing: '-0.04em', transform: `scale(${1.1 - sai(Math.min(1, (bt - 2 - i) * 4)) * 0.1})`,
            }}>{p}</div>
          </AbsoluteFill>
          <AbsoluteFill style={{ background: COR.rosaForte, mixBlendMode: 'color', opacity: 0.25 }} />
        </Sequence>
      ))}

      {/* 5–10: um corte por batida e as palavras do release */}
      {CORTES.map((c, i) => (
        <Sequence key={c} from={b(5 + i)} durationInFrames={b(6 + i) - b(5 + i)}>
          <Clipe nome={c} inicio={40 + i * 12} zoom={1.12 - (bt - 5 - i) * 0.05} brilho={0.9} />
          <Vinheta forca={0.6} />
          <AbsoluteFill style={{ display: 'grid', placeItems: 'center', padding: 60 * s }}>
            <div style={{
              font: `italic 500 ${(vertical ? 150 : 190) * s}px/1 'Bodoni Moda'`, color: COR.rosa, textAlign: 'center',
              textShadow: `0 0 ${40 * s}px ${COR.rosaForte}`, transform: `translateY(${(1 - sai(Math.min(1, (bt - 5 - i) * 3))) * 40 * s}px)`,
              opacity: interpolate(bt - 5 - i, [0, 0.15, 0.85, 1], [0, 1, 1, 0.2], clamp),
            }}>{PALAVRAS[i]}</div>
          </AbsoluteFill>
        </Sequence>
      ))}

      {/* 10–16: pouso no primeiro corte do fundo (cabine, quadro 90 no fim) */}
      <Sequence from={b(10)}>
        <Clipe nome="cabine" inicio={90 - (DURACAO - b(10))} zoom={1.04} y={vertical ? 0 : -4} brilho={0.78} />
        <AbsoluteFill style={{ background: COR.breu, opacity: escuro }} />
      </Sequence>

      {/* brasas o tempo todo; no drop elas explodem do centro */}
      <Brasas f={f} laco={DURACAO} W={W} H={H} n={vertical ? 70 : 100} forca={bt < 10 ? 0.6 : 0.9} semente="a" />
      {bt < 3 && (
        <AbsoluteFill style={{ mixBlendMode: 'screen' }}>
          {Array.from({ length: 160 }, (_, i) => {
            const ang = random(`e${i}`) * Math.PI * 2;
            const vel = (0.15 + random(`ev${i}`) * 0.85) * Math.max(W, H) * 0.7;
            const t = sai(Math.min(1, bt / 2.6));
            const r = (2 + random(`er${i}`) * 5) * s * (1 - t * 0.7);
            const cor = i % 5 === 0 ? COR.branco : i % 9 === 0 ? COR.gelo : COR.rosa;
            return <div key={i} style={{ position: 'absolute', left: W / 2 + Math.cos(ang) * vel * t - r, top: H * 0.46 + Math.sin(ang) * vel * t - r + t * t * 60 * s, width: r * 2, height: r * 2, borderRadius: '50%', background: cor, boxShadow: `0 0 ${r * 5}px ${cor}`, opacity: 1 - t }} />;
          })}
        </AbsoluteFill>
      )}

      {/* a fênix: gigante no drop, some no nome, volta para o centro no pouso */}
      {bt < 2.1 && (
        <Logo largura={logoGrande * (1.15 - nasce * 0.15)} style={{
          left: W / 2 - (logoGrande * (1.15 - nasce * 0.15)) / 2, top: H * 0.46 - (logoGrande * (1.15 - nasce * 0.15)) * (820 / 956) / 2,
          clipPath: `circle(${abre * 75}% at 50% 45%)`, opacity: interpolate(bt, [1.8, 2.1], [1, 0], clamp),
          filter: `drop-shadow(0 0 ${(30 + k * 40) * s}px ${COR.rosaForte})`,
        }} />
      )}
      {pouso > 0 && (
        <Logo largura={logoFinal * (1 + k * 0.02)} style={{
          left: W / 2 - (logoFinal * (1 + k * 0.02)) / 2, top: H * 0.46 - (logoFinal * (1 + k * 0.02)) * (820 / 956) / 2,
          opacity: pouso, transform: `translateY(${(1 - pouso) * 50 * s}px) scale(${1.08 - pouso * 0.08})`,
          filter: `drop-shadow(0 0 ${(16 + k * 26) * s}px ${COR.rosaForte}aa)`,
        }} />
      )}

      <Vinheta forca={0.55} />
      <AbsoluteFill style={{ background: nb === 0 ? COR.branco : COR.rosa, opacity: clarao, mixBlendMode: nb === 0 ? 'normal' : 'screen' }} />
    </AbsoluteFill>
  );
};
