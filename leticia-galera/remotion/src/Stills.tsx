import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Atmos, Grain} from './Atmos';
import {Mark} from './Mark';
import {Big, Eyebrow, Icon, SERVICOS, Wordmark} from './ui';
import {C, CONTATO, sans, serif, serifItalic} from './brand';

export const PostCapa: React.FC = () => (
  <Atmos glowY="38%">
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{marginTop: -120}}><Mark size={300} /></div>
      <div style={{marginTop: 60}}><Wordmark scale={0.85} from={-100} /></div>
    </AbsoluteFill>
  </Atmos>
);

export const PostFrase: React.FC<{frase: string; destaque: string}> = ({frase, destaque}) => (
  <AbsoluteFill style={{background: C.linho, padding: 110, justifyContent: 'space-between'}}>
    <Mark size={90} color={C.brasa} sun={C.ambar} glow={false} stroke={4} />
    <div style={{fontFamily: serif, fontWeight: 300, fontSize: 108, lineHeight: 1.05, color: C.vinho, letterSpacing: -2}}>
      {frase} <span style={{fontFamily: serifItalic, fontStyle: "italic", color: C.brasa}}>{destaque}</span>
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: sans, fontSize: 24, letterSpacing: 4, color: C.vinho, textTransform: 'uppercase'}}>
      <span>Letícia Galera</span><span>Massoterapia Humanizada</span>
    </div>
    <Grain />
  </AbsoluteFill>
);

export const PostFoto: React.FC = () => (
  <AbsoluteFill style={{background: C.noite}}>
    <Img src={staticFile('sala.webp')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '40% 30%'}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, transparent 45%, ${C.noite}f0 92%)`}} />
    <AbsoluteFill style={{justifyContent: 'flex-end', padding: 90}}>
      <Eyebrow>A sala âmbar</Eyebrow>
      <div style={{marginTop: 24}}><Big size={92}>Aqui, a luz é baixa <span style={{fontFamily: serifItalic, fontStyle: "italic", color: C.mel}}>e o cuidado é inteiro.</span></Big></div>
    </AbsoluteFill>
    <Grain />
  </AbsoluteFill>
);

export const PostServicos: React.FC = () => (
  <Atmos glowY="10%">
    <AbsoluteFill style={{padding: '110px 90px'}}>
      <Eyebrow>Método TopCorpus · Sessão de 1h</Eyebrow>
      <div style={{marginTop: 30}}><Big size={110}>Três rituais, <span style={{fontFamily: serifItalic, fontStyle: "italic", color: C.mel}}>um só cuidado.</span></Big></div>
      <div style={{marginTop: 60}}>
        {SERVICOS.map((s) => (
          <div key={s.k} style={{display: 'flex', alignItems: 'center', gap: 36, padding: '34px 0', borderTop: `1.5px solid ${C.mel}44`}}>
            <Icon kind={s.k} size={84} />
            <div>
              <div style={{fontFamily: serif, fontWeight: 300, fontSize: 52, color: C.linho}}>{s.t}</div>
              <div style={{fontFamily: sans, fontSize: 26, color: C.mel, marginTop: 6}}>{s.d}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', bottom: 100, left: 90, fontFamily: sans, fontSize: 26, color: C.linho, opacity: 0.8, letterSpacing: 2}}>Agende pelo WhatsApp {CONTATO.whatsapp}</div>
    </AbsoluteFill>
  </Atmos>
);

const DEST = {
  drenagem: {label: 'Drenagem', icon: 'drenagem'},
  relaxante: {label: 'Relaxante', icon: 'relaxante'},
  terapeutica: {label: 'Terapêutica', icon: 'terapeutica'},
  agenda: {label: 'Agenda', icon: 'mark'},
  sobre: {label: 'Sobre', icon: 'mark'},
} as const;

export const Destaque: React.FC<{tipo: keyof typeof DEST}> = ({tipo}) => {
  const d = DEST[tipo];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${C.brasa} 0%, ${C.vinho} 55%, ${C.noite} 100%)`, alignItems: 'center', justifyContent: 'center'}}>
      {d.icon === 'mark' ? <Mark size={300} /> : <Icon kind={d.icon} size={380} color={C.linho} />}
    </AbsoluteFill>
  );
};

export const CartaoFrente: React.FC = () => (
  <Atmos glowX="30%" glowY="50%">
    <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 100px', gap: 70}}>
      <Mark size={190} />
      <div>
        <div style={{fontFamily: serif, fontWeight: 300, fontSize: 84, color: C.linho, lineHeight: 1}}>Letícia <span style={{fontFamily: serifItalic, fontStyle: "italic"}}>Galera</span></div>
        <div style={{fontFamily: sans, fontSize: 20, letterSpacing: 8, color: C.mel, marginTop: 22}}>MASSOTERAPIA HUMANIZADA</div>
      </div>
    </AbsoluteFill>
  </Atmos>
);

export const CartaoVerso: React.FC = () => (
  <AbsoluteFill style={{background: C.linho, padding: 90, justifyContent: 'space-between'}}>
    <div style={{fontFamily: serifItalic, fontStyle: "italic", fontWeight: 300, fontSize: 54, color: C.brasa}}>Drena · Relaxa · Alivia</div>
    <div style={{fontFamily: sans, fontSize: 28, color: C.vinho, lineHeight: 1.8}}>
      <div>WhatsApp {CONTATO.whatsapp}</div>
      <div>{CONTATO.instagram}</div>
      <div>{CONTATO.local}</div>
    </div>
    <Grain />
  </AbsoluteFill>
);

export const OG: React.FC = () => (
  <AbsoluteFill style={{background: C.noite}}>
    <Img src={staticFile('sala.webp')} style={{position: 'absolute', right: 0, width: 560, height: '100%', objectFit: 'cover', objectPosition: '40% 30%'}} />
    <AbsoluteFill style={{background: `linear-gradient(90deg, ${C.noite} 48%, ${C.noite}00 75%)`}} />
    <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', padding: '0 80px', gap: 50}}>
      <Mark size={150} />
      <div>
        <div style={{fontFamily: serif, fontWeight: 300, fontSize: 76, color: C.linho, lineHeight: 1}}>Letícia <span style={{fontFamily: serifItalic, fontStyle: 'italic'}}>Galera</span></div>
        <div style={{fontFamily: sans, fontSize: 20, letterSpacing: 7, color: C.mel, marginTop: 20}}>MASSOTERAPIA HUMANIZADA</div>
        <div style={{fontFamily: sans, fontSize: 24, color: C.linho, opacity: .75, marginTop: 30}}>Drena · Relaxa · Alivia — Zona Leste, SP</div>
      </div>
    </AbsoluteFill>
    <Grain />
  </AbsoluteFill>
);
