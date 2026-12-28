import { useLayoutEffect, useRef } from 'react';
import { useVideoConfig } from 'remotion';
import { orbitas } from './orbitas.gerado';
export const Orbitas = ({ v, style, ...op }) => {
  const r = useRef(null);
  const { width: W, height: H } = useVideoConfig();
  useLayoutEffect(() => { const c = r.current.getContext('2d'); c.clearRect(0, 0, W, H); orbitas(c, W, H, v, op); });
  return <canvas ref={r} width={W} height={H} style={{ position: 'absolute', inset: 0, ...style }} />;
};
