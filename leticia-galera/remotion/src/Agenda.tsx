import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Atmos} from './Atmos';
import {Mark} from './Mark';
import {Big, Eyebrow, Icon, Rise, SERVICOS} from './ui';
import {C, CONTATO, sans, serif} from './brand';

export type AgendaProps = {mes: string; preco: string; nota: string};

export const Agenda: React.FC<AgendaProps> = ({mes, preco, nota}) => {
  const f = useCurrentFrame();
  return (
    <Atmos glowY="20%">
      <Audio src={staticFile('ambient.mp3')} volume={(fr) => interpolate(fr, [0, 20, 280, 300], [0, 0.8, 0.8, 0], {extrapolateRight: 'clamp'})} />
      <AbsoluteFill style={{padding: '170px 90px', alignItems: 'center'}}>
        <Mark size={150} progress={interpolate(f, [0, 50], [0, 1], {extrapolateRight: 'clamp'})} breath={f / 22} />
        <Rise from={20} style={{marginTop: 60, textAlign: 'center'}}><Eyebrow>{mes}</Eyebrow></Rise>
        <Rise from={30} style={{textAlign: 'center', marginTop: 20}}><Big size={150}>Agenda</Big><Big size={150} italic color={C.mel}>aberta</Big></Rise>
        <div style={{display: 'flex', gap: 30, marginTop: 90, width: '100%'}}>
          {SERVICOS.map((s, i) => (
            <Rise key={s.k} from={55 + i * 10} style={{flex: 1}}>
              <div style={{border: `1.5px solid ${C.mel}55`, borderRadius: 300, padding: '60px 10px 50px', textAlign: 'center', background: `${C.vinho}66`}}>
                <Icon kind={s.k} size={84} />
                <div style={{fontFamily: serif, fontWeight: 300, fontSize: 36, color: C.linho, marginTop: 20, lineHeight: 1.15}}>{s.t.split(' ').map((w) => <div key={w}>{w}</div>)}</div>
              </div>
            </Rise>
          ))}
        </div>
        <Rise from={95} style={{marginTop: 90, textAlign: 'center'}}>
          <div style={{fontFamily: sans, color: C.linho, fontSize: 32, letterSpacing: 2}}>{nota}</div>
          {preco && <div style={{fontFamily: serif, fontWeight: 300, color: C.mel, fontSize: 130, marginTop: 20}}>{preco}</div>}
        </Rise>
        <Rise from={115} style={{position: 'absolute', bottom: 190, textAlign: 'center'}}>
          <div style={{display: 'inline-block', fontFamily: sans, fontWeight: 600, fontSize: 34, color: C.noite, background: C.mel, borderRadius: 999, padding: '24px 56px'}}>WhatsApp {CONTATO.whatsapp}</div>
          <div style={{fontFamily: sans, fontSize: 26, color: C.linho, opacity: 0.7, marginTop: 28, letterSpacing: 2}}>{CONTATO.local}</div>
        </Rise>
      </AbsoluteFill>
    </Atmos>
  );
};
