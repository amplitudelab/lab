// Kay Massucato
// Entrada: segurar acorda a fênix. Enquanto a pessoa segura, toca a subida da faixa (as 8 batidas antes
// do drop), as brasas correm para o desenho da fênix e ela esquenta do cinza ao rosa; soltar pausa e
// esfria. No drop entra a abertura feita no Remotion (remotion/src/Abertura.jsx), presa ao relógio da
// faixa, e ela pousa no primeiro corte do fundo, que roda atrás do site inteiro no mesmo andamento.

const BPM = 142.9;
const BAT = 60 / BPM;
const DROP = 13.436;              // drop dentro de assets/audio/kaybaile.m4a
const ENTRADA = DROP - 8 * BAT;   // a subida que a pessoa segura
const ABERTURA = 16 * BAT;        // duração da abertura (começa no drop)
const LACO = 32 * BAT;            // o fundo: 32 batidas
const FUNDO0 = DROP + ABERTURA;   // instante da faixa em que o fundo começa do zero

const raiz = document.documentElement;
const corpo = document.body;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const celular = matchMedia('(max-width: 860px)').matches || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600);
const emPe = () => innerHeight > innerWidth;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ───────────── Som ─────────────
const som = $('#som');
let ctx = null, ganho = null, analisador = null, freq = null;
let querSom = true;
const t0 = performance.now();

function prepararAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const fonte = ctx.createMediaElementSource(som);
    ganho = ctx.createGain();
    analisador = ctx.createAnalyser();
    analisador.fftSize = 1024;
    analisador.smoothingTimeConstant = 0.5;
    fonte.connect(ganho); ganho.connect(analisador); analisador.connect(ctx.destination);
    freq = new Uint8Array(analisador.frequencyBinCount);
  } catch (e) { ctx = null; }
}
function rampa(alvo, seg) {
  if (!ganho) return;
  const t = ctx.currentTime;
  ganho.gain.cancelScheduledValues(t);
  ganho.gain.setValueAtTime(ganho.gain.value, t);
  ganho.gain.linearRampToValueAtTime(alvo, t + seg);
}
async function tocarSom(desde) {
  prepararAudio();
  if (ctx && ctx.state === 'suspended') await ctx.resume().catch(() => {});
  if (typeof desde === 'number') { try { som.currentTime = desde; } catch (e) { /* sem metadados ainda */ } }
  rampa(1, 0.08);
  try { await som.play(); return true; } catch (e) { return false; }
}
function pausarSom(seg = 0.25) {
  if (som.paused) return;
  if (!ganho) { som.pause(); return; }
  rampa(0, seg);
  const t = som.currentTime;
  setTimeout(() => { if (ganho.gain.value < 0.05 || som.currentTime > t) som.pause(); }, seg * 1000 + 30);
}
const tocando = () => !som.paused && !som.ended;

// Batida atual (com fração): do relógio da faixa quando ela toca; senão do relógio da página.
const batida = () => (tocando() ? som.currentTime / BAT : ((performance.now() - t0) / 1000) / BAT);

// Pulso: a posição na grade diz onde está o bumbo; o grave diz a força (no breakdown quase não pulsa).
let kick = 0, teto = 0.6, media = 0;
function medirKick() {
  if (tocando() && analisador) {
    analisador.getByteFrequencyData(freq);
    const g = (freq[1] + freq[2] + freq[3]) / 765;
    teto = Math.max(g, teto * 0.9995);
    media += (g - media) * 0.08;
    kick = Math.exp(-(batida() % 1) * 6) * lim((media / teto - 0.45) / 0.4);
  } else if (!reduz && !corpo.classList.contains('na-entrada')) {
    kick = Math.exp(-(batida() % 1) * 7) * 0.45;
  } else kick = 0;
  raiz.style.setProperty('--kick', kick.toFixed(3));
}

// ───────────── Vídeos ─────────────
const escolher = (v) => {
  if (emPe() && v.dataset.srcV) return v.dataset.srcV;
  if (v.dataset.srcM && (celular || innerWidth * (devicePixelRatio || 1) < 1700)) return v.dataset.srcM;
  return v.dataset.src;
};
function carregar(v) { if (!v.getAttribute('src')) { v.src = escolher(v); v.preload = 'auto'; } }
function rodar(v) { carregar(v); const p = v.play(); if (p) p.catch(() => {}); }

