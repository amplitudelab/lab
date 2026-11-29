import { Video } from '@remotion/media';
import { useWindowedAudioData, visualizeAudio } from '@remotion/media-utils';
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Estrela, Reticula } from './comum';
import { b, BATIDA, baixo, bumbo, COR, FAIXA } from './ritmo';

// Seção do lançamento "My LSD Song (Impact Groove remix)": uma viagem de ácido em loop de
// 32 batidas (13,2 s). Começa num compasso inteiro logo depois do primeiro drop da faixa
// (FAIXA.viagem), então o site consegue alinhar o vídeo com a música que está tocando.
// Camadas: caleidoscópio das festas com a cor girando, túnel de estrelas (uma nasce a cada
// batida e vem na direção da câmera), o recorte do balão no meio com as cores separadas, e a
// retícula. Graves, médios e agudos vêm da própria faixa, quadro a quadro.
export const LOOP_VIAGEM = b(32);

const CENAS = [
  { src: 'palco.mp4', at: 9.3 },
  { src: 'lotus.mp4', at: 36 },
  { src: 'psymind.mp4', at: 13.3 },
  { src: 'after.mp4', at: 33.2 },
];

// Um gomo do caleidoscópio: a mesma fatia da fonte, os ímpares espelhados.
const Gomo = ({ i, n, W, H, lado, rot, children }) => {
  const passo = 360 / n;
  const a0 = ((i * passo + rot - 0.5) * Math.PI) / 180, a1 = (((i + 1) * passo + rot + 0.5) * Math.PI) / 180, am = (a0 + a1) / 2;
  const R = Math.hypot(W, H), cx = W / 2, cy = H / 2;
  const p = (a) => `${(cx + R * Math.cos(a)).toFixed(1)}px ${(cy + R * Math.sin(a)).toFixed(1)}px`;
  const impar = i % 2 === 1;
  return (
    <AbsoluteFill style={{ clipPath: `polygon(${cx}px ${cy}px, ${p(a0)}, ${p(am)}, ${p(a1)})` }}>
      <div style={{
        position: 'absolute', left: cx - lado / 2, top: cy - lado / 2, width: lado, height: lado,
        transform: impar ? `rotate(${(i + 1) * passo + rot}deg) scaleY(-1)` : `rotate(${i * passo + rot}deg)`,
      }}>{children}</div>
    </AbsoluteFill>
  );
};

