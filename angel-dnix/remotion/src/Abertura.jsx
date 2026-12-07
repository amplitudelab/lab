import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Brilho, Particulas, Pontilhado, Raios } from './comum';
import { b, BATIDA, bumbo, clamp, COR, LOGO_PROP, SIMBOLO_PROP } from './ritmo';

// Abertura: 16 batidas de Sayná até o primeiro drop, mais o clarão.
// 0–4: luz de porcelana e partículas de gelo · 4, 5 e 6: três feixes desenham os lados do triângulo
// 7–8: o símbolo acende · 8–12: o nome entra no tempo · 12–16: a luz sobe, os raios giram
// 16 (drop): clarão branco e a onda triangular; termina na cor de fundo da primeira tela do site.
export const DROP = b(16);
export const DURACAO = DROP + 24;

const ease = Easing.bezier(0.2, 0.8, 0.2, 1);

const Feixe = ({ f, ini, cx, cy, ang, comp }) => {
  const entra = interpolate(f, [ini, ini + 5], [0, 1], { ...clamp, easing: ease });
  const some = interpolate(f, [b(7), b(8.5)], [1, 0], clamp);
  const brilho = 1 + 1.6 * Math.exp(-Math.max(0, f - ini) / 5);
  return (
    <div style={{
      position: 'absolute', left: cx - comp / 2, top: cy - 2, width: comp, height: 4,
      transform: `rotate(${ang}deg) scaleX(${entra})`, opacity: entra * some,
      background: `linear-gradient(90deg, transparent, ${COR.gelo} 30%, #fff 50%, ${COR.gelo} 70%, transparent)`,
      boxShadow: `0 0 ${18 * brilho}px ${COR.gelo}, 0 0 ${48 * brilho}px rgba(31,143,255,.55)`,
      borderRadius: 4,
    }} />
  );
};

