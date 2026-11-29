import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, Estilhacos, Fita, Janela, Logo, Onda, OndasNoBumbo, Painel, Raios, Reticula, tremor } from './comum';
import { b, BATIDA, bumbo, COR, FOGO } from './ritmo';
import { FOCO, LOGO_PROP, PAVIO } from './pecas';

// Abertura do site (16 batidas a 145 BPM, 6,6 s). O site começa a faixa 8 batidas antes do
// primeiro drop, então: 3 · 2 · 1 (duas batidas cada) → o pavio queima → no drop a estrela
// explode, IMPACT cai de cima, GROOVE sobe de baixo e a janela em forma de explosão abre para
// o aftermovie. O último quadro é o primeiro da primeira tela do site (mesma janela, mesmo logo).
export const DURACAO = b(16);
export const DROP = b(8);

const mola = Easing.bezier(0.16, 1, 0.3, 1);
const soco = Easing.bezier(0.2, 1.6, 0.4, 1);

export const CENAS_JANELA = [
  { src: 'after.mp4', at: 41.5, name: 'Aftermovie · na cabine' },
  { src: 'lotus.mp4', at: 46.3, name: 'Lótus Open Air · palco estrela' },
  { src: 'psymind.mp4', at: 25, name: 'Psymind · borboleta' },
  { src: 'after.mp4', at: 93.2, name: 'Aftermovie · pista' },
];

export const medidas = (W, H) => {
  const retrato = H > W;
  const LW = retrato ? W * 0.86 : W * 0.47;
  const LH = LW * LOGO_PROP;
  const lx = (W - LW) / 2;
  const ly = H * (retrato ? 0.46 : 0.5) - LH / 2;
  const tam = retrato ? H * 0.82 : H * 1.22;
  return { retrato, LW, LH, lx, ly, tam, jx: W / 2, jy: H * (retrato ? 0.44 : 0.47) };
};

// Um número da contagem: entra com soco, cresce devagar, sai no corte seco.
const Numero = ({ n, fundo, tinta, giro, W, H }) => {
  const f = useCurrentFrame();
  const retrato = H > W;
  return (
    <AbsoluteFill style={{ background: fundo, overflow: 'hidden' }}>
      <Reticula cor={tinta === COR.tinta ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.08)'} passo={Math.round(H / 60)} forca={0.3 + bumbo(f) * 0.5} />
      <Fita W={W} H={H} y={H * 0.2} giro={-12} alto={H * 0.075} corre={f * 9} cor={tinta === COR.tinta ? COR.tinta : COR.fita} tinta={tinta === COR.tinta ? COR.fita : COR.tinta} />
      <Fita W={W} H={H} y={H * 0.82} giro={9} alto={H * 0.075} corre={-f * 11 + 400} cor={tinta === COR.tinta ? COR.tinta : COR.fita} tinta={tinta === COR.tinta ? COR.fita : COR.tinta} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{
          fontFamily: 'Archivo', fontWeight: 900, fontStretch: '125%', lineHeight: 0.8, color: tinta,
          fontSize: retrato ? W * 1.05 : H * 0.86,
          scale: interpolate(f, [0, 4, BATIDA * 2], [2.8, 1, 1.12], { ...clamp, easing: soco }),
          rotate: `${interpolate(f, [0, 5], [giro * 2.5, giro], clamp)}deg`,
          textShadow: tinta === COR.tinta ? `${H * 0.012}px ${H * 0.012}px 0 rgba(255,255,255,.35)` : `${H * 0.014}px ${H * 0.014}px 0 ${COR.fogo}`,
        }}>{n}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// O pavio queima da esquerda para a direita em duas batidas, acelerando.
const Pavio = ({ W, H }) => {
  const f = useCurrentFrame();
  const { LW, LH, lx, ly, retrato } = medidas(W, H);
  const p = interpolate(f, [0, b(2) - 2], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const zoom = interpolate(f, [0, b(2)], [1, 1.18], { ...clamp, easing: Easing.in(Easing.cubic) });
  const fx = lx + LW * FOCO.x, fy = ly + LH * FOCO.y;
  const px = lx + LW * (PAVIO.x0 + (PAVIO.x1 - PAVIO.x0) * p), py = ly + LH * PAVIO.y;
  const pisca = Math.floor(f / (BATIDA / 2)) % 2 === 0;
  return (
    <AbsoluteFill style={{ backgroundColor: COR.tinta, overflow: 'hidden' }}>
      <AbsoluteFill style={{ scale: String(zoom), transformOrigin: `${fx}px ${fy}px` }}>
        <Logo largura={LW} x={lx} y={ly} style={{ opacity: 0.1 }} />
        {/* pavio aceso até a faísca */}
        <div style={{ position: 'absolute', left: lx, top: ly + LH * 0.515, width: LW * 0.815 * p + 2, height: LH * 0.065, background: FOGO, boxShadow: `0 0 ${H * 0.02}px ${COR.fogo}` }} />
        <div style={{
          position: 'absolute', left: px - H * 0.03, top: py - H * 0.03, width: H * 0.06, height: H * 0.06, borderRadius: '50%',
          background: `radial-gradient(circle, #fff 0%, ${COR.ouro} 35%, rgba(255,90,10,0) 70%)`,
          scale: String(1 + Math.sin(f * 1.7) * 0.25),
        }} />
        <Estilhacos cx={px} cy={py} alcance={H * 0.09} t={(f % 6) / 6} n={10} semente={`p${Math.floor(f / 6)}`} />
      </AbsoluteFill>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: retrato ? H * 0.2 : H * 0.14, textAlign: 'center',
        fontFamily: 'Archivo', fontWeight: 900, fontStretch: '70%', fontSize: retrato ? W * 0.11 : H * 0.11,
        letterSpacing: '0.01em', lineHeight: 0.95, color: pisca ? COR.fita : COR.papel,
        scale: String(1 + bumbo(f) * 0.04),
      }}>PREPARAR PARA<br />O IMPACTO</div>
    </AbsoluteFill>
  );
};

