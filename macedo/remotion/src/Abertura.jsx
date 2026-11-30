import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { BarraCores, DiscoAmarelo, LogoPreto, LogoTinta, Papel, Registro, Reticula, Slug, Smiley } from './comum';
import { SEQUENCIA } from './Prensa';
import { ANTES, b, BATIDA, BPM, bumbo, clamp, COR, DEPOIS, NOMES } from './ritmo';

// A abertura é a impressão da capa, passada por passada, no tempo de Balango Dango:
//   batidas 0–4   a folha entra na prensa (marcas de registro, tira de cor);
//   batidas 4–8   chapa amarela: o sol do smiley, um carimbo por batida;
//   batidas 8–12  chapa rosa: o logo carimbado e os nomes das faixas piscando;
//   batidas 12–16 chapa azul: o retrato nasce em pontos, cada vez mais fora de registro;
//   batida 16     DROP: tudo encaixa, o preto entra e a capa está pronta.
// Termina na mesma composição do vídeo da capa (Prensa), para a passagem ao site não ter corte.
export const DURACAO = b(ANTES + DEPOIS);

const suave = (t) => t * t * (3 - 2 * t);
const volta = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); // passa um pouco e volta

export const Abertura = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const vertical = H > W;
  const s = W / 1920;
  const bt = f / BATIDA;
  const DROP = ANTES;
  const depois = bt >= DROP;
  const k = bumbo(f);

  // mesma composição do vídeo da capa
  const bloco = vertical
    ? { x: W * 0.07, y: H * 0.17, w: W * 0.86, h: H * 0.63 }
    : { x: W * 0.43, y: H * 0.1, w: W * 0.43, h: H * 0.9 };
  const sol = vertical ? { cx: W * 0.5, cy: H * 0.47, tam: W * 1.25 } : { cx: W * 0.65, cy: H * 0.5, tam: H * 1.12 };

  // 0–4: a folha entra
  const folhaX = interpolate(bt, [0, 1.2], [W * 1.05, 0], { ...clamp, easing: suave });

  // 4–8: carimbos amarelos
  const passoAm = Math.floor(interpolate(bt, [4, 8], [0, 4], clamp));
  const dentroAm = bt >= 4 ? (bt - 4) % 1 : 0;
  const escalaSol = bt < 4 ? 0 : bt >= 8 ? 1 : [0.35, 0.58, 0.8, 1][Math.min(3, passoAm)] * volta(Math.min(1, dentroAm * 3));

  // 12–16: o retrato nasce; o desvio cresce até o drop e zera no drop
  const cresceAzul = suave(interpolate(bt, [12, 14], [0, 1], clamp));
  const cresceRosa = suave(interpolate(bt, [13.5, 15.5], [0, 1], clamp));
  const tensao = depois ? 0 : interpolate(bt, [12, 16], [0.2, 1], clamp);
  const sacode = (n) => (random(`s-${n}-${Math.floor(bt * 2)}`) - 0.5) * 2;
  const desvio = depois
    ? { azul: [-k * 6 * s, k * 3 * s], rosa: [k * 5 * s, -k * 3 * s] }
    : { azul: [(-14 - tensao * 30 + sacode(1) * 10 * tensao) * s, (tensao * 18 + sacode(2) * 8 * tensao) * s], rosa: [(12 + tensao * 26 + sacode(3) * 10 * tensao) * s, (-tensao * 14) * s] };

  // 8–12: logo rosa carimbado (cada batida um carimbo, cada vez mais firme)
  const logoL = vertical ? W * 0.86 : W * 0.62;
  const carimbo = Math.floor(bt - 8);
  const jit = (n) => (random(`l-${carimbo}-${n}`) - 0.5) * 40 * s * (1 - Math.min(1, (bt - 8) / 4));
  const logoRosaAlfa = bt < 8 ? 0 : depois ? interpolate(bt, [DROP, DROP + 0.5], [1, 0], clamp) : 1;

  // nomes piscando: 2 por batida de 8 a 12, 4 por batida de 12 a 16
  const porBatida = bt < 12 ? 2 : 4;
  const nomeIdx = Math.floor(bt * porBatida);
  const nome = NOMES[nomeIdx % NOMES.length];
  const mostraNome = bt >= 8 && !depois && (bt * porBatida) % 1 < 0.72;
  const largura = 50 + ((nomeIdx * 37) % 100);

  // drop: clarão, preto entrando, explosão de pontos
  const clarao = interpolate(bt, [DROP - 0.08, DROP, DROP + 0.35], [0, 1, 0], clamp);
  const preto = suave(interpolate(bt, [DROP, DROP + 0.4], [0, 1], clamp));
  const explode = interpolate(bt, [DROP, DROP + 2.2], [0, 1], clamp);
  const tremor = !depois && bt > 15 ? (random(`t-${f}`) - 0.5) * 16 * s * (bt - 15) : 0;
  const saida = interpolate(bt, [DROP + DEPOIS - 1.2, DROP + DEPOIS], [1, 0], clamp);

  const logoTopo = vertical ? { l: W * 0.06, t: H * 0.045, w: W * 0.88 } : { l: W * 0.045, t: H * 0.085, w: W * 0.82 };

  return (
    <AbsoluteFill style={{ background: COR.papel2, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${folhaX + tremor}px, ${tremor * 0.6}px)` }}>
        <Papel />
        {/* marcas de registro nos cantos da folha */}
        {[[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]].map(([x, y], n) => (
          <Registro key={n} x={x * (n % 2 ? 1 : 1)} y={y} tam={40 * s * (vertical ? 1.5 : 1)} alfa={interpolate(bt, [0.6 + n * 0.25, 1 + n * 0.25], [0, 1], clamp)} />
        ))}
        <Slug x={70 * s * (vertical ? 1.5 : 1)} y={26 * s * (vertical ? 1.5 : 1)} tam={13 * s * (vertical ? 1.6 : 1)}
          texto={`Macedo · nº 1 · Balango Dango · ${BPM} BPM · ${bt < 4 ? 'folha' : bt < 8 ? 'chapa amarela' : bt < 12 ? 'chapa rosa' : bt < DROP ? 'chapa azul' : 'preto · pronto'}`.slice(0, Math.floor(interpolate(bt, [0.8, 2.6], [0, 90], clamp)))} />
        {/* tira de cor: um quadrado por meia batida */}
        <div style={{ position: 'absolute', left: (vertical ? W * 0.07 : W * 0.045), bottom: 36 * s * (vertical ? 1.5 : 1), clipPath: `inset(0 ${100 - interpolate(bt, [1, 4], [0, 100], clamp)}% 0 0)` }}>
          <BarraCores x={0} y={0} lado={30 * s * (vertical ? 1.6 : 1)} />
        </div>

        {/* chapa amarela */}
        {escalaSol > 0 && (
          <DiscoAmarelo tam={sol.tam} raio={sol.tam * 0.36 * escalaSol * (1 + (depois ? k * 0.035 : 0))} passo={16 * s * (vertical ? 1.4 : 1)}
            style={{ left: sol.cx - sol.tam / 2, top: sol.cy - sol.tam / 2 }} />
        )}

        {/* chapa azul + rosa: o retrato */}
        {bt >= 12 && (
          <div style={{ position: 'absolute', left: bloco.x, top: bloco.y, width: bloco.w, height: bloco.h, isolation: 'isolate' }}>
            <Reticula w={Math.round(bloco.w)} h={Math.round(bloco.h)} fotos={[SEQUENCIA[0]]} passo={(vertical ? 8.5 * 1.9 : 11) * s}
              desvio={desvio} chapas={cresceRosa > 0 ? ['azul', 'rosa'] : ['azul']} cresce={Math.max(cresceAzul, 0.001)} alinhaY={0.12} />
          </div>
        )}

        {/* logo rosa carimbado */}
        {logoRosaAlfa > 0 && (
          <LogoTinta largura={logoL} cor={COR.rosa} style={{ left: (W - logoL) / 2 + jit(1), top: H * (vertical ? 0.4 : 0.38) + jit(2), opacity: logoRosaAlfa, transform: `scale(${1 + (bt < 12 ? (1 - ((bt - 8) % 1)) * 0.06 : 0)}) rotate(${jit(3) * 0.05}deg)` }} />
        )}

        {/* nomes piscando */}
        {mostraNome && (
          <div style={{
            position: 'absolute', left: 0, right: 0, top: H * (vertical ? 0.58 : 0.64), textAlign: 'center', padding: `0 ${40 * s}px`,
            font: `900 ${(vertical ? 92 : 104) * s}px/0.9 'Anybody'`, fontStretch: `${largura}%`, textTransform: 'uppercase',
            color: bt < 12 ? COR.preto : COR.azul, mixBlendMode: 'multiply',
          }}><span style={{ background: bt < 12 ? COR.amarelo : 'transparent', padding: `0 ${12 * s}px`, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{nome}</span></div>
        )}

        {/* depois do drop: o preto (logo no topo, marcas, smiley do selo) */}
        {preto > 0 && (
          <>
            <LogoPreto largura={logoTopo.w} style={{ left: logoTopo.l, top: logoTopo.t - (1 - preto) * 60 * s, opacity: preto * saida }} />
            <Smiley tam={(vertical ? 220 : 190) * s} style={{ left: vertical ? W * 0.72 : W * 0.86, top: vertical ? H * 0.74 : H * 0.62, transform: `scale(${preto * (1 + k * 0.08)}) rotate(${-k * 10}deg)`, filter: `drop-shadow(${6 * s}px ${6 * s}px 0 ${COR.rosa})` }} />
          </>
        )}

        {/* pontos de tinta que explodem do centro no drop */}
        {explode > 0 && explode < 1 && (
          <AbsoluteFill style={{ mixBlendMode: 'multiply' }}>
            {Array.from({ length: 70 }, (_, n) => {
              const ang = random(`a${n}`) * Math.PI * 2, vel = (0.25 + random(`v${n}`) * 0.75) * Math.max(W, H) * 0.75;
              const t = 1 - Math.pow(1 - explode, 2.4);
              const r = (8 + random(`r${n}`) * 34) * s * (1 - explode * 0.6);
              const cor = [COR.rosa, COR.azul, COR.amarelo, COR.preto][n % 4];
              return <div key={n} style={{ position: 'absolute', left: W / 2 + Math.cos(ang) * vel * t - r, top: H / 2 + Math.sin(ang) * vel * t - r, width: r * 2, height: r * 2, borderRadius: '50%', background: cor, opacity: 1 - explode }} />;
            })}
          </AbsoluteFill>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#fffdf6', opacity: clarao }} />
    </AbsoluteFill>
  );
};