export const Abertura = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const vertical = H > W;
  const menor = Math.min(W, H);
  const bt = f / BATIDA;
  const pulso = f < DROP ? bumbo(f) : 0;

  // Símbolo: caixa central
  const sw = menor * (vertical ? 0.62 : 0.4);
  const sh = sw * SIMBOLO_PROP;
  const scx = W / 2, scy = H * (vertical ? 0.4 : 0.4);
  const subida = interpolate(f, [b(12), DROP], [1, 1.32], { ...clamp, easing: Easing.in(Easing.cubic) });
  const inspira = interpolate(f, [DROP - 6, DROP], [1, 0.92], clamp);
  const escalaSimb = subida * inspira * (1 + 0.035 * pulso * (bt >= 7 ? 1 : 0));
  const aparece = interpolate(f, [b(6.8), b(8)], [0, 1], { ...clamp, easing: ease });

  // Logotipo
  const lw = Math.min(W * (vertical ? 0.84 : 0.56), 1040);
  const lh = lw * LOGO_PROP;
  const ly = scy + sh / 2 + menor * (vertical ? 0.1 : 0.09);
  // revela meia batida por vez, com leve suavização em cada passo
  const passos = interpolate(f, [b(8), b(12)], [0, 8], clamp);
  const revela = (Math.floor(passos) + Easing.out(Easing.cubic)(passos % 1)) / 8;
  const logoSai = interpolate(f, [DROP - 3, DROP + 2], [1, 0], clamp);

  // Luz que sobe
  const luz = interpolate(f, [b(10), DROP], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const giro = f * 0.25 + interpolate(f, [b(12), DROP], [0, 70], { ...clamp, easing: Easing.in(Easing.cubic) });
  // Estrobo nas últimas batidas: uma por batida, depois duas, depois quatro.
  let estrobo = 0;
  if (bt >= 12 && f < DROP) {
    const div = bt >= 15 ? 4 : bt >= 14 ? 2 : 1;
    const fr = (bt * div) % 1;
    estrobo = Math.exp(-fr * 7) * interpolate(bt, [12, 16], [0.12, 0.45], clamp);
  }

  // Drop: clarão e onda triangular
  const clarao = f >= DROP ? interpolate(f, [DROP, DROP + 3, DROP + 20], [1, 1, 0], clamp) : 0;
  const onda = interpolate(f, [DROP, DROP + 18], [1, 7], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ondaA = interpolate(f, [DROP, DROP + 4, DROP + 18], [0, 1, 0], clamp);
  const final = interpolate(f, [DROP + 8, DURACAO - 2], [0, 1], clamp);

  // Feixes: os três lados do triângulo de fora do símbolo
  const comp = Math.max(W, H) * 2.2;
  const lados = [
    { ini: b(4), cx: scx - sw * 0.25, cy: scy, ang: -Math.atan2(sh, sw * 0.5) * 180 / Math.PI },
    { ini: b(5), cx: scx + sw * 0.25, cy: scy, ang: Math.atan2(sh, sw * 0.5) * 180 / Math.PI },
    { ini: b(6), cx: scx, cy: scy + sh / 2, ang: 0 },
  ];

  const titulo = interpolate(f, [b(0.5), b(2)], [0, 1], clamp) * interpolate(f, [b(11), b(12)], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: COR.papel, overflow: 'hidden' }}>
      {/* luz de fundo que respira */}
      <Brilho x="50%" y={`${(scy / H) * 100}%`} tam={menor * (1.4 + 0.12 * pulso + luz * 1.6)} cor={COR.gelo2} alfa={0.55 + 0.45 * luz} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(scy / H) * 100}%, rgba(143,220,255,${0.15 + luz * 0.7}) 0, rgba(31,143,255,${luz * 0.55}) 38%, rgba(243,246,250,0) 75%)` }} />
      <Raios giro={giro} alfa={0.18 + luz * 0.75} cy={`${(scy / H) * 100}%`} n={vertical ? 28 : 40} raio={vertical ? '75%' : '62%'} />
      <Particulas f={f} L={DURACAO * 3} W={W} H={H} n={vertical ? 60 : 90} alfa={0.6 + luz * 0.4} escala={menor / 1080} />

      {lados.map((l, i) => <Feixe key={i} f={f} {...l} comp={comp} />)}

      {/* símbolo */}
      <div style={{
        position: 'absolute', left: scx - sw / 2, top: scy - sh / 2, width: sw, height: sh,
        transform: `scale(${escalaSimb})`, opacity: aparece * logoSai,
        // o brilho fica no bloco de fora: a máscara de dentro não pode cortá-lo
        filter: `drop-shadow(0 0 ${16 + 30 * pulso + 40 * luz}px rgba(143,220,255,.9)) drop-shadow(0 ${menor * 0.02}px ${menor * 0.04}px rgba(11,18,32,.18))`,
      }}>
        <div style={{
          width: '100%', height: '100%',
          WebkitMaskImage: `linear-gradient(0deg, #000 ${aparece * 100}%, transparent ${aparece * 100 + 12}%)`,
          maskImage: `linear-gradient(0deg, #000 ${aparece * 100}%, transparent ${aparece * 100 + 12}%)`,
        }}>
          <Img src={staticFile('simbolo-3d.webp')} style={{ width: '100%', height: '100%' }} />
        </div>
      </div>

      {/* logotipo, meia batida por vez */}
      <div style={{
        position: 'absolute', left: (W - lw) / 2, top: ly, width: lw, height: lh, opacity: logoSai,
        clipPath: `inset(-20% ${(1 - revela) * 100}% -20% 0)`,
        transform: `scale(${1 + luz * 0.04})`,
      }}>
        <Img src={staticFile('logo-preto.webp')} style={{ width: '100%', height: '100%', opacity: 0.92 }} />
      </div>
      {revela > 0 && revela < 1 && (
        <div style={{
          position: 'absolute', left: (W - lw) / 2 + revela * lw - 2, top: ly - lh * 0.4, width: 4, height: lh * 1.8,
          background: '#fff', boxShadow: `0 0 20px ${COR.gelo}, 0 0 50px ${COR.azul}`,
        }} />
      )}

      {/* faixa que está tocando */}
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: H * (vertical ? 0.12 : 0.1), textAlign: 'center',
        fontFamily: 'IBM Plex Mono', fontSize: menor * 0.022, letterSpacing: '0.32em', textTransform: 'uppercase',
        color: COR.tinta, opacity: titulo * 0.7,
      }}>Sayná · Original Mix · 143 BPM</div>

      <Pontilhado f={f} />

      {/* estrobo e clarão */}
      <AbsoluteFill style={{ background: '#fff', opacity: Math.min(1, estrobo + clarao) }} />
      {f >= DROP && (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <polygon
            points={`${scx},${scy - sh / 2} ${scx + sw / 2},${scy + sh / 2} ${scx - sw / 2},${scy + sh / 2}`}
            fill="none" stroke={COR.gelo} strokeWidth={6 / onda + 2} opacity={ondaA}
            style={{ transformOrigin: `${scx}px ${scy}px`, transform: `scale(${onda})`, filter: `drop-shadow(0 0 18px ${COR.azul})` }}
          />
        </svg>
      )}
      <AbsoluteFill style={{ background: COR.papel, opacity: final }} />
    </AbsoluteFill>
  );
};
