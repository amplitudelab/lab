import { Video } from '@remotion/media';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Aneis, Aurora, Polen } from './comum';
import { b, BATIDA, bumbo, clamp, COR, GRAVACAO, LOGO_PROP, LOTUS_PROP, LOTUS_X } from './ritmo';

// Abertura do site: 24 batidas a 145 BPM (9,9 s). O site liga a gravação 16 batidas antes do
// drop, no breakdown. Então: o caule de luz sobe no silêncio → o lótus se desenha de baixo para
// cima → as letras de ÉDEN saem da névoa e o lótus vai para o lugar dele no logo → no drop a
// flor estoura em luz e uma janela em arco abre para o festival, no mesmo instante da gravação.
export const DURACAO = b(24);
export const DROP = b(16);

const suave = Easing.bezier(0.22, 1, 0.36, 1);

export const medidas = (W, H) => {
  const retrato = H > W;
  const LW = retrato ? W * 0.86 : W * 0.6;
  const LH = LW * LOGO_PROP;
  const lx = (W - LW) / 2;
  const ly = H * (retrato ? 0.4 : 0.44) - LH / 2;
  // lótus sozinho, grande e centrado, antes de ir para o logo
  const solo = retrato ? W * 0.62 : H * 0.5;
  // lótus no lugar dele, dentro do logo
  const dentroW = LW * (1 - LOTUS_X);
  return { retrato, LW, LH, lx, ly, solo, dentroW, dentroX: lx + LW * LOTUS_X, dentroY: ly };
};

export const Abertura = () => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const { retrato, LW, LH, lx, ly, solo, dentroW, dentroX, dentroY } = medidas(W, H);

  // 1) caule: uma linha de luz que sobe do chão até o centro
  const caule = interpolate(f, [0, b(4)], [0, 1], { ...clamp, easing: suave });
  // 2) o lótus se desenha de baixo para cima
  const desenho = interpolate(f, [b(3), b(11)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  // 3) o lótus vai para o logo e as letras aparecem da esquerda para a direita
  const vai = interpolate(f, [b(11), b(14)], [0, 1], { ...clamp, easing: suave });
  const letras = interpolate(f, [b(11.5), b(15.5)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  // subida antes do drop: a luz cresce
  const sobe = interpolate(f, [b(12), DROP], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  // 4) depois do drop: janela em arco que cresce até cobrir a tela
  const t = f - DROP;
  const abre = interpolate(t, [0, b(2), b(6), b(8)], [0, 0.55, 0.78, 1.0], { ...clamp, easing: suave });
  const flash = f >= DROP ? interpolate(t, [0, 8], [0.9, 0], clamp) : 0;
  const pulsa = f >= DROP ? bumbo(f - DROP) : 0;
  const someLogo = interpolate(t, [b(4), b(7.5)], [1, 0], clamp);

  const lotusW = solo + (dentroW - solo) * vai;
  const lotusH = lotusW * LOTUS_PROP;
  const lotusX = (W - solo) / 2 + (dentroX - (W - solo) / 2) * vai;
  const lotusY = (H * 0.46 - (solo * LOTUS_PROP) / 2) + (dentroY - (H * 0.46 - (solo * LOTUS_PROP) / 2)) * vai;
  const brilho = 10 + desenho * 24 + sobe * 40 + pulsa * 30;

  // janela: arco de 9:16 que nasce do centro do lótus e vira tela cheia
  const jW0 = retrato ? W * 0.62 : H * 0.48 * (9 / 16) * 1.6;
  const jH0 = jW0 * (16 / 9);
  const cobreW = Math.max(W, H * (9 / 16)) * 1.02, cobreH = Math.max(H, W * (16 / 9)) * 1.02;
  const jW = abre < 0.78 ? jW0 * (abre / 0.78) : jW0 + (cobreW - jW0) * ((abre - 0.78) / 0.22);
  const jH = abre < 0.78 ? jH0 * (abre / 0.78) : jH0 + (cobreH - jH0) * ((abre - 0.78) / 0.22);
  const raio = interpolate(abre, [0.78, 1], [jW / 2, 0], clamp);
  const cx = W / 2, cy = H * 0.48;

  return (
    <AbsoluteFill style={{ backgroundColor: COR.noite, overflow: 'hidden' }}>
      <Aurora f={f} L={DURACAO * 2} W={W} H={H} forca={0.25 + desenho * 0.5 + sobe * 0.8} />
      <Polen f={f} L={DURACAO * 2} W={W} H={H} n={retrato ? 50 : 80} brilho={0.4 + desenho * 0.6 + sobe} />

      {/* caule */}
      {vai < 1 ? (
        <div style={{
          position: 'absolute', left: W / 2 - 1, width: 2, bottom: 0, height: (H - (H * 0.46 + solo * LOTUS_PROP * 0.42)) * caule,
          background: `linear-gradient(0deg, transparent, ${COR.lotus})`, opacity: 1 - vai, boxShadow: `0 0 18px ${COR.lotus}`,
        }} />
      ) : null}

      {/* janela para o festival (depois do drop) */}
      {f >= DROP ? (
        <div style={{
          position: 'absolute', left: cx - jW / 2, top: cy - jH / 2 + (H * 0.02) * (1 - abre), width: jW, height: jH,
          borderRadius: `${raio}px ${raio}px ${Math.min(28, raio)}px ${Math.min(28, raio)}px`, overflow: 'hidden',
          boxShadow: `0 0 ${60 + pulsa * 80}px rgba(201,168,255,${0.35 + pulsa * 0.3})`,
        }}>
          <Sequence from={DROP} layout="none">
            <Video src={staticFile('festival.mp4')} muted trimBefore={Math.round(GRAVACAO.drop * 30)} objectFit="cover"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
          </Sequence>
          <AbsoluteFill style={{ background: 'linear-gradient(0deg, rgba(7,7,12,.55), rgba(7,7,12,.1) 50%, rgba(7,7,12,.35))' }} />
        </div>
      ) : null}
      <Aneis f={f} desde={DROP} batida={BATIDA} cx={cx} cy={cy} raio={Math.hypot(W, H) * 0.55} />

      {/* letras de ÉDEN: saem da névoa da esquerda para a direita */}
      {/* o brilho fica no invólucro: assim ele segue a forma revelada, sem caixa */}
      <div style={{ position: 'absolute', left: lx, top: ly, width: LW * (1152 / 1575), height: LH, filter: `drop-shadow(0 0 ${brilho * 0.6}px rgba(201,168,255,.7))`, opacity: someLogo, translate: `0 ${(1 - letras) * H * 0.012}px` }}>
        <Img src={staticFile('letras.webp')} style={{
          width: '100%', height: '100%',
          WebkitMaskImage: `linear-gradient(90deg, #000 ${letras * 125 - 25}%, transparent ${letras * 125}%)`,
          maskImage: `linear-gradient(90deg, #000 ${letras * 125 - 25}%, transparent ${letras * 125}%)`,
        }} />
      </div>

      {/* lótus: desenhado de baixo para cima, depois vai para o logo */}
      <div style={{
        position: 'absolute', left: lotusX, top: lotusY, width: lotusW, height: lotusH,
        filter: `drop-shadow(0 0 ${brilho}px rgba(201,168,255,.85))`,
        scale: String(1 + pulsa * 0.05 + sobe * 0.04), opacity: someLogo,
      }}>
        <Img src={staticFile('lotus.webp')} style={{ width: '100%', height: '100%', clipPath: `inset(${(1 - desenho) * 100}% 0 0 0)` }} />
      </div>

      <AbsoluteFill style={{ backgroundColor: '#f3ecff', opacity: flash, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
