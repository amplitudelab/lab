import { AbsoluteFill } from 'remotion';
import { BarraCores, DiscoAmarelo, LogoPreto, Papel, Registro, Reticula, Slug, Smiley } from './comum';
import { COR } from './ritmo';

// Imagem para redes (1200 × 630): a capa do almanaque.
export const Compartilhar = () => {
  const W = 1200, H = 630;
  return (
    <AbsoluteFill>
      <Papel />
      <DiscoAmarelo tam={760} raio={270} passo={13} style={{ left: 860 - 380, top: 330 - 380 }} />
      <div style={{ position: 'absolute', left: 640, top: 40, width: 440, height: 590, isolation: 'isolate' }}>
        <Reticula w={440} h={590} fotos={['05']} passo={8} desvio={{ azul: [-4, 2], rosa: [3, -2] }} alinhaY={0.1} />
      </div>
      <Registro x={620} y={60} tam={26} />
      <Registro x={1100} y={60} tam={26} />
      <LogoPreto largura={600} style={{ left: 48, top: 70 }} />
      <div style={{ position: 'absolute', left: 48, top: 226, width: 560, font: `900 78px/0.84 'Anybody'`, fontStretch: '54%', textTransform: 'uppercase', color: COR.preto }}>
        Psytrance<br />without<br />boundaries
      </div>
      <Slug x={50} y={440} tam={15} texto="DJ & Produtor · Belo Horizonte · Brasil" />
      <BarraCores x={50} y={490} lado={30} />
      <Smiley tam={120} style={{ left: 1040, top: 470, filter: `drop-shadow(5px 5px 0 ${COR.rosa})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 10, background: COR.preto, width: W }} />
    </AbsoluteFill>
  );
};
