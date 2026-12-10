import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {Atmos} from './Atmos';
import {Mark} from './Mark';
import {Wordmark} from './ui';
import {C} from './brand';

export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame();
  const progress = interpolate(f, [10, 100], [0, 1], {extrapolateRight: 'clamp'});
  const lift = interpolate(f, [95, 135], [0, -60], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 1, 0.36, 1)});
  const light = interpolate(f, [0, 60], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <Atmos intensity={light} glowY="42%">
      <Audio src={staticFile('ambient.mp3')} volume={(fr) => interpolate(fr, [0, 20, 160, 180], [0, 0.8, 0.8, 0], {extrapolateRight: 'clamp'})} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{transform: `translateY(${lift}px)`}}>
          <Mark size={300} progress={progress} breath={f / 22} stroke={3.4} />
        </div>
        <div style={{position: 'absolute', top: 700}}>
          <Wordmark scale={0.8} from={110} />
        </div>
      </AbsoluteFill>
    </Atmos>
  );
};
