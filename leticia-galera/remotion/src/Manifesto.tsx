import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame, Easing} from 'remotion';
import {Atmos, Grain} from './Atmos';
import {Mark} from './Mark';
import {Big, Eyebrow, Icon, Rise, SERVICOS, Wordmark} from './ui';
import {C, CONTATO, sans, serif, serifItalic} from './brand';

const fade = (f: number, a: number, b: number, c: number, d: number) =>
  interpolate(f, [a, b, c, d], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Photo: React.FC<{src: string; from: number; to: number; pos?: string}> = ({src, from, to, pos = 'center'}) => {
  const f = useCurrentFrame();
  const o = fade(f, from, from + 25, to - 25, to);
  const z = interpolate(f, [from, to], [1.08, 1.22]);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`, filter: 'saturate(1.15) contrast(1.05)'}} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.noite}cc 0%, transparent 30%, transparent 55%, ${C.noite}f2 88%)`}} />
      <AbsoluteFill style={{background: C.brasa, mixBlendMode: 'soft-light', opacity: 0.35}} />
    </AbsoluteFill>
  );
};

export const Manifesto: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Atmos glowY="35%">
      <Audio src={staticFile('ambient.mp3')} volume={(fr) => interpolate(fr, [0, 30, 510, 540], [0, 0.9, 0.9, 0], {extrapolateRight: 'clamp'})} />

      {/* 1 · Respira */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: fade(f, 0, 1, 80, 100)}}>
        <BreathOrb />
        <div style={{position: 'absolute', top: 1260, textAlign: 'center'}}>
          <Rise from={12}><Big size={120} italic>respira.</Big></Rise>
          <Rise from={34}><div style={{fontFamily: sans, color: C.mel, fontSize: 30, letterSpacing: 6, marginTop: 24}}>A LUZ ESTÁ ACESA PRA VOCÊ</div></Rise>
        </div>
      </AbsoluteFill>

      {/* 2 · Drena Relaxa Alivia */}
      <Photo src="sala.webp" from={90} to={230} pos="40% 30%" />
      <Sequence from={90} durationInFrames={140} layout="none">
        <AbsoluteFill style={{justifyContent: 'flex-end', padding: '0 90px 260px'}}>
          <Rise from={20} out={110}><Big size={170}>Drena.</Big></Rise>
          <Rise from={38} out={110}><Big size={170} italic color={C.mel}>Relaxa.</Big></Rise>
          <Rise from={56} out={110}><Big size={170}>Alivia.</Big></Rise>
        </AbsoluteFill>
      </Sequence>

      {/* 3 · Humanizada */}
      <Photo src="sessao.webp" from={215} to={345} pos="50% 40%" />
      <Sequence from={215} durationInFrames={130} layout="none">
        <AbsoluteFill style={{justifyContent: 'flex-end', padding: '0 90px 250px'}}>
          <Rise from={25} out={100}><Eyebrow>Método TopCorpus</Eyebrow></Rise>
          <Rise from={38} out={100}><div style={{marginTop: 26}}><Big size={104}>Massagem <span style={{fontFamily: serifItalic, fontStyle: "italic", color: C.mel}}>humanizada</span>, no ritmo do seu corpo.</Big></div></Rise>
        </AbsoluteFill>
      </Sequence>

      {/* 4 · Serviços */}
      <Sequence from={340} durationInFrames={120} layout="none">
        <AbsoluteFill style={{justifyContent: 'center', padding: '0 90px', opacity: fade(f - 340, 0, 15, 100, 120)}}>
          <Rise from={5}><Eyebrow>Rituais</Eyebrow></Rise>
          <div style={{marginTop: 50}}>
            {SERVICOS.map((s, i) => (
              <Rise key={s.k} from={18 + i * 14}>
                <div style={{display: 'flex', alignItems: 'center', gap: 40, padding: '46px 0', borderTop: `1.5px solid ${C.mel}44`}}>
                  <Icon kind={s.k} size={104} />
                  <div>
                    <div style={{fontFamily: serif, fontWeight: 300, fontSize: 64, color: C.linho}}>{s.t}</div>
                    <div style={{fontFamily: sans, fontSize: 30, color: C.mel, marginTop: 8}}>{s.d}</div>
                  </div>
                </div>
              </Rise>
            ))}
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* 5 · Assinatura */}
      <Sequence from={450} durationInFrames={90} layout="none">
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: interpolate(f - 450, [0, 15], [0, 1], {extrapolateRight: 'clamp'})}}>
          <div style={{marginTop: -220}}><Mark size={260} progress={interpolate(f - 450, [0, 55], [0, 1], {extrapolateRight: 'clamp'})} breath={f / 22} /></div>
          <div style={{marginTop: 70}}><Wordmark scale={0.85} from={30} /></div>
          <Rise from={45} style={{marginTop: 90, textAlign: 'center'}}>
            <div style={{display: 'inline-block', fontFamily: sans, fontWeight: 600, fontSize: 34, color: C.noite, background: C.mel, borderRadius: 999, padding: '24px 54px', letterSpacing: 1}}>Agende · {CONTATO.whatsapp}</div>
            <div style={{fontFamily: sans, fontSize: 26, color: C.linho, opacity: 0.7, marginTop: 30, letterSpacing: 2}}>{CONTATO.local}</div>
          </Rise>
        </AbsoluteFill>
      </Sequence>
    </Atmos>
  );
};

// Esfera de respiração: inspira 4s / expira 4s
export const BreathOrb: React.FC<{size?: number}> = ({size = 520}) => {
  const f = useCurrentFrame();
  const b = (1 - Math.cos((f / 30) * Math.PI / 4 * 2)) / 2; // 0..1 a cada 8s
  const s = 0.55 + 0.45 * b;
  return (
    <div style={{width: size, height: size, borderRadius: '50%', transform: `scale(${s})`, background: `radial-gradient(circle at 50% 45%, ${C.mel} 0%, ${C.ambar} 30%, ${C.brasa} 60%, transparent 72%)`, filter: 'blur(6px)', boxShadow: `0 0 ${160 * s}px ${C.brasa}`}} />
  );
};