const fundo = $('#fundo');
if (emPe() && fundo.dataset.posterV) fundo.poster = fundo.dataset.posterV;
let fundoNoTempo = false; // depois da abertura, o fundo anda preso à faixa
function acertarFundo() {
  if (!fundoNoTempo || !tocando() || !fundo.duration) return;
  const alvo = (((som.currentTime - FUNDO0) % LACO) + LACO) % LACO;
  const dif = Math.abs(fundo.currentTime - alvo);
  if (dif > 0.12 && dif < LACO - 0.12) fundo.currentTime = alvo;
}
setInterval(acertarFundo, 1000);

// Véu do fundo: cada seção diz o quanto o fundo escurece (data-veu)
const veus = $$('[data-veu]');
const visto = new Map();
const veuObs = new IntersectionObserver((es) => {
  es.forEach((e) => visto.set(e.target, e.intersectionRect.height));
  const top = veus.reduce((a, el) => ((visto.get(el) || 0) > (visto.get(a) || 0) ? el : a), veus[0]);
  raiz.style.setProperty('--veu', top.dataset.veu);
}, { threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
veus.forEach((el) => veuObs.observe(el));

// ───────────── Entrada: segurar ─────────────
const entrada = $('#entrada');
const alvo = $('#segurar');
const pontos = $$('.entrada__batidas i');
const dica = $('#dica');
const botaoSom = $('#entrada-som');
let segurando = false, concluido = false;
let relogio = 0;           // segundos segurados (quando sem som)
let ultimo = performance.now();
let progresso = 0;

function progressoAtual() {
  if (querSom && tocando()) return lim((som.currentTime - ENTRADA) / (8 * BAT));
  return lim(relogio / (8 * BAT));
}

async function apertar() {
  if (concluido || segurando) return;
  segurando = true;
  entrada.classList.add('segurando');
  dica.textContent = 'segure';
  if (querSom) {
    const desde = progresso > 0 ? ENTRADA + progresso * 8 * BAT : ENTRADA;
    const ok = await tocarSom(desde);
    if (!ok) querSom = false, atualizarBotaoSom();
    if (!segurando) pausarSom(0.15); // soltou antes de o som começar
  }
}
function soltar() {
  if (!segurando || concluido) return;
  segurando = false;
  entrada.classList.remove('segurando', 'tremendo');
  if (progresso > 0.02) dica.textContent = 'não solte';
  if (querSom) pausarSom(0.3);
}

alvo.addEventListener('pointerdown', (e) => {
  if (e.button > 0) return;
  try { alvo.setPointerCapture(e.pointerId); } catch (err) { /* ponteiro sintético */ }
  apertar();
});
alvo.addEventListener('pointerup', soltar);
alvo.addEventListener('pointercancel', soltar);
alvo.addEventListener('lostpointercapture', soltar);
alvo.addEventListener('contextmenu', (e) => e.preventDefault());
alvo.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); apertar(); } });
alvo.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); soltar(); } });
alvo.addEventListener('click', (e) => e.preventDefault());

function atualizarBotaoSom() {
  botaoSom.setAttribute('aria-pressed', String(querSom));
  botaoSom.setAttribute('aria-label', querSom ? 'Som ligado. Tocar para desligar' : 'Som desligado. Tocar para ligar');
}
botaoSom.addEventListener('click', () => {
  querSom = !querSom;
  atualizarBotaoSom();
  if (!querSom) { relogio = progresso * 8 * BAT; pausarSom(0.1); }
});

// Brasas da entrada: sobem devagar, chegam perto do dedo e, segurando, voam para o desenho da fênix.
const tela = $('#brasas');
const g2 = tela.getContext('2d');
const fenix = $('.entrada__fenix');
let L = 0, A = 0, mapa = [], brasas = [], mx = -1e4, my = -1e4;
const CORES = ['#f58ae6', '#f58ae6', '#e24bcb', '#ffffff', '#ffd4f6', '#7fe6ff'];
function medir() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  L = innerWidth; A = innerHeight;
  tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr);
  g2.setTransform(dpr, 0, 0, dpr, 0, 0);
  posicionarAlvos();
}
function posicionarAlvos() {
  if (!mapa.length) return;
  const r = fenix.getBoundingClientRect();
  brasas.forEach((p, i) => {
    const a = mapa[i % mapa.length];
    p.tx = r.left + a[0] * r.width; p.ty = r.top + a[1] * r.height;
  });
}
function criarBrasas(n) {
  brasas = Array.from({ length: n }, () => ({
    x: Math.random() * L, y: Math.random() * A, vx: 0, vy: -(0.15 + Math.random() * 0.5),
    tx: 0, ty: 0, s: 0.7 + Math.random() * 1.6, cor: CORES[(Math.random() * CORES.length) | 0], f: Math.random() * 6.28,
  }));
}
function carregarMapa() {
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas');
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    const passo = celular ? 3 : 2;
    for (let y = 0; y < c.height; y += passo) for (let xx = 0; xx < c.width; xx += passo) {
      const i = (y * c.width + xx) * 4;
      if (d[i + 3] > 140 && d[i] > 150) mapa.push([xx / c.width, y / c.height]);
    }
    mapa.sort(() => Math.random() - 0.5);
    posicionarAlvos();
  };
  im.src = './assets/img/logo-mapa.png';
}
entrada.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; });
entrada.addEventListener('pointerleave', () => { mx = my = -1e4; });

