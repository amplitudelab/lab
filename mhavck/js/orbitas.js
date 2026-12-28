// O fundo da marca: o arco do logo repetido em linhas finas, cada uma um pouco atrasada em relação à
// anterior. A mesma função desenha no site e nos vídeos do Remotion.
// v: fase de 0 a 1 (fecha o ciclo) · nasce: 0 a 1, quantas linhas já apareceram · pulso: 0 a 1, o bumbo.
export function orbitas(ctx, W, H, v, { linhas = 34, nasce = 1, pulso = 0, forca = 1, cor = '241,240,236', cx = 0.5, cy = 0.5, escala = 1 } = {}) {
  const a = v * Math.PI * 2, X = W * cx, Y = H * cy;
  const S = Math.max(W, H * 0.95) * 0.62 * escala, passos = 150;
  ctx.lineWidth = Math.max(1, Math.max(W, H) / 1500);
  ctx.lineCap = 'round';
  for (let i = 0; i < linhas; i++) {
    const u = i / (linhas - 1);
    const ap = Math.min(1, Math.max(0, nasce * 1.6 - u * 0.6));
    if (ap <= 0) continue;
    const giro = -0.2 + 0.26 * Math.sin(a + u * 2.6);
    const rx = S * (0.34 + 0.78 * u), ry = S * (0.05 + 0.34 * u) * (1 + 0.22 * Math.sin(a + u * 5.2));
    // cada linha é uma trajetória: acende numa ponta e some na outra
    const g = ctx.createConicGradient(a * (i % 2 ? 1 : 2) + u * 4.4, X, Y);
    const m = (0.1 + 0.34 * Math.pow(Math.sin(Math.PI * ((u * 1.5 + v * 2) % 1)), 2)) * forca * (1 + pulso * 0.5) * ap;
    g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(0.42, `rgba(${cor},${m * 0.28})`);
    g.addColorStop(0.72, `rgba(${cor},${Math.min(1, m * 1.7)})`); g.addColorStop(0.8, `rgba(${cor},0)`); g.addColorStop(1, `rgba(${cor},0)`);
    ctx.strokeStyle = g;
    ctx.beginPath();
    const c = Math.cos(giro), s = Math.sin(giro);
    for (let k = 0; k <= passos; k++) {
      const t = (k / passos) * Math.PI * 2;
      const r = 1 + 0.045 * Math.sin(2 * t + a + u * 4) + 0.02 * Math.sin(3 * t - a * 2 + u * 7);
      const x = Math.cos(t) * rx * r, y = Math.sin(t) * ry * r;
      ctx[k ? 'lineTo' : 'moveTo'](X + x * c - y * s, Y + x * s + y * c);
    }
    ctx.stroke();
  }
}
