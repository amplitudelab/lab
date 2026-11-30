import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BarraCores, DiscoAmarelo, Lambe, Papel, Registro, Slug } from './comum';
import { b, BATIDA, BPM, bumbo, clamp } from './ritmo';

// A capa do almanaque viva: a cada 8 batidas um retrato novo é colado por cima do anterior
// (a folha desce com o pincel de cola nas 2 últimas batidas), e o sol amarelo respira no bumbo.
// Laço de 32 batidas; o primeiro quadro é a capa estática do site (prensa.webp).
export const SEQUENCIA = ['05', '03', '08', '01'];
export const LOOP_PRENSA = b(32);

const suave = (t) => t * t * (3 - 2 * t);
// cada retrato colado com um ângulo e um deslocamento próprios: os de baixo aparecem nas bordas
export const POSE = [
  { r: -1.8, dx: -0.012, dy: 0.006 },
  { r: 1.5, dx: 0.016, dy: -0.008 },
  { r: -0.8, dx: -0.004, dy: 0.014 },
  { r: 2.1, dx: 0.01, dy: -0.01 },
];

export const blocoPrensa = (W, H) => (H > W
  ? { x: W * 0.15, y: H * 0.25, w: W * 0.7, h: H * 0.46 }
  : { x: W * 0.455, y: H * 0.09, w: W * 0.36, h: H * 0.86 });

export const Prensa = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const vertical = H > W;
  const L = LOOP_PRENSA;
  const seg = b(8);
  const i = Math.floor(f / seg) % SEQUENCIA.length;
  const dentro = f - i * seg;
  const revela = suave(interpolate(dentro, [seg - b(2), seg], [0, 1], clamp));
  const env = interpolate(f, [0, 4, L - 6, L], [0, 1, 1, 0], clamp);
  const k = bumbo(f) * env;
  const s = W / 1920;

  const bloco = blocoPrensa(W, H);
  const sol = vertical ? { cx: W * 0.5, cy: H * 0.48, tam: W * 1.25 } : { cx: W * 0.63, cy: H * 0.5, tam: H * 1.12 };
  const cartaz = (n, rev, chave) => {
    const p = POSE[n];
    return (
      <Lambe key={chave} foto={SEQUENCIA[n]} w={bloco.w} h={bloco.h} semente={`p${n}`} revela={rev}
        style={{ left: bloco.x + p.dx * W, top: bloco.y + p.dy * H, transform: `rotate(${p.r}deg)` }} />
    );
  };
  const ant = (i + SEQUENCIA.length - 1) % SEQUENCIA.length, prox = (i + 1) % SEQUENCIA.length;

  return (
    <AbsoluteFill>
      <Papel />
      <DiscoAmarelo tam={sol.tam} raio={sol.tam * 0.36 * (1 + k * 0.035)} passo={16 * s * (vertical ? 1.4 : 1)} style={{ left: sol.cx - sol.tam / 2, top: sol.cy - sol.tam / 2, transform: `rotate(${(f / L) * 30}deg)` }} />
      {cartaz(ant, 1, 'ant')}
      {cartaz(i, 1, 'atual')}
      {revela > 0 && cartaz(prox, revela, 'prox')}
      {[[bloco.x - 30 * s, bloco.y + 10 * s], [bloco.x + bloco.w + 30 * s, bloco.y + 10 * s]].map(([rx, ry], n) => (
        <Registro key={n} x={rx} y={ry} tam={34 * s * (vertical ? 1.6 : 1)} />
      ))}
      {vertical ? (
        <BarraCores x={bloco.x} y={bloco.y - 70 * s} lado={30 * s} />
      ) : (
        <BarraCores x={bloco.x + bloco.w + 22 * s} y={bloco.y + 70 * s} lado={26 * s} vertical />
      )}
      <Slug x={vertical ? bloco.x : bloco.x - 24 * s} y={vertical ? bloco.y + bloco.h + 34 * s : bloco.y + 70 * s} vertical={!vertical} tam={(vertical ? 20 : 12) * s}
        texto={`Macedo · Balango Dango · ${BPM} BPM · lambe nº ${String(i + 1).padStart(2, '0')} · batida ${String(Math.floor(f / BATIDA) % 32 + 1).padStart(2, '0')}/32`} />
    </AbsoluteFill>
  );
};