function desenharBrasas(t) {
  g2.clearRect(0, 0, L, A);
  g2.globalCompositeOperation = 'lighter';
  const forma = Math.pow(progresso, 1.6);   // quanto as brasas obedecem ao desenho
  for (const p of brasas) {
    // livre: sobe ondulando; perto do dedo, é puxada e gira em volta
    p.vx += Math.sin(t * 0.0012 + p.f) * 0.01;
    const dx = mx - p.x, dy = my - p.y, d2 = dx * dx + dy * dy;
    if (d2 < 32000) { const k = (1 - d2 / 32000) * 0.12; p.vx += dx * k * 0.02 - dy * k * 0.03; p.vy += dy * k * 0.02 + dx * k * 0.03; }
    p.vx *= 0.96; p.vy = p.vy * 0.96 - 0.012;
    let x = p.x + p.vx, y = p.y + p.vy;
    if (y < -10) { y = A + 10; x = Math.random() * L; }
    if (x < -10) x = L + 10; if (x > L + 10) x = -10;
    p.x = x; p.y = y;
    // segurando: puxa para o desenho
    const fx = x + (p.tx - x) * forma, fy = y + (p.ty - y) * forma;
    if (forma > 0.001) { p.x += (p.tx - p.x) * forma * 0.06; p.y += (p.ty - p.y) * forma * 0.06; }
    g2.globalAlpha = (0.25 + forma * 0.6) * (0.6 + Math.sin(t * 0.004 + p.f) * 0.4);
    g2.fillStyle = p.cor;
    const s = p.s + forma * 0.8;
    g2.fillRect(fx, fy, s, s);
  }
  g2.globalAlpha = 1;
  g2.globalCompositeOperation = 'source-over';
}

function quadroEntrada(t) {
  if (concluido) return;
  const agora = performance.now();
  const dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora; // aba em segundo plano não conta
  if (segurando && !(querSom && tocando())) relogio += dt;
  if (!segurando && !querSom) relogio = Math.max(0, relogio - dt * 0.6); // sem som, esfria ao soltar
  progresso = progressoAtual();
  raiz.style.setProperty('--calor', progresso.toFixed(3));
  const aceso = segurando || progresso > 0 ? Math.floor(progresso * 8 + 0.0001) + (segurando ? 1 : 0) : 0;
  pontos.forEach((p, i) => p.classList.toggle('aceso', i < aceso));
  entrada.classList.toggle('tremendo', segurando && progresso > 0.75);
  if (!reduz) desenharBrasas(t);
  if (progresso >= 1) { concluir(); return; }
  requestAnimationFrame(quadroEntrada);
}

// ───────────── Abertura e passagem ao site ─────────────
const abertura = $('#abertura');
const vAbertura = $('video', abertura);
function prepararAbertura() {
  if (vAbertura.getAttribute('src')) return;
  vAbertura.src = abertura.getAttribute(emPe() ? 'data-src-v' : 'data-src');
  vAbertura.preload = 'auto';
}

function concluir() {
  if (concluido) return;
  concluido = true;
  segurando = false;
  raiz.style.setProperty('--calor', '1');
  if (reduz) { abrirSite(0); return; }
  prepararAbertura();
  abertura.hidden = false;
  corpo.classList.add('entrando');
  const comSom = querSom && tocando();
  if (comSom) rampa(1, 0.05);
  try { vAbertura.currentTime = comSom ? Math.max(0, som.currentTime - DROP) : 0; } catch (e) { /* ainda carregando */ }
  const p = vAbertura.play();
  if (p) p.catch(() => abrirSite(0));
  entrada.classList.add('saiu');
  // a abertura segue o relógio da faixa
  const segue = setInterval(() => {
    if (!comSom || !tocando()) return;
    const alvoT = som.currentTime - DROP;
    if (Math.abs(vAbertura.currentTime - alvoT) > 0.1) vAbertura.currentTime = alvoT;
  }, 400);
  const fim = () => { clearInterval(segue); abrirSite(0.7); };
  vAbertura.addEventListener('ended', fim, { once: true });
  vAbertura.addEventListener('error', fim, { once: true });
  abertura.addEventListener('click', fim, { once: true });
}

