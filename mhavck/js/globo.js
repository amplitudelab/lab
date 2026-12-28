// O globo espelhado: cada face mostra um dos 38 vídeos (um mosaico só, globo.mp4). Prata por padrão;
// a face sob o dedo ou o ponteiro acende na cor original. Atrás, as faces jogam pontos de luz na sala.
const COLS = 8, LINS = 5, CLIPES = 38, ANEIS = 11, RAIO = 1, CAM = 3.6;

const VS = `attribute vec3 p,n;attribute vec2 uv;attribute vec3 c;uniform mat3 R;uniform vec2 esc;uniform float zoom;uniform vec2 mira;
varying vec2 vuv;varying vec3 vn;varying float luz;
void main(){vec3 q=R*p*zoom;vec3 k=R*c*zoom;float w=${CAM.toFixed(1)}-q.z;gl_Position=vec4(q.xy*esc,(q.z*-.1)*w,w);
vec2 s=k.xy*esc/(${CAM.toFixed(1)}-k.z);luz=smoothstep(.17,.05,length((s-mira)/esc)*2.6)*step(0.,k.z);vuv=uv;vn=R*n;}`;
const FS = `precision mediump float;uniform sampler2D t;uniform float pulso;varying vec2 vuv;varying vec3 vn;varying float luz;
void main(){vec3 c=texture2D(t,vuv).rgb;float g=dot(c,vec3(.3,.59,.11));vec3 prata=vec3(pow(g,.85)*1.35);
vec3 n=normalize(vn);vec3 r=reflect(vec3(0.,0.,-1.),n);
float b=pow(max(dot(r,normalize(vec3(-.5,.62,.6))),0.),26.)+.7*pow(max(dot(r,normalize(vec3(.78,.1,.6))),0.),34.);
float f=.22+.95*pow(max(n.z,0.),.8);
vec3 cor=mix(prata,c*1.35,luz)*f+b*(.75+pulso*.5)*(1.-luz*.6);gl_FragColor=vec4(cor,1.);}`;
const VP = `attribute vec3 c;uniform mat3 R;uniform vec2 esc;uniform float px;varying float a;
void main(){vec3 n=R*c;float d=.42-n.z*.62;a=step(n.z,.35)*(.25+.75*fract(sin(dot(c,vec3(12.9,78.2,37.7)))*43758.5));gl_Position=vec4(n.xy/max(d,.2)*1.55*esc*.42,.99,1.);gl_PointSize=px*(.6+.7/max(d,.35));}`;
const FP = `precision mediump float;uniform float pulso;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.95,.94,.92)*smoothstep(.5,.12,d)*a*(.2+pulso*.22),1.);}`;