// O estouro: janela, raios, estilhaços, ondas e o logo montado à força.
export const Estouro = ({ W, H, desde = 0, final = false }) => {
  const f = useCurrentFrame();
  const t = f - desde;
  const { LW, LH, lx, ly, tam, jx, jy } = medidas(W, H);
  const fx = lx + LW * FOCO.x, fy = ly + LH * FOCO.y;
  const abre = final ? 1 : interpolate(t, [0, 7], [0, 1], { ...clamp, easing: soco });
  const punch = 1 + bumbo(f) * 0.035;
  const tr = tremor(f, desde, H * 0.035, 'e');
  const trB = tremor(f, f - (f % BATIDA), H * 0.006, 'b'); // tremor curto em cada bumbo
  return (
    <AbsoluteFill style={{ backgroundColor: COR.tinta, overflow: 'hidden', translate: `${(tr.x + trB.x).toFixed(1)}px ${(tr.y + trB.y).toFixed(1)}px` }}>
      <Raios cx={jx} cy={jy} W={W} H={H} giro={f * 0.4} />
      <Janela tam={tam} cx={jx} cy={jy} style={{ scale: String(abre * punch) }}>
        <Painel cenas={CENAS_JANELA} dur={b(2)} off={0} L={b(8)} />
        <Reticula cor="rgba(10,10,11,.38)" passo={Math.round(H / 90)} forca={0.25 + bumbo(f) * 0.35} />
      </Janela>
      <OndasNoBumbo cx={jx} cy={jy} raio={Math.hypot(W, H) * 0.42} desde={desde + BATIDA} cor="rgba(255,214,10,.5)" />
      <Onda cx={fx} cy={fy} raio={Math.hypot(W, H) * 0.7} t={t / 16} cor={COR.papel} espessura={0.05} />
      <Estilhacos cx={fx} cy={fy} alcance={Math.hypot(W, H) * 0.55} t={t / b(3)} n={46} />
      {/* logo: estrela nasce do foco, IMPACT cai, GROOVE sobe */}
      <Logo largura={LW} x={lx} y={ly} peca="pavio" />
      <Logo largura={LW} x={lx} y={ly} peca="estrela" style={{
        transformOrigin: `${FOCO.x * 100}% ${FOCO.y * 100}%`,
        scale: String((final ? 1 : interpolate(t, [0, 3, 9], [0, 1.45, 1], { ...clamp, easing: mola })) * (1 + bumbo(f) * 0.08)),
      }} />
      <Logo largura={LW} x={lx} y={ly} peca="impact" style={{ translate: `0px ${final ? 0 : interpolate(t, [0, 5, 8], [-H * 0.7, LH * 0.06, 0], { ...clamp, easing: mola }).toFixed(1)}px` }} />
      <Logo largura={LW} x={lx} y={ly} peca="groove" style={{ translate: `0px ${final ? 0 : interpolate(t, [2, 7, 10], [H * 0.7, -LH * 0.06, 0], { ...clamp, easing: mola }).toFixed(1)}px` }} />
      {/* onomatopeia de quadrinho, uma batida e meia */}
      {!final && t >= 4 && t < b(2.5) ? (
        <div style={{
          position: 'absolute', left: Math.min(fx - LW * 0.1, W - LH * 1.9), top: ly - LH * 0.75, fontFamily: 'Bangers', fontSize: LH * 0.62,
          color: COR.fita, WebkitTextStroke: `${Math.max(3, LH * 0.022)}px ${COR.tinta}`, paintOrder: 'stroke fill',
          textShadow: `${LH * 0.03}px ${LH * 0.03}px 0 ${COR.fogo}`,
          rotate: '-9deg', scale: String(interpolate(t, [4, 8, b(2.5) - 3, b(2.5)], [0.2, 1.1, 1, 0], { ...clamp, easing: mola })),
        }}>BOOM!</div>
      ) : null}
      <AbsoluteFill style={{ backgroundColor: '#fff', opacity: final ? 0 : interpolate(t, [0, 3], [1, 0], clamp), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

export const Abertura = () => {
  const { width: W, height: H } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.tinta }}>
      <Sequence name="3" from={0} durationInFrames={b(2)}><Numero n="3" fundo={COR.tinta} tinta={COR.papel} giro={-4} W={W} H={H} /></Sequence>
      <Sequence name="2" from={b(2)} durationInFrames={b(2)}><Numero n="2" fundo={COR.fita} tinta={COR.tinta} giro={5} W={W} H={H} /></Sequence>
      <Sequence name="1" from={b(4)} durationInFrames={b(2)}><Numero n="1" fundo={FOGO} tinta={COR.tinta} giro={-3} W={W} H={H} /></Sequence>
      <Sequence name="Pavio" from={b(6)} durationInFrames={b(2)}><Pavio W={W} H={H} /></Sequence>
      <Sequence name="Estouro" from={DROP} durationInFrames={DURACAO - DROP} layout="none"><Estouro W={W} H={H} desde={0} /></Sequence>
    </AbsoluteFill>
  );
};