let siteAberto = false;
function abrirSite(fade) {
  if (siteAberto) return;
  siteAberto = true;
  concluido = true;
  entrada.classList.add('saiu');
  corpo.classList.remove('na-entrada');
  hud.hidden = false;
  atualizarHud();
  // o fundo começa do zero no fim da abertura (é o mesmo clipe e o mesmo recorte do último quadro dela)
  fundoNoTempo = true;
  try { fundo.currentTime = tocando() ? (((som.currentTime - FUNDO0) % LACO) + LACO) % LACO : 0; } catch (e) { /* */ }
  rodar(fundo);
  requestAnimationFrame(() => corpo.classList.remove('entrando'));
  if (!abertura.hidden) {
    abertura.classList.add('saindo');
    setTimeout(() => { abertura.hidden = true; vAbertura.pause(); vAbertura.removeAttribute('src'); vAbertura.load(); }, fade * 1000 || 10);
  }
  setTimeout(() => entrada.remove(), 800);
}

$('#entrada-pular').addEventListener('click', (e) => { e.preventDefault(); abrirSite(0); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !siteAberto) abrirSite(0); });

// ───────────── HUD ─────────────
const hud = $('#hud');
function atualizarHud() {
  const on = tocando();
  hud.setAttribute('aria-pressed', String(on));
  hud.setAttribute('aria-label', on ? 'Desligar o som' : 'Ligar o som');
  $('#hud-rot').textContent = on ? 'som ligado' : 'ligar o som';
}
hud.addEventListener('click', async () => {
  if (tocando()) { pausarSom(0.2); setTimeout(atualizarHud, 260); return; }
  // volta no tempo certo do fundo, para a música e a imagem continuarem juntas
  const desde = fundoNoTempo && fundo.duration ? FUNDO0 + fundo.currentTime : DROP;
  await tocarSom(desde);
  atualizarHud();
});

// ───────────── Pista ─────────────
const vids = $$('#pista-tela video');
const barras = $$('#pista-barras button');
const palavras = $$('.pista__palavra');
let atual = 0, pistaVisivel = false, ultimoBloco = -1, fixoAte = -1;
function mostrar(i) {
  atual = (i + vids.length) % vids.length;
  vids.forEach((v, k) => {
    v.classList.toggle('ativo', k === atual);
    if (k === atual && pistaVisivel) rodar(v); else if (k !== atual) v.pause();
  });
  if (pistaVisivel) carregar(vids[(atual + 1) % vids.length]);
  barras.forEach((b, k) => { b.setAttribute('aria-selected', String(k === atual)); $('i', b).style.setProperty('--prog', k < atual ? 1 : 0); });
  palavras.forEach((p, k) => p.classList.toggle('ativo', k === atual));
}
barras.forEach((b, k) => b.addEventListener('click', () => { mostrar(k); fixoAte = Math.floor(batida() / 8) + 1; }));
new IntersectionObserver(([e]) => {
  pistaVisivel = e.isIntersecting;
  if (pistaVisivel) { mostrar(atual); fundo.pause(); } else { vids.forEach((v) => v.pause()); if (siteAberto) rodar(fundo); }
}, { threshold: 0.35 }).observe($('#pista'));

// ───────────── Laço principal (pulso, pista) ─────────────
function quadro() {
  medirKick();
  if (pistaVisivel && !reduz) {
    const bt = batida();
    const bloco = Math.floor(bt / 8);
    if (bloco !== ultimoBloco) {
      if (ultimoBloco !== -1 && bloco > fixoAte) mostrar(atual + 1);
      ultimoBloco = bloco;
    }
    $('i', barras[atual]).style.setProperty('--prog', ((bt % 8) / 8).toFixed(3));
  }
  requestAnimationFrame(quadro);
}