export function globo(tela, { pulso, escolher, calmo }) {
  const gl = tela.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'default' });
  if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
  const P = prog(VS, FS), Q = prog(VP, FP);
  if (!P || !Q) return null;

  // ---- faces: quadrados tangentes em anéis; vizinhas nunca repetem o mesmo vídeo
  const faces = [], dados = [], centros = [], dphi = Math.PI / (ANEIS + 0.7);
  let id = 0;
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (let l = 0; l < ANEIS; l++) {
    const lat = (l - (ANEIS - 1) / 2) * dphi, n = Math.max(3, Math.round(2 * Math.PI * Math.cos(lat) / dphi));
    for (let k = 0; k < n; k++) {
      const lon = (k + (l % 2) / 2) / n * Math.PI * 2;
      const c = [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
      const x = [Math.cos(lon), 0, -Math.sin(lon)], y = cruz(c, x);
      const v = (id * 7 + l * 3) % CLIPES; id++;
      const h = dphi * 0.475, w = Math.min(h * 1.04, Math.PI * Math.cos(lat) / n * 0.95);
      // inclinação mínima de cada espelho, só para o brilho: é o que faz o globo cintilar
      const j = [Math.sin(id * 12.9) * 0.09, Math.sin(id * 78.2) * 0.09];
      const nn = c.map((e, i) => e + x[i] * j[0] + y[i] * j[1]);
      const cu = v % COLS, cv = Math.floor(v / COLS), e = 0.012, ax = w / h;
      const canto = (sx, sy) => { const u = 0.5 + sx * (0.5 - e) * Math.min(1, ax), t = 0.5 - sy * (0.5 - e); dados.push(...c.map((q, i) => q * RAIO + x[i] * sx * w + y[i] * sy * h), ...nn, (cu + u) / COLS, (cv + t) / LINS, ...c); };
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) canto(sx, sy);
      faces.push({ c, v }); centros.push(...c);
    }
  }
  const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const B = buf(dados), C = buf(centros), U = (p, n) => gl.getUniformLocation(p, n);
  const u = { R: U(P, 'R'), esc: U(P, 'esc'), zoom: U(P, 'zoom'), mira: U(P, 'mira'), pulso: U(P, 'pulso') }, w = { R: U(Q, 'R'), esc: U(Q, 'esc'), px: U(Q, 'px'), pulso: U(Q, 'pulso') };

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([24, 24, 24]));
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const poe = (f) => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, f); };
  const capa = new Image(); capa.onload = () => { if (ultimo < 0) { poe(capa); if (calmo) quadro(0, true); } }; capa.src = document.body.dataset.base + 'assets/img/globo.webp';
  const pequeno = innerWidth < 760;
  const video = document.createElement('video');
  Object.assign(video, { muted: true, loop: true, playsInline: true, preload: 'none', src: pequeno ? tela.dataset.videoM : tela.dataset.video });
  let ultimo = -1;

  // ---- giro
  let yaw = 0.4, pit = 0.12, vy = 0, vp = 0, arrasta = null, andou = 0, mira = [9, 9], W = 0, H = 0, visto = false, ant = 0, R = [];
  const LX = () => (W > 760 && W / H > 1.25 ? 0.16 : 0); // na tela larga o globo dá espaço para o texto
  const gira = () => { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pit), d = Math.sin(pit); R = [a, d * b, -c * b, 0, c, d, b, -d * a, c * a]; };
  const escala = () => { const k = 3.05 * Math.min(1, (W / H) * (LX() ? 0.64 : 0.98)); return [k * H / W, k]; };
  const acha = () => { const e = escala(); let m = null, md = 0.34; for (const f of faces) { const [x, y, z] = f.c, X = R[0] * x + R[3] * y + R[6] * z, Y = R[1] * x + R[4] * y + R[7] * z, Z = R[2] * x + R[5] * y + R[8] * z; if (Z < 0.25) continue; const s = CAM - Z, d = Math.hypot(X / s - mira[0] / e[0], Y / s - mira[1] / e[1]) * 2.6; if (d < md) { md = d; m = f; } } return md < 0.2 ? m : null; };
  const ponto = (ev) => { const r = tela.getBoundingClientRect(); mira = [((ev.clientX - r.left) / r.width * 2 - 1) - LX() * 2, 1 - (ev.clientY - r.top) / r.height * 2]; };
  tela.addEventListener('pointerdown', (ev) => { arrasta = [ev.clientX, ev.clientY]; andou = 0; vy = vp = 0; ponto(ev); if (ev.pointerType === 'mouse') tela.setPointerCapture(ev.pointerId); });
  tela.addEventListener('pointermove', (ev) => {
    ponto(ev);
    if (arrasta) { const dx = ev.clientX - arrasta[0], dy = ev.clientY - arrasta[1]; andou += Math.abs(dx) + Math.abs(dy); vy = dx * 0.0052; yaw += vy; if (ev.pointerType === 'mouse') { vp = dy * 0.004; pit = Math.max(-0.7, Math.min(0.7, pit + vp)); } arrasta = [ev.clientX, ev.clientY]; tela.classList.toggle('gira', andou > 6); }
    else tela.classList.toggle('mira', !!acha());
    if (calmo) quadro(0, true);
  });
  const solta = (ev) => { arrasta = null; tela.classList.remove('gira'); if (ev.pointerType !== 'mouse') mira = [9, 9]; };
  // abre no click, não no pointerup: no toque, o click que vem depois cairia no visor recém-aberto e o fecharia
  tela.addEventListener('click', (ev) => { if (andou >= 8) return; ponto(ev); gira(); const f = acha(); mira = [9, 9]; if (f) escolher(f.v + 1); });
  tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
  tela.addEventListener('pointerleave', () => { if (!arrasta) mira = [9, 9]; });

  const mede = () => { const d = Math.min(devicePixelRatio || 1, pequeno ? 2 : 1.5); W = tela.clientWidth; H = tela.clientHeight; tela.width = W * d; tela.height = H * d; gira(); if (calmo) quadro(0, true); };
  function quadro(t, uma) {
    if (!uma) { if (!visto) return; requestAnimationFrame(quadro); }
    const dt = Math.min(0.05, (t - ant) / 1000 || 0); ant = t;
    if (!arrasta && !calmo) { yaw += vy + dt * 0.16; pit += vp + (0.12 - pit) * 0.006; vy *= 0.95; vp *= 0.92; }
    gira();
    if (video.readyState > 1 && video.currentTime !== ultimo) { ultimo = video.currentTime; poe(video); }
    const k = pulso(), e = escala(), desl = Math.round(LX() * tela.width);
    gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0.02, 0.02, 0.02, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.viewport(desl, 0, tela.width, tela.height);
    gl.useProgram(Q); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindBuffer(gl.ARRAY_BUFFER, C); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    const ac = gl.getAttribLocation(Q, 'c'); gl.enableVertexAttribArray(ac); gl.vertexAttribPointer(ac, 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix3fv(w.R, false, R); gl.uniform2f(w.esc, H / W * 1.6, 1.6); gl.uniform1f(w.px, tela.height / 62); gl.uniform1f(w.pulso, k);
    gl.drawArrays(gl.POINTS, 0, faces.length);
    gl.useProgram(P); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.disableVertexAttribArray(ac);
    gl.bindBuffer(gl.ARRAY_BUFFER, B);
    [['p', 3, 0], ['n', 3, 12], ['uv', 2, 24], ['c', 3, 32]].forEach(([n, s, o]) => { const a = gl.getAttribLocation(P, n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, s, gl.FLOAT, false, 44, o); });
    gl.uniformMatrix3fv(u.R, false, R); gl.uniform2fv(u.esc, e); gl.uniform1f(u.zoom, 1 + k * 0.012); gl.uniform2fv(u.mira, mira); gl.uniform1f(u.pulso, k);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLES, 0, faces.length * 6);
  }
  new ResizeObserver(mede).observe(tela);
  let parado = false;
  const anda = () => { if (visto && !parado && !calmo) { video.play().catch(() => {}); requestAnimationFrame((t) => { ant = t; quadro(t); }); } else video.pause(); };
  new IntersectionObserver(([x]) => { const v = x.isIntersecting; if (v === visto) return; visto = v; anda(); }, { rootMargin: '10%' }).observe(tela);
  return { parar(p) { parado = p; if (p) video.pause(); else if (visto && !calmo) video.play().catch(() => {}); } };
}
