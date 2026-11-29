import { Video } from '@remotion/media';
import { AbsoluteFill, continueRender, delayRender, Img, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BATIDA, bumbo, COR, GRADE } from './ritmo';
import { FOCO, LOGO_PROP, PECAS } from './pecas';

// Fontes do site (as mesmas da pasta ../fonts): Archivo variável e Bangers.
const espera = delayRender('fontes');
Promise.all([
  new FontFace('Archivo', `url(${staticFile('Archivo-VF.woff2')})`, { weight: '100 900', stretch: '62% 125%' }).load(),
  new FontFace('Bangers', `url(${staticFile('Bangers-Regular.ttf')})`).load(),
]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(espera); }).catch(() => continueRender(espera));

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

// Um trecho de aftermovie que começa no segundo `at` da fonte.
export const Trecho = ({ src, at, from, dur, name, style }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={from} durationInFrames={dur} name={name || `${src} @ ${at}s`} layout="none">
      <Video src={staticFile(src)} muted trimBefore={Math.round(at * fps)} objectFit="cover"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: GRADE, ...style }} />
    </Sequence>
  );
};

// Painel em loop: cada cena dura `dur` quadros e o loop fecha em `L` sem emenda.
export const Painel = ({ cenas, dur, off = 0, L, style }) => {
  const pedacos = [];
  cenas.forEach((c, k) => {
    const ini = (off + k * dur) % L;
    if (ini + dur <= L) pedacos.push(<Trecho key={k} {...c} from={ini} dur={dur} />);
    else {
      const a = L - ini;
      pedacos.push(<Trecho key={k + 'a'} {...c} from={ini} dur={a} />);
      pedacos.push(<Trecho key={k + 'b'} {...c} at={c.at + a / 30} from={0} dur={dur - a} />);
    }
  });
  return <AbsoluteFill style={{ overflow: 'hidden', ...style }}>{pedacos}</AbsoluteFill>;
};

// Janela em forma da estrela do logo: o que estiver dentro só aparece no desenho da explosão.
export const Janela = ({ tam, cx, cy, children, style }) => (
  <div style={{
    position: 'absolute', left: cx - tam / 2, top: cy - tam / 2, width: tam, height: tam,
    WebkitMaskImage: `url(${staticFile('estrela-mascara.png')})`, maskImage: `url(${staticFile('estrela-mascara.png')})`,
    WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center', maskPosition: 'center', overflow: 'hidden', ...style,
  }}>{children}</div>
);

// Estrela sólida (a explosão do logo), em qualquer cor ou degradê.
export const Estrela = ({ tam, cx, cy, fundo, style }) => (
  <Janela tam={tam} cx={cx} cy={cy} style={style}>
    <div style={{ position: 'absolute', inset: 0, background: fundo }} />
  </Janela>
);

// Retícula de quadrinho por cima de tudo: pontos que crescem com `forca` (0 a 1).
export const Reticula = ({ cor = 'rgba(0,0,0,.55)', passo = 12, forca = 0.5, style }) => {
  const r = (0.12 + forca * 0.33) * 100;
  return (
    <AbsoluteFill style={{
      backgroundImage: `radial-gradient(circle, ${cor} ${r.toFixed(1)}%, transparent ${(r + 1.5).toFixed(1)}%)`,
      backgroundSize: `${passo}px ${passo}px`, pointerEvents: 'none', ...style,
    }} />
  );
};

// Onda de choque: anel que nasce no ponto e abre até `raio`.
export const Onda = ({ cx, cy, raio, t, cor = COR.papel, espessura = 0.035 }) => {
  if (t < 0 || t > 1) return null;
  const r = raio * (1 - Math.pow(1 - t, 3));
  return (
    <div style={{
      position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%',
      border: `${Math.max(2, raio * espessura * (1 - t))}px solid ${cor}`, opacity: (1 - t) * 0.9,
    }} />
  );
};

// Ondas no bumbo: uma por batida, a partir do quadro `desde`.
export const OndasNoBumbo = ({ cx, cy, raio, desde = 0, cor, forca = 1 }) => {
  const f = useCurrentFrame();
  if (f < desde) return null;
  const k = Math.floor((f - desde) / BATIDA);
  const ondas = [];
  for (let i = Math.max(0, k - 1); i <= k; i++) {
    const t = (f - desde - i * BATIDA) / (BATIDA * 1.6);
    ondas.push(<Onda key={i} cx={cx} cy={cy} raio={raio * forca} t={t} cor={cor} espessura={0.02} />);
  }
  return <>{ondas}</>;
};

