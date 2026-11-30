import React from 'react';
// Modelos de post para o feed (1080 x 1350). Textos tirados das legendas da própria Moriá.
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { COR, Espinha, Monograma, SANS, SERIFA } from './marca';

const Assinatura = ({ cor = COR.linho }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
    <Monograma largura={44} id={'ass' + cor.slice(1)} />
    <div style={{ fontFamily: SERIFA, fontWeight: 600, fontSize: 34, letterSpacing: '0.08em', color: cor }}>MORIÁ</div>
    <div style={{ fontFamily: SANS, fontSize: 18, letterSpacing: '0.5em', color: COR.latao, marginLeft: 4 }}>PISOS</div>
  </div>
);

// 1. Obra entregue: foto grande, faixa de linho com a ficha.
export const PostObra = ({ foto = 'apto-nobile.webp', titulo = 'Vinílico Ruffino 2 mm', detalhe = 'Coleção Nobre · apartamento entregue' }) => (
  <AbsoluteFill style={{ background: COR.linho }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1010, overflow: 'hidden' }}>
      <Img src={staticFile('fotos/' + foto)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', top: 44, left: 48 }}>
        <div style={{ background: 'rgba(26,20,16,.72)', padding: '14px 22px', borderRadius: 2 }}>
          <Assinatura />
        </div>
      </div>
    </div>
    <div style={{ position: 'absolute', left: 64, right: 64, bottom: 64, height: 236, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: '0.42em', color: '#9C7A4E' }}>OBRA ENTREGUE</div>
        <div style={{ fontFamily: SERIFA, fontWeight: 600, fontSize: 76, lineHeight: 1.05, color: COR.nogueira, marginTop: 18 }}>{titulo}</div>
        <div style={{ fontFamily: SANS, fontSize: 28, color: COR.cinza, marginTop: 12 }}>{detalhe}</div>
      </div>
      <div style={{ fontFamily: SERIFA, fontStyle: 'italic', fontSize: 34, color: '#9C7A4E', textAlign: 'right', lineHeight: 1.2 }}>
        desde
        <br />
        2012
      </div>
    </div>
  </AbsoluteFill>
);

// 2. Dica: vinílico ou laminado?
const Coluna = ({ titulo, itens, escuro }) => (
  <div style={{ flex: 1, padding: '56px 48px', background: escuro ? COR.nogueira : 'rgba(255,255,255,.55)', color: escuro ? COR.linho : COR.nogueira }}>
    <div style={{ fontFamily: SERIFA, fontWeight: 600, fontSize: 64 }}>{titulo}</div>
    <div style={{ height: 2, width: 70, background: COR.latao, margin: '24px 0 30px' }} />
    {itens.map((t) => (
      <div key={t} style={{ fontFamily: SANS, fontSize: 29, lineHeight: 1.35, marginBottom: 22, color: escuro ? COR.areia : '#4A3A2E' }}>
        {t}
      </div>
    ))}
  </div>
);
export const PostDica = () => (
  <AbsoluteFill style={{ background: COR.linho, padding: 64 }}>
    <Espinha cor={COR.carvalho} opacidade={0.08} tam={54} />
    <div style={{ position: 'relative' }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: '0.42em', color: '#9C7A4E' }}>GUIA MORIÁ</div>
      <div style={{ fontFamily: SERIFA, fontWeight: 600, fontSize: 104, lineHeight: 0.98, color: COR.nogueira, marginTop: 20 }}>
        Vinílico
        <span style={{ fontStyle: 'italic', fontWeight: 500, color: '#9C7A4E' }}> ou </span>
        laminado?
      </div>
    </div>
    <div style={{ position: 'relative', display: 'flex', marginTop: 56, height: 760 }}>
      <Coluna titulo="Laminado" itens={['Visual acolhedor da madeira', 'Ótimo para sala, quarto e escritório', 'Instalação clicada, sem cola']} />
      <Coluna escuro titulo="Vinílico" itens={['Conforto ao caminhar e conforto acústico', 'Colado 2 mm ou clicado', 'Vai bem em casa, academia e comércio']} />
    </div>
    <div style={{ position: 'absolute', left: 64, right: 64, bottom: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Assinatura cor={COR.nogueira} />
      <div style={{ fontFamily: SANS, fontSize: 24, color: COR.cinza, letterSpacing: '0.06em' }}>Arraste para o lado →</div>
    </div>
  </AbsoluteFill>
);

// 3. Marca parceira: Quick-Step.
export const PostQuickStep = () => (
  <AbsoluteFill style={{ background: COR.breu }}>
    <Img src={staticFile('fotos/sala-painel.webp')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55 }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(26,20,16,.2) 0%, rgba(26,20,16,.55) 45%, rgba(26,20,16,.95) 100%)' }} />
    <div style={{ position: 'absolute', top: 64, left: 64 }}>
      <Assinatura />
    </div>
    <div style={{ position: 'absolute', left: 64, right: 64, bottom: 90 }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, letterSpacing: '0.42em', color: COR.latao }}>LAMINADO QUICK-STEP</div>
      <div style={{ fontFamily: SERIFA, fontWeight: 600, fontSize: 112, lineHeight: 0.98, color: COR.linho, marginTop: 24 }}>
        Resistente
        <br />
        <span style={{ fontStyle: 'italic', fontWeight: 500 }}>à água.</span>
      </div>
      <div style={{ display: 'flex', gap: 46, marginTop: 52 }}>
        {[
          ['até 25 anos', 'de garantia'],
          ['direto', 'da fábrica'],
          ['representante', 'oficial'],
        ].map(([a, b]) => (
          <div key={a} style={{ borderTop: `2px solid ${COR.latao}`, paddingTop: 20 }}>
            <div style={{ fontFamily: SERIFA, fontWeight: 600, fontSize: 46, color: COR.linho }}>{a}</div>
            <div style={{ fontFamily: SANS, fontSize: 26, color: COR.areia, marginTop: 4 }}>{b}</div>
          </div>
        ))}
      </div>
    </div>
  </AbsoluteFill>
);
