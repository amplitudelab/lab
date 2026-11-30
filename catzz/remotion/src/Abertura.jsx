import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Choques, Confete, Holofotes, Lampadas, Lona } from './comum';
import { b, BATIDA, bumbo, clamp, COR, LOGO_PROP } from './ritmo';

// Abertura do site: 24 batidas a 168 BPM (8,6 s). O toque no ingresso liga "Dark Carnival"
// 16 batidas antes do primeiro drop. Então: as lâmpadas do letreiro acendem uma batida por vez →
// "DARK" e "CARNIVAL" piscam no kick e a lona começa a girar cada vez mais rápido → no drop o logo
// cai de cima, quica no kick, o confete explode e as ondas de choque saem do centro.
export const DURACAO = b(24);
export const DROP = b(16);

const mola = Easing.bezier(0.2, 1.6, 0.4, 1);

export const Abertura = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const retrato = H > W;
  const cx = W / 2, cy = H * (retrato ? 0.45 : 0.48);
  const k = bumbo(f);
  const depois = f >= DROP;
  const t = f - DROP;

  // 1) lâmpadas acendem uma volta inteira nas primeiras 8 batidas
  const acesas = interpolate(f, [0, b(8)], [0.02, 1], clamp);
  // 2) a lona gira cada vez mais rápido até o drop (ângulo acumulado = integral da velocidade)
  const vel = (q) => interpolate(q, [0, b(8), DROP, DURACAO], [0.15, 0.4, 4.5, 1.2], clamp);
  let giro = 0;
  for (let q = 0; q < f; q++) giro += vel(q);
  const lona = interpolate(f, [b(4), b(10)], [0, 1], clamp);
  // palavras: DARK (batidas 8–10), CARNIVAL (10–12), e as duas juntas piscando no estrobo (12–16)
  const palavra = f < b(8) ? '' : f < b(10) ? 'DARK' : f < b(12) ? 'CARNIVAL' : f < DROP ? 'DARK CARNIVAL' : '';
  const estrobo = f >= b(14) && f < DROP ? Math.floor(f / (BATIDA / 2)) % 2 : 0;
  // tamanho pela largura: a palavra mais longa (CARNIVAL) cabe em 90% da tela; as duas juntas quebram em duas linhas no retrato
  const letras = palavra === 'DARK CARNIVAL' ? (retrato ? 8 : 13) : palavra.length || 1;
  const tamPalavra = Math.min(retrato ? W * 0.3 : H * 0.3, (W * 0.88) / (letras * 0.98));
  const socoPalavra = palavra ? interpolate((f - b(8)) % b(2), [0, 4], [1.5, 1], { ...clamp, easing: mola }) : 1;

  // 3) logo: cai de cima no drop e quica a cada kick
  const LW = retrato ? W * 0.86 : W * 0.56, LH = LW * LOGO_PROP;
  const cai = interpolate(t, [0, 7], [-H * 0.9, 0], { ...clamp, easing: Easing.bezier(0.5, 0, 0.75, 0) });
  const achata = depois ? k : 0;
  const flash = depois ? interpolate(t, [0, 5], [1, 0], clamp) : 0;
  const sai = interpolate(t, [b(6), b(8)], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.breu, overflow: 'hidden' }}>
      <Lona giro={giro} cx={cx} cy={cy} alfa={lona * (depois ? 1 : 0.85)} cor={depois && Math.floor(f / BATIDA) % 2 ? '#2a1030' : COR.listra} />
      <Holofotes f={f} L={b(16)} W={W} H={H} forca={interpolate(f, [b(2), b(8)], [0, 1], clamp) * (depois ? 1 : 0.7)} />
      <AbsoluteFill style={{ background: `radial-gradient(${Math.max(W, H) * 0.5}px at ${cx}px ${cy}px, transparent 30%, ${COR.breu} 95%)` }} />
      <Lampadas f={f} W={W} H={H} passo={retrato ? 54 : 48} acesas={acesas} />

      {/* palavras da faixa, no kick */}
      {palavra ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            fontFamily: 'Bungee Shade', fontSize: tamPalavra, lineHeight: 0.95, textAlign: 'center', width: '92%',
            color: estrobo ? COR.breu : COR.ouro, textShadow: `0 0 ${30 + k * 40}px rgba(255,207,74,.6)`,
            scale: String(socoPalavra * (1 + k * 0.05)),
          }}>{palavra}</div>
        </AbsoluteFill>
      ) : null}
      {estrobo ? <AbsoluteFill style={{ backgroundColor: Math.floor(f / BATIDA) % 2 ? COR.acido : COR.neon, opacity: 0.85, mixBlendMode: 'screen' }} /> : null}

      {/* o drop */}
      {depois ? (
        <>
          <Choques f={f} desde={DROP} batida={BATIDA} cx={cx} cy={cy} raio={Math.hypot(W, H) * 0.6} />
          <Confete f={f} L={DURACAO} W={W} H={H} n={retrato ? 80 : 120} desde={DROP} estouro semente="drop" />
          <Img src={staticFile('logo.webp')} style={{
            position: 'absolute', left: cx - LW / 2, top: cy - LH / 2 + cai, width: LW, height: LH,
            transformOrigin: '50% 90%', scale: `${1 + achata * 0.07} ${1 - achata * 0.09}`, opacity: sai,
            filter: `drop-shadow(${LW * 0.008}px ${LW * 0.008}px 0 ${COR.neon}) drop-shadow(0 0 ${20 + k * 40}px rgba(125,255,58,.7))`,
          }} />
        </>
      ) : null}
      <AbsoluteFill style={{ backgroundColor: COR.osso, opacity: flash, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