const Caleido = ({ W, H, n = 8, rot, zoom, hue }) => {
  const lado = Math.hypot(W, H) * 1.05;
  const { fps } = useVideoConfig();
  const fonte = (
    <AbsoluteFill>
      {CENAS.map((c, k) => (
        <Sequence key={k} from={k * b(8)} durationInFrames={b(8)} layout="none" name={`${c.src} @ ${c.at}s`}>
          <Video src={staticFile(c.src)} muted trimBefore={Math.round(c.at * fps)} objectFit="cover"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', scale: String(zoom), filter: `hue-rotate(${hue}deg) saturate(1.7) contrast(1.15)` }} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {Array.from({ length: n }, (_, i) => <Gomo key={i} i={i} n={n} W={W} H={H} lado={lado} rot={rot}>{fonte}</Gomo>)}
    </AbsoluteFill>
  );
};

const CORES_TUNEL = [COR.fogo, COR.fita, '#ff2fb3', COR.azul, COR.ouro, '#7d2cff', COR.papel, '#19e6a1'];

// Túnel: 8 estrelas, uma por batida, crescendo exponencialmente até passar da câmera.
const Tunel = ({ W, H, grave }) => {
  const f = useCurrentFrame();
  const base = Math.min(W, H);
  return (
    <AbsoluteFill style={{ mixBlendMode: 'difference' }}>
      {Array.from({ length: 8 }, (_, i) => {
        const fase = (((f / BATIDA + i) % 8) + 8) % 8 / 8; // 0 → 1 em 8 batidas
        const tam = base * 0.06 * Math.pow(70, fase) * (1 + grave * 0.12);
        const giro = (i * 45 + fase * 90) % 360;
        const op = Math.min(1, fase * 6) * Math.min(1, (1 - fase) * 5);
        const cor = CORES_TUNEL[(Math.floor(f / BATIDA) + i) % CORES_TUNEL.length];
        return <Estrela key={i} tam={tam} cx={W / 2} cy={H / 2} fundo={cor} style={{ rotate: `${giro}deg`, opacity: op * 0.85 }} />;
      })}
    </AbsoluteFill>
  );
};

// O recorte do balão (foto 15 do press kit) flutuando no meio, com as cores separadas.
const Balao = ({ W, H, medio, agudo }) => {
  const f = useCurrentFrame();
  const retrato = H > W;
  const alto = retrato ? H * 0.62 : H * 0.92;
  const largo = alto * 0.75;
  const x = (W - largo) / 2, y = (H - alto) / 2 + Math.sin((f / LOOP_VIAGEM) * Math.PI * 4) * H * 0.02;
  const giro = Math.sin((f / LOOP_VIAGEM) * Math.PI * 2 * 2) * 4 + baixo(f) * 1.5;
  const sep = H * (0.006 + agudo * 0.02);
  const camada = (dx, filtro, modo, op) => (
    <Img src={staticFile('foto-15.png')} style={{
      position: 'absolute', left: x + dx, top: y, width: largo, height: alto, objectFit: 'contain',
      rotate: `${giro.toFixed(2)}deg`, scale: String(1 + bumbo(f) * 0.03 + medio * 0.04), filter: filtro, mixBlendMode: modo, opacity: op,
    }} />
  );
  return (
    <AbsoluteFill>
      {camada(-sep, 'drop-shadow(0 0 0 #ff2fb3) hue-rotate(300deg) saturate(3)', 'screen', 0.55)}
      {camada(sep, 'hue-rotate(160deg) saturate(3)', 'screen', 0.55)}
      {camada(0, `drop-shadow(${H * 0.012}px ${H * 0.012}px 0 ${COR.tinta})`, 'normal', 1)}
    </AbsoluteFill>
  );
};

export const Viagem = () => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = frame + Math.round(FAIXA.viagem * fps);
  const { audioData, dataOffsetInSeconds } = useWindowedAudioData({ src: staticFile('faixa.wav'), frame: t, fps, windowInSeconds: 10 });
  let grave = bumbo(frame), medio = baixo(frame) * 0.5, agudo = 0.2;
  if (audioData) {
    const freq = visualizeAudio({ fps, frame: t, audioData, numberOfSamples: 64, optimizeFor: 'speed', dataOffsetInSeconds, smoothing: true });
    const media = (a, z) => freq.slice(a, z).reduce((x, v) => x + v, 0) / (z - a);
    grave = Math.min(1, media(0, 3) * 2.2);
    medio = Math.min(1, media(6, 18) * 5);
    agudo = Math.min(1, media(24, 64) * 14);
  }
  const hue = (frame / LOOP_VIAGEM) * 360;
  // 8 gomos: o desenho se repete a cada 45°, então girar 90° por loop fecha sem emenda.
  const rot = (frame / LOOP_VIAGEM) * 90;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.tinta, overflow: 'hidden' }}>
      <Caleido W={W} H={H} rot={rot} zoom={1.25 + grave * 0.08} hue={hue} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(10,10,11,${(0.15 + (1 - grave) * 0.25).toFixed(2)}) 0%, rgba(10,10,11,.75) 80%)` }} />
      <Tunel W={W} H={H} grave={grave} />
      <Balao W={W} H={H} medio={medio} agudo={agudo} />
      <Reticula cor="rgba(10,10,11,.35)" passo={Math.round(H / 80)} forca={0.2 + agudo * 0.5} />
    </AbsoluteFill>
  );
};