// ───────────── Frase palavra por palavra ─────────────
$$('[data-palavras]').forEach((el) => {
  const quebrar = (no) => [...no.childNodes].forEach((c) => {
    if (c.nodeType === 3) {
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        const s = document.createElement('span'); s.className = 'p'; s.textContent = w; frag.appendChild(s);
      });
      c.replaceWith(frag);
    } else if (c.nodeType === 1) quebrar(c);
  });
  quebrar(el);
  const ps = $$('.p', el);
  const rolar = () => {
    const r = el.getBoundingClientRect();
    const k = lim((innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.35));
    const n = Math.round(k * ps.length);
    ps.forEach((p, i) => p.classList.toggle('v', i < n));
  };
  addEventListener('scroll', rolar, { passive: true });
  rolar();
});

// ───────────── Aftermovie e fotos ─────────────
const telaAfter = $('#tela-after');
const vAfter = $('video', telaAfter);
let somAntes = false;
$('#abrir-after').addEventListener('click', () => {
  somAntes = tocando();
  if (somAntes) pausarSom(0.2);
  carregar(vAfter);
  telaAfter.showModal();
  rodar(vAfter);
});
telaAfter.addEventListener('close', () => { vAfter.pause(); if (somAntes) tocarSom(FUNDO0 + (fundo.currentTime || 0)).then(atualizarHud); });
const telaFoto = $('#tela-foto');
const fotoGrande = $('#foto-grande');
$$('[data-ampliar]').forEach((b) => b.addEventListener('click', () => {
  fotoGrande.src = b.dataset.ampliar; fotoGrande.alt = $('img', b).alt; telaFoto.showModal();
}));
$$('dialog').forEach((d) => {
  $('[data-fechar]', d).addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
});

// ───────────── Pedido de data ─────────────
const EMAIL = 'kaymassucato.dj@gmail.com';
const form = $('#pedido');
const aviso = $('#pedido-aviso');
function montarPedido() {
  const d = Object.fromEntries(new FormData(form));
  let ok = true;
  for (const nome of ['nome', 'evento']) {
    const vazio = !String(d[nome] || '').trim();
    form.elements[nome].setAttribute('aria-invalid', String(vazio));
    if (vazio) ok = false;
  }
  if (!ok) { aviso.textContent = 'Preencha seu nome e o evento.'; return null; }
  const data = d.data ? new Date(d.data + 'T12:00').toLocaleDateString('pt-BR') : 'a combinar';
  const texto = [
    'Olá, Kay! Quero convidar você para tocar.', '',
    `Nome: ${d.nome.trim()}`, `Evento / produtora: ${d.evento.trim()}`,
    `Cidade: ${(d.cidade || '').trim() || 'a combinar'}`, `Data: ${data}`,
    d.msg && d.msg.trim() ? `\n${d.msg.trim()}` : '',
  ].join('\n').trim();
  return { texto, assunto: `Booking · ${d.evento.trim()}` };
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const p = montarPedido(); if (!p) return;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(p.assunto)}&body=${encodeURIComponent(p.texto)}`;
  aviso.textContent = 'Abrindo seu e-mail com o pedido pronto.';
});
async function copiar(texto, ok, falha) {
  try { await navigator.clipboard.writeText(texto); ok(); } catch (e) { falha(); }
}
$('#copiar-pedido').addEventListener('click', () => {
  const p = montarPedido(); if (!p) return;
  copiar(p.texto, () => { aviso.textContent = 'Pedido copiado. Cole na DM ou no e-mail.'; }, () => { aviso.textContent = 'Não deu para copiar aqui.'; });
});
$('#copiar-release').addEventListener('click', (e) => {
  const b = e.currentTarget;
  copiar($('#release').content.textContent.trim(), () => { b.textContent = 'Release copiado'; setTimeout(() => { b.textContent = 'Copiar o release'; }, 2200); }, () => {});
});

// ───────────── Início ─────────────
const direto = new URLSearchParams(location.search).has('semabertura') || (location.hash && location.hash.length > 1);
if (direto) {
  abrirSite(0);
} else {
  medir();
  criarBrasas(celular ? 160 : 420);
  carregarMapa();
  addEventListener('resize', medir);
  rodar(fundo); // a pista já corre atrás da entrada, quase no escuro
  const depois = () => prepararAbertura();
  if (window.requestIdleCallback) requestIdleCallback(depois, { timeout: 2500 }); else setTimeout(depois, 800);
  requestAnimationFrame(quadroEntrada);
  alvo.focus({ preventScroll: true });
}
requestAnimationFrame(quadro);
