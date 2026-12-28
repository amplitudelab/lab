import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Aro, Barra, Confete, Lona } from './comum';
import { b, BATIDA, bumbo, clamp, COR, LOGO_PROP } from './ritmo';

// Abertura do site: 24 batidas a 168 BPM (8,6 s). O toque no ingresso liga "Dark Carnival"
// 16 batidas antes do primeiro drop. As lâmpadas do aro acendem uma volta e a mão do logo quica no
// meio (0 a 8) → "Dark" / "Carnival" em campos de cor (8 a 12) → um campo por batida com os
// retratos (12 a 16) → no drop o Catzz salta do picadeiro, o logo cai e o confete explode. O último
// quadro é a primeira tela do site.
export const DURACAO = b(24);
export const DROP = b(16);

const mola = Easing.bezier(0.2, 1.6, 0.4, 1);

const Campo = ({ cor, f, desde, W, H, children }) => (
  <AbsoluteFill style={{ background: cor, overflow: 'hidden' }}>
    <Lona giro={(f - desde) * 1.4} cx={W / 2} cy={H * 0.5} a="rgba(18,10,28,.16)" b="transparent" />
    {children}
  </AbsoluteFill>
);

const Palavra = ({ f, desde, W, H, cor, sombra, children }) => {
  const retrato = H > W;
  const e = interpolate(f - desde, [0, 5], [1.7, 1], { ...clamp, easing: mola });
  const k = bumbo(f);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: 'Grenze Gotisch', fontWeight: 800, lineHeight: 0.8, color: cor, fontSize: retrato ? W * (children.length > 5 ? 0.225 : 0.38) : H * (children.length > 5 ? 0.52 : 0.68), textShadow: `${W * 0.007}px ${W * 0.007}px 0 ${sombra}`, scale: String(e * (1 + k * 0.05)) }}>{children}</div>
    </AbsoluteFill>
  );
};

const Retrato = ({ f, desde, W, H, id, prop, lado }) => {
  const retrato = H > W;
  const w = retrato ? W * 1.5 : W * (id === '02' ? 1.02 : 0.82); // a foto 02 encosta nas bordas da tela: os braços saem do quadro
  const y = interpolate(f - desde, [0, 5], [H * 0.35, 0], { ...clamp, easing: mola });
  return <Img src={staticFile(`${id}.webp`)} style={{ position: 'absolute', width: w, left: W / 2 - w / 2, bottom: H - Math.max(H, w * prop + H * (retrato ? 0.24 : 0.04)) , translate: `0 ${y}px`, rotate: `${id === '02' ? 0 : lado * 3}deg` }} />;
};

