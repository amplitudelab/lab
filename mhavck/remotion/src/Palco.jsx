// O vídeo da primeira tela: o LogoReveal na subida da faixa (16 batidas, a última é o silêncio) e 32 batidas
// de drop, que se repetem. Tudo em prata: a cor fica para a página, onde o visitante acende a luz.
// Os vídeos são verticais: na tela larga viram três painéis espelhados, como as faces de um globo.
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig, random } from 'remotion';
import { Video } from '@remotion/media';
import { BATIDA, COR, DROP, SUBIDA, bumbo, q } from './ritmo';
import { LogoReveal } from './LogoReveal';
import { Orbitas } from './Orbitas';

// [batida, duração, tipo, nome, início no clipe (s), brilho]
const CENAS = [
  [0, 4, 'clipe', '38', 0.6, 1.1], [4, 4, 'foto', 'clube-teto', 0, 1.6], [8, 4, 'clipe', '35', 2, 1.5],
  [12, 2, 'clipe', '07', 0.4, 0.95], [14, 2, 'clipe', '32', 1, 2.1], [16, 4, 'foto', 'clube-costas', 0, 1.35],
  [20, 2, 'clipe', '33', 1, 1.5], [22, 2, 'clipe', '15', 1.5, 2.3], [24, 4, 'clipe', '01', 1, 1.25], [28, 4, 'foto', 'azul', 0, 1.75],
];

const Painel = ({ nome, inicio, espelha, style }) => (
  <div style={{ position: 'absolute', overflow: 'hidden', ...style }}>
    <Video src={staticFile(`clipes/${nome}.mp4`)} trimBefore={Math.round(inicio * 30)} muted objectFit="cover"
      style={{ width: '100%', height: '100%', transform: espelha ? 'scaleX(-1)' : undefined }} />
  </div>
);

const Cena = ({ tipo, nome, inicio, dur, k, luz }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const b = f / BATIDA, deitada = W > H;
  const zoom = 1.02 + (b / dur) * 0.05 + bumbo(b) * 0.018;
  const L = W / 3 + 1;
  return (
    <AbsoluteFill style={{ background: COR.obsidiana, transform: `scale(${zoom})`, filter: `grayscale(1) brightness(${luz}) contrast(1.16)` }}>
      {tipo === 'foto' ? (
        <Img src={staticFile(`fotos/${nome}.webp`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: nome === 'azul' ? '40% 40%' : '50% 30%', transform: `translateX(${(k % 2 ? 1 : -1) * (b / dur - 0.5) * 2}%) scale(1.06)` }} />
      ) : deitada ? (
        // o painel do meio é o vídeo; os dos lados são o reflexo dele, emendado na borda
        [-1, 0, 1].map((s) => <Painel key={s} nome={nome} inicio={inicio} espelha={s !== 0} style={{ left: W / 2 - L / 2 + s * L, top: 0, width: L, height: H }} />)
      ) : <Painel nome={nome} inicio={inicio} style={{ inset: 0 }} />}
    </AbsoluteFill>
  );
};

// Os pontos de luz que um globo espelhado joga na sala: a grade gira e fecha o ciclo em 32 batidas.
const Pontos = ({ b, W, H }) => {
  const pts = [];
  for (let l = 0; l < 11; l++) for (let c = 0; c < 26; c++) {
    const lat = (l - 5) / 6 * 1.25, lon = ((c + (l % 2) / 2) / 26 + b / 32 / 26 * 6) * Math.PI * 2;
    const z = Math.cos(lat) * Math.cos(lon);
    if (z < 0.12) continue;
    const x = W / 2 + (Math.cos(lat) * Math.sin(lon) / z) * W * 0.24, y = H * 0.4 + (Math.sin(lat) / z) * W * 0.2;
    if (x < -50 || x > W + 50 || y < -50 || y > H + 50) continue;
    const r = (3 + random(`r${l}-${c}`) * 5) * (1 / Math.max(0.35, z)) * (Math.max(W, H) / 1920);
    pts.push(<ellipse key={`${l}-${c}`} cx={x} cy={y} rx={r * 1.25} ry={r} fill={(l + c) % 3 ? COR.nevoa : '#fff'} opacity={0.35 + random(`o${l}-${c}`) * 0.55} transform={`rotate(${(x / W - 0.5) * 60} ${x} ${y})`} />);
  }
  return <svg width={W} height={H} style={{ position: 'absolute', mixBlendMode: 'screen', opacity: 0.22 + bumbo(b) * 0.4 }}>{pts}</svg>;
};

const Drop = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const b = f / BATIDA;
  return (
    <AbsoluteFill style={{ background: COR.obsidiana, overflow: 'hidden' }}>
      {CENAS.map(([ini, dur, tipo, nome, inicio, luz], k) => (
        <Sequence key={k} from={q(ini)} durationInFrames={q(ini + dur) - q(ini)} premountFor={15}>
          <Cena tipo={tipo} nome={nome} inicio={inicio} dur={dur} k={k} luz={luz} />
        </Sequence>
      ))}
      <Orbitas v={b / DROP} pulso={bumbo(b)} forca={1.15} style={{ mixBlendMode: 'screen' }} />
      <Pontos b={b} W={W} H={H} />
      <AbsoluteFill style={{ background: 'radial-gradient(62% 40% at 50% 50%, rgba(5,5,5,.58), rgba(5,5,5,.12) 100%), linear-gradient(180deg, rgba(5,5,5,.5), transparent 25%, transparent 65%, #050505 100%)' }} />
    </AbsoluteFill>
  );
};

export const Palco = () => (
  <AbsoluteFill style={{ background: COR.obsidiana }}>
    <Sequence durationInFrames={q(SUBIDA)}><LogoReveal /></Sequence>
    <Sequence from={q(SUBIDA)}><Drop /></Sequence>
  </AbsoluteFill>
);