// Raios de quadrinho em volta de um ponto (conic-gradient), girando devagar.
export const Raios = ({ cx, cy, W, H, giro = 0, cor = 'rgba(255,214,10,.16)', n = 36, style }) => (
  <AbsoluteFill style={{
    background: `repeating-conic-gradient(from ${giro}deg at ${cx}px ${cy}px, ${cor} 0deg ${(180 / n).toFixed(2)}deg, transparent ${(180 / n).toFixed(2)}deg ${(360 / n).toFixed(2)}deg)`,
    WebkitMaskImage: `radial-gradient(circle at ${cx}px ${cy}px, transparent 6%, #000 22%, #000 55%, transparent 75%)`,
    maskImage: `radial-gradient(circle at ${cx}px ${cy}px, transparent 6%, #000 22%, #000 55%, transparent 75%)`,
    ...style,
  }} />
);

// Estilhaços que voam do centro da explosão. `t` de 0 a 1 desde o estouro.
export const Estilhacos = ({ cx, cy, alcance, t, n = 34, semente = 'imp' }) => {
  if (t <= 0 || t >= 1) return null;
  const cores = [COR.fogo, COR.ouro, COR.fita, COR.papel, COR.tinta];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ang = random(`${semente}a${i}`) * Math.PI * 2;
        const vel = 0.35 + random(`${semente}v${i}`) * 0.65;
        const d = alcance * vel * (1 - Math.pow(1 - t, 2.4));
        const tam = alcance * (0.012 + random(`${semente}s${i}`) * 0.03);
        return (
          <div key={i} style={{
            position: 'absolute', left: cx + Math.cos(ang) * d - tam / 2, top: cy + Math.sin(ang) * d - tam / 2 + t * t * alcance * 0.08,
            width: tam, height: tam * 0.7, background: cores[i % cores.length],
            clipPath: 'polygon(50% 0%, 100% 100%, 0% 80%)', rotate: `${(random(`${semente}r${i}`) * 720 * t).toFixed(1)}deg`,
            opacity: 1 - t * t,
          }} />
        );
      })}
    </>
  );
};

// Fita de isolamento "IMPACT GROOVE" (a da foto 3 do press kit), correndo na diagonal.
export const Fita = ({ W, H, y, giro, corre = 0, alto, texto = 'IMPACT GROOVE', cor = COR.fita, tinta = COR.tinta, style }) => {
  const largura = Math.hypot(W, H) * 1.5;
  const item = `${texto}  ▲  `;
  return (
    <div style={{
      position: 'absolute', left: (W - largura) / 2, top: y - alto / 2, width: largura, height: alto,
      background: cor, rotate: `${giro}deg`, overflow: 'hidden', display: 'flex', alignItems: 'center',
      boxShadow: '0 0.6vh 0 rgba(0,0,0,.35)', ...style,
    }}>
      <div style={{
        whiteSpace: 'nowrap', fontFamily: 'Archivo', fontWeight: 900, fontStretch: '72%', fontSize: alto * 0.62,
        color: tinta, letterSpacing: '0.02em', translate: `${(-corre % (alto * 6.6)).toFixed(1)}px 0px`, lineHeight: 1,
      }}>{item.repeat(Math.ceil(largura / (alto * 5)) + 2)}</div>
    </div>
  );
};

// Logo inteiro ou só algumas peças (recorte por clip-path), com a estrela no lugar certo.
export const Logo = ({ largura, x, y, peca, style }) => (
  <Img src={staticFile('logo-branco.png')} style={{
    position: 'absolute', width: largura, height: largura * LOGO_PROP, left: x, top: y,
    clipPath: peca ? PECAS[peca] : undefined, ...style,
  }} />
);
export const focoDoLogo = (largura, x, y) => ({ fx: x + largura * FOCO.x, fy: y + largura * LOGO_PROP * FOCO.y });

// Tremor de câmera: deslocamento que cai depressa depois de cada impacto.
export const tremor = (f, desde, forca, semente = 't') => {
  const t = f - desde;
  if (t < 0) return { x: 0, y: 0 };
  const caida = Math.exp(-t / 5);
  return {
    x: (random(`${semente}x${Math.floor(f)}`) - 0.5) * 2 * forca * caida,
    y: (random(`${semente}y${Math.floor(f)}`) - 0.5) * 2 * forca * caida,
  };
};

export const usaBumbo = () => bumbo(useCurrentFrame());