export const Abertura = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const retrato = H > W;
  const k = bumbo(f);
  const t = f - DROP;
  const cx = W / 2;
  // geometria da primeira tela do site (em pé, tudo cabe em 80% da largura: celular comprido corta os lados)
  const raio = retrato ? W * 0.375 : H * 0.36;
  const cy = retrato ? H * 0.1 + raio : H * 0.12 + raio;
  const topo = 0;

  if (f < b(8)) {
    // 1) o aro acende; a lona gira devagar; a mão do logo quica
    const meio = H * 0.5;
    const acesas = interpolate(f, [2, b(6)], [0.03, 1], clamp);
    const mao = interpolate(f, [b(4), b(4) + 6], [0, 1], { ...clamp, easing: mola });
    const mw = raio * 0.95;
    return (
      <AbsoluteFill style={{ background: COR.breu, overflow: 'hidden' }}>
        <AbsoluteFill style={{ opacity: interpolate(f, [b(2), b(4)], [0, 1], clamp) }}><Lona giro={f * 0.5} cx={cx} cy={meio} /></AbsoluteFill>
        <Aro f={f} cx={cx} cy={meio} raio={raio} acesas={acesas} />
        <Barra W={W} r={retrato ? 60 : 40} y={interpolate(f, [b(1), b(2)], [-140, 0], { ...clamp, easing: mola })} />
        <Img src={staticFile('mao.webp')} style={{ position: 'absolute', width: mw, left: cx - mw / 2, top: meio - mw * 0.375, transformOrigin: '50% 100%', scale: `${mao * (1 + k * 0.09)} ${mao * (1 - k * 0.11)}` }} />
      </AbsoluteFill>
    );
  }
  if (f < b(10)) return <Campo cor={COR.ouro} f={f} desde={b(8)} W={W} H={H}><Palavra f={f} desde={b(8)} W={W} H={H} cor={COR.breu} sombra={COR.neon}>Dark</Palavra></Campo>;
  if (f < b(12)) return <Campo cor={COR.neon} f={f} desde={b(10)} W={W} H={H}><Palavra f={f} desde={b(10)} W={W} H={H} cor={COR.osso} sombra={COR.breu}>Carnival</Palavra></Campo>;
  if (f < DROP) {
    const q = f < b(13) ? 0 : f < b(14) ? 1 : f < b(15) ? 2 : 3;
    const desde = b(12 + q);
    // na última batida a mão cresce até tomar a tela
    if (q === 3) {
      const e = interpolate(f, [desde, DROP], [0.4, 6], { ...clamp, easing: Easing.in(Easing.cubic) });
      const mw = Math.min(W, H) * 0.6;
      return <AbsoluteFill style={{ background: COR.breu, overflow: 'hidden' }}><Img src={staticFile('mao.webp')} style={{ position: 'absolute', width: mw, left: cx - mw / 2, top: H / 2 - mw * 0.375, transformOrigin: '50% 70%', scale: String(e) }} /></AbsoluteFill>;
    }
    const [cor, id, prop, lado] = [[COR.acido, '01', 1715 / 1300, 1], [COR.neon, '02', 1358 / 1300, -1], [COR.ouro, '01', 1715 / 1300, -1]][q];
    return <Campo cor={cor} f={f} desde={desde} W={W} H={H}><Retrato f={f} desde={desde} W={W} H={H} id={id} prop={prop} lado={lado} /></Campo>;
  }

  // 3) o drop
  const LW = retrato ? W * 0.77 : W * 0.58, LH = LW * LOGO_PROP;
  const fh = retrato ? H * 0.56 : H * 0.84, fw = fh * (1400 / 1666);
  const salta = interpolate(t, [0, 8], [H * 0.7, 0], { ...clamp, easing: Easing.bezier(0.2, 1.35, 0.4, 1) });
  const cai = interpolate(t, [2, 8], [-H * 0.9, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const ly = retrato ? H * 0.52 : H * 0.46;
  const quica = `${1 + k * 0.06} ${1 - k * 0.08}`;
  return (
    <AbsoluteFill style={{ background: COR.roxo, overflow: 'hidden' }}>
      <Lona giro={t * 1.2} cx={cx} cy={H * 0.44} />
      <Aro f={f} cx={cx} cy={cy} raio={raio * (1 + k * 0.03)} disco={interpolate(t, [0, 6], [0.2, 1], { ...clamp, easing: mola })} />
      <Img src={staticFile('03.webp')} style={{ position: 'absolute', height: fh, width: fw, left: cx - fw / 2, top: H * 0.07, translate: `0 ${salta}px` }} />
      <AbsoluteFill style={{ background: `linear-gradient(transparent 50%, rgba(18,10,28,.88) 76%, ${COR.breu})` }} />
      <Barra W={W} r={retrato ? 60 : 32} y={topo} />
      <Img src={staticFile('logo.webp')} style={{ position: 'absolute', left: cx - LW / 2, top: ly + cai, width: LW, height: LH, transformOrigin: '50% 100%', scale: quica, filter: `drop-shadow(${LW * 0.008}px ${LW * 0.008}px 0 ${COR.neon})` }} />
      <Confete f={f} desde={DROP} W={W} H={H} n={retrato ? 90 : 130} semente="drop" />
      <AbsoluteFill style={{ backgroundColor: COR.osso, opacity: interpolate(t, [0, 4], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};
