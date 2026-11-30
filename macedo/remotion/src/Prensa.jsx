import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { BarraCores, DiscoAmarelo, Papel, Registro, Reticula, Slug } from './comum';
import { b, BATIDA, baixo, BPM, bumbo, clamp } from './ritmo';

// A capa do almanaque viva: o retrato muda a cada 8 batidas (os pontos da retícula viram o
// próximo retrato), as chapas azul e rosa saem de registro no bumbo e o sol amarelo respira.
// Laço de 32 batidas; o primeiro quadro é a capa estática do site (prensa.webp).
export const SEQUENCIA = ['05', '03', '08', '01'];
export const LOOP_PRENSA = b(32);

const suave = (t) => t * t * (3 - 2 * t);

export const Prensa = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const vertical = H > W;
  const L = LOOP_PRENSA;
  const seg = b(8);
  const i = Math.floor(f / seg) % SEQUENCIA.length;
  const dentro = f - i * seg;
  // troca de retrato nas últimas 2 batidas de cada trecho
  const mistura = suave(interpolate(dentro, [seg - b(2), seg], [0, 1], clamp));
  const fotos = [SEQUENCIA[i], SEQUENCIA[(i + 1) % SEQUENCIA.length]];

  // No primeiro e no último quadro o bumbo é zero: o laço fecha sem salto.
  const env = interpolate(f, [0, 4, L - 6, L], [0, 1, 1, 0], clamp);
  const k = bumbo(f) * env, x = baixo(f) * env;
  const s = W / 1920;

  const bloco = vertical
    ? { x: W * 0.07, y: H * 0.17, w: W * 0.86, h: H * 0.63 }
    : { x: W * 0.43, y: H * 0.1, w: W * 0.43, h: H * 0.9 };
  const desvio = {
    azul: [-(3 + k * 10) * s, (k * 5 - x * 2) * s],
    rosa: [(2 + k * 8 + x * 3) * s, (-k * 4) * s],
  };
  const sol = vertical ? { cx: W * 0.5, cy: H * 0.47, tam: W * 1.25 } : { cx: W * 0.65, cy: H * 0.5, tam: H * 1.12 };
  const giroSol = (f / L) * 30;

  return (
    <AbsoluteFill>
      <Papel />
      <DiscoAmarelo tam={sol.tam} raio={sol.tam * 0.36 * (1 + k * 0.035)} passo={16 * s * (vertical ? 1.4 : 1)} style={{ left: sol.cx - sol.tam / 2, top: sol.cy - sol.tam / 2, transform: `rotate(${giroSol}deg)` }} />
      <div style={{ position: 'absolute', left: bloco.x, top: bloco.y, width: bloco.w, height: bloco.h, transform: `translateY(${k * 2 * s}px)` }}>
        <Reticula w={Math.round(bloco.w)} h={Math.round(bloco.h)} fotos={fotos} mistura={mistura} passo={(vertical ? 8.5 : 11) * s * (vertical ? 1.9 : 1)} desvio={desvio} alinhaY={0.12} />
      </div>
      {[[bloco.x - 26 * s, bloco.y + 20 * s], [bloco.x + bloco.w + 26 * s, bloco.y + 20 * s]].map(([rx, ry], n) => (
        <Registro key={n} x={rx} y={ry} tam={34 * s * (vertical ? 1.6 : 1)} />
      ))}
      {vertical ? (
        <BarraCores x={bloco.x} y={bloco.y + bloco.h + 18 * s} lado={34 * s} />
      ) : (
        <BarraCores x={bloco.x + bloco.w + 14 * s} y={bloco.y + 70 * s} lado={26 * s} vertical />
      )}
      <Slug
        x={vertical ? bloco.x : bloco.x - 18 * s}
        y={vertical ? bloco.y - 30 * s : bloco.y + 70 * s}
        vertical={!vertical}
        tam={(vertical ? 20 : 12) * s}
        texto={`Macedo · Balango Dango · ${BPM} BPM · prensa nº 1 · chapa ${fotos[mistura > 0.5 ? 1 : 0]}`}
      />
      <Slug x={vertical ? bloco.x : bloco.x + bloco.w + 60 * s} y={vertical ? bloco.y + bloco.h + 70 * s : bloco.y + 290 * s} vertical={!vertical} tam={(vertical ? 18 : 11) * s}
        texto={`registro ${String(Math.round(k * 100)).padStart(3, '0')} · batida ${String(Math.floor(f / BATIDA) % 32 + 1).padStart(2, '0')}/32`} />
    </AbsoluteFill>
  );
};
