// Kay Massucato · "nascida do caos"
// A abertura é um campo de partículas soltas. Quem entra com som ouve o breakdown da faixa e, nas
// 16 batidas até o drop, as partículas se juntam no desenho da fênix; no drop o logo acende e as
// partículas viram brasas. Depois disso o grave da música (ou um pulso de 142,9 BPM, sem som) mexe
// na página inteira pela variável --kick, e a Pista troca de vídeo a cada 8 batidas.

const BPM = 142.9;
const BAT = 60 / BPM;
// No trecho kaybaile.m4a o drop está em 13,436 s (o trecho começa 32 batidas antes; ver midia.js).
const DROP = 13.436;
const ENTRADA = DROP - 16 * BAT; // a pessoa entra 16 batidas antes do drop

const raiz = document.documentElement;
const corpo = document.body;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const celular = matchMedia('(max-width: 860px)').matches || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ───────────── Som e pulso ─────────────
const som = $('#som');
let ctx = null, analisador = null, dadosFreq = null;
let somLigado = false;
let kick = 0, mediaGrave = 0;
const t0 = performance.now();

function prepararAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const fonte = ctx.createMediaElementSource(som);
    analisador = ctx.createAnalyser();
    analisador.fftSize = 1024;
    analisador.smoothingTimeConstant = 0.5;
    fonte.connect(analisador);
    analisador.connect(ctx.destination);
    dadosFreq = new Uint8Array(analisador.frequencyBinCount);
  } catch (e) { ctx = null; }
}

async function ligarSom(desde) {
  prepararAudio();
  if (ctx && ctx.state === 'suspended') await ctx.resume().catch(() => {});
  if (som.preload !== 'auto') { som.preload = 'auto'; }
  if (typeof desde === 'number') { try { som.currentTime = desde; } catch (e) { /* ainda sem metadados */ } }
  try { await som.play(); somLigado = true; } catch (e) { somLigado = false; }
  atualizarHud();
  return somLigado;
}
function desligarSom() { som.pause(); somLigado = false; atualizarHud(); }

// Batida atual (número com fração). Com som, vem do relógio da música; sem som, do relógio da página.
function batida() {
  if (somLigado && !som.paused) return som.currentTime / BAT;
  return ((performance.now() - t0) / 1000) / BAT;
}

// O trecho começa numa batida e o BPM é conhecido, então o pulso segue a grade da música; o grave
// (analisador) só diz a força: no breakdown, sem bumbo, a página quase não pulsa.
let tetoGrave = 0.6;
function medirKick() {
  if (somLigado && analisador && !som.paused) {
    analisador.getByteFrequencyData(dadosFreq);
    // bins de ~43 Hz: 1 a 3 cobrem 40–170 Hz, onde está o bumbo
    const g = (dadosFreq[1] + dadosFreq[2] + dadosFreq[3]) / (3 * 255);
    tetoGrave = Math.max(g, tetoGrave * 0.9995);
    mediaGrave += (g - mediaGrave) * 0.08;
    const forca = Math.max(0, Math.min(1, (mediaGrave / tetoGrave - 0.45) / 0.4));
    kick = Math.exp(-(batida() % 1) * 6) * forca;
  } else if (!reduz) {
    const f = batida() % 1;
    kick = Math.exp(-f * 7) * 0.55;
  } else kick = 0;
  raiz.style.setProperty('--kick', kick.toFixed(3));
}

// ───────────── HUD ─────────────
const hud = $('#hud');
const hudRot = $('#hud-rot');
function atualizarHud() {
  hud.setAttribute('aria-pressed', String(somLigado));
  hudRot.textContent = somLigado ? 'som ligado' : 'ligar o som';
  hud.setAttribute('aria-label', somLigado ? 'Desligar o som' : 'Ligar o som');
}
hud.addEventListener('click', () => { somLigado ? desligarSom() : ligarSom(som.currentTime || 0); });

// ───────────── Partículas ─────────────
const tela = $('#fx');
const g2 = tela.getContext('2d');
const heroi = $('#inicio');
const logo = $('#logo img');
let L = 0, A = 0, dpr = 1;
let pts = [];          // partículas: x, y, vx, vy, tx, ty, ox, oy, vida, cor
let alvos = [];        // pontos do desenho da fênix (0–1)
let fase = 'caos';     // caos → formando → brasas
let formIni = 0, formDur = 1;
let heroiVisivel = true;
const CORES = ['#f58ae6', '#f58ae6', '#e24bcb', '#ffffff', '#ffd4f6', '#7fe6ff'];

function medirTela() {
  const r = heroi.getBoundingClientRect();
  dpr = Math.min(2, window.devicePixelRatio || 1);
  L = r.width; A = r.height;
  tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr);
  g2.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function carregarMapa() {
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas');
      c.width = im.naturalWidth; c.height = im.naturalHeight;
      const cx = c.getContext('2d');
      cx.drawImage(im, 0, 0);
      const d = cx.getImageData(0, 0, c.width, c.height).data;
      const passo = celular ? 3 : 2;
      const lista = [];
      for (let y = 0; y < c.height; y += passo) for (let x = 0; x < c.width; x += passo) {
        const i = (y * c.width + x) * 4;
        // só o rosa (a sombra preta do logo fica de fora)
        if (d[i + 3] > 140 && d[i] > 150) lista.push([x / c.width, y / c.height]);
      }
      ok(lista);
    };
    im.onerror = () => ok([]);
    im.src = './assets/img/logo-mapa.png';
  });
}

function criarParticulas(n) {
  pts = [];
  for (let i = 0; i < n; i++) {
    pts.push({
      x: Math.random() * L, y: Math.random() * A, vx: 0, vy: 0,
      tx: 0, ty: 0, ox: 0, oy: 0, vida: 1, s: Math.random() * 1.4 + 0.6,
      cor: CORES[(Math.random() * CORES.length) | 0], fase: Math.random() * 6.28,
    });
  }
}

function posicionarAlvos() {
  const hr = heroi.getBoundingClientRect();
  const r = logo.getBoundingClientRect();
  const x0 = r.left - hr.left, y0 = r.top - hr.top;
  for (let i = 0; i < pts.length; i++) {
    const a = alvos[i % alvos.length] || [0.5, 0.5];
    pts[i].tx = x0 + a[0] * r.width + (Math.random() - 0.5) * 1.5;
    pts[i].ty = y0 + a[1] * r.height + (Math.random() - 0.5) * 1.5;
  }
}

const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function quadro(agora) {
  medirKick();
  if (heroiVisivel && !reduz) desenhar(agora / 1000);
  requestAnimationFrame(quadro);
}

function desenhar(t) {
  g2.clearRect(0, 0, L, A);
  g2.globalCompositeOperation = 'lighter';

  if (fase === 'caos') {
    for (const p of pts) {
      // campo de fluxo barato: senos que mudam devagar, mais um tremor
      const ang = Math.sin(p.x * 0.004 + t * 0.6) * 2.2 + Math.cos(p.y * 0.005 - t * 0.4) * 2.2 + p.fase;
      p.vx += Math.cos(ang) * 0.06 + (Math.random() - 0.5) * 0.25;
      p.vy += Math.sin(ang) * 0.06 + (Math.random() - 0.5) * 0.25;
      p.vx *= 0.94; p.vy *= 0.94;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x += L; if (p.x > L) p.x -= L;
      if (p.y < 0) p.y += A; if (p.y > A) p.y -= A;
      g2.globalAlpha = 0.28 + Math.random() * 0.2;
      g2.fillStyle = p.cor;
      g2.fillRect(p.x, p.y, p.s, p.s);
    }
  } else if (fase === 'formando') {
    const agoraS = somLigado && !som.paused ? som.currentTime : performance.now() / 1000;
    let k = Math.max(0, Math.min(1, (agoraS - formIni) / formDur));
    const e = suave(k);
    for (const p of pts) {
      const tremor = (1 - e) * (1 - e) * 22;
      const x = p.ox + (p.tx - p.ox) * e + Math.sin(t * 9 + p.fase) * tremor;
      const y = p.oy + (p.ty - p.oy) * e + Math.cos(t * 8 + p.fase) * tremor;
      p.x = x; p.y = y;
      g2.globalAlpha = 0.35 + e * 0.6;
      g2.fillStyle = p.cor;
      const s = p.s + e * 0.9;
      g2.fillRect(x, y, s, s);
    }
    if (k >= 1) explodir();
  } else {
    // brasas: sobem, balançam e somem; o grave dá um empurrão
    const empurrao = 1 + kick * 2.2;
    for (const p of pts) {
      if (p.vida <= 0) {
        if (!p.renasce) continue;
        p.x = Math.random() * L; p.y = A + 10; p.vx = (Math.random() - 0.5) * 0.3; p.vy = -(0.4 + Math.random() * 0.9);
        p.vida = 1; p.dec = 0.002 + Math.random() * 0.004;
      }
      p.vx += Math.sin(t * 1.3 + p.fase) * 0.012;
      p.vx *= 0.985; p.vy = p.vy * 0.985 - 0.012;
      p.x += p.vx; p.y += p.vy * empurrao;
      p.vida -= p.dec;
      if (p.y < -10) p.vida = 0;
      if (p.vida <= 0) continue;
      g2.globalAlpha = Math.min(1, p.vida * 1.2) * (0.5 + kick * 0.5);
      g2.fillStyle = p.cor;
      g2.fillRect(p.x, p.y, p.s, p.s);
    }
  }
  g2.globalAlpha = 1;
  g2.globalCompositeOperation = 'source-over';
}

function formar(duracao, inicio) {
  posicionarAlvos();  for (const p of pts) { p.ox = p.x; p.oy = p.y; }
  formIni = inicio; formDur = duracao;
  fase = 'formando';
}

function explodir() {
  fase = 'brasas';
  corpo.classList.remove('formando');
  corpo.classList.add('pronto');
  const r = logo.getBoundingClientRect(), hr = heroi.getBoundingClientRect();
  const cx = r.left - hr.left + r.width / 2, cy = r.top - hr.top + r.height / 2;
  const ficam = celular ? 160 : 320;
  pts.forEach((p, i) => {
    const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1;
    const f = 2 + Math.random() * 6;
    p.vx = (dx / d) * f; p.vy = (dy / d) * f - 2;
    p.vida = 1; p.dec = 0.008 + Math.random() * 0.012;
    p.renasce = i < ficam;
  });
  tocarHeroi();
  setTimeout(() => { corpo.classList.remove('abrindo'); }, 400);
}

// ───────────── Entrada ─────────────
let entrou = false;
async function entrar(comSom) {
  if (entrou) return; entrou = true;
  hud.hidden = false;
  corpo.classList.add('formando');
  if (reduz) { fase = 'brasas'; explodirSemMovimento(); if (comSom) ligarSom(DROP); return; }
  if (comSom) {
    const ok = await ligarSom(ENTRADA);
    if (ok) {
      // a formação acompanha o relógio da música: termina exatamente no drop
      formar(DROP - som.currentTime, som.currentTime);
      return;
    }
  }
  formar(2.6, performance.now() / 1000);
}
function explodirSemMovimento() {
  corpo.classList.remove('formando', 'abrindo');
  corpo.classList.add('pronto');
  tocarHeroi();
}
$$('[data-entrar]').forEach((b) => b.addEventListener('click', () => entrar(b.dataset.entrar === 'som')));

// ───────────── Vídeos ─────────────
const fonte = (v) => (celular && v.dataset.srcM) || v.dataset.src;
function carregar(v) { if (!v.getAttribute('src')) { v.src = fonte(v); v.preload = 'auto'; } }
function tocar(v) { carregar(v); const p = v.play(); if (p) p.catch(() => {}); }

const vHeroi = $('#v-heroi');
let heroiTocando = false;
function tocarHeroi() { heroiTocando = true; if (heroiVisivel) tocar(vHeroi); }

new IntersectionObserver(([e]) => {
  heroiVisivel = e.isIntersecting;
  if (!heroiTocando) return;
  heroiVisivel ? tocar(vHeroi) : vHeroi.pause();
}, { threshold: 0.05 }).observe(heroi);

// Pista
const vids = $$('#pista-tela video');
const minis = $$('#pista-minis button');
const palavras = $$('.pista__palavra');
const contador = $('#pista-cont');
let atual = 0, pistaVisivel = false, ultimoBloco = -1, fixoAte = -1;

function mostrar(i) {
  atual = (i + vids.length) % vids.length;
  vids.forEach((v, k) => {
    const ativo = k === atual;
    v.classList.toggle('ativo', ativo);
    if (ativo && pistaVisivel) tocar(v); else if (!ativo) v.pause();
  });
  // deixa o próximo pronto, para a troca não piscar
  if (pistaVisivel) carregar(vids[(atual + 1) % vids.length]);
  minis.forEach((m, k) => m.setAttribute('aria-current', String(k === atual)));
  palavras.forEach((p, k) => p.classList.toggle('ativo', k === atual));
  contador.textContent = `${String(atual + 1).padStart(2, '0')} / ${String(vids.length).padStart(2, '0')}`;
}
minis.forEach((m, k) => m.addEventListener('click', () => { mostrar(k); fixoAte = Math.floor(batida() / 8) + 2; }));

new IntersectionObserver(([e]) => {
  pistaVisivel = e.isIntersecting;
  if (pistaVisivel) mostrar(atual); else vids.forEach((v) => v.pause());
}, { rootMargin: '200px 0px' }).observe($('#pista-tela'));

// troca a cada 8 batidas (no tempo da música quando o som está ligado)
setInterval(() => {
  if (!pistaVisivel || reduz) return;
  const bloco = Math.floor(batida() / 8);
  if (bloco !== ultimoBloco) {
    if (ultimoBloco !== -1 && bloco > fixoAte) mostrar(atual + 1);
    ultimoBloco = bloco;
  }
}, 30);
mostrar(0);

// ───────────── Frase que acende palavra por palavra ─────────────
$$('[data-palavras]').forEach((el) => {
  const quebrar = (no) => {
    [...no.childNodes].forEach((c) => {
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
  };
  quebrar(el);
  const ps = $$('.p', el);
  const rolar = () => {
    const r = el.getBoundingClientRect();
    const k = Math.max(0, Math.min(1, (innerHeight * 0.88 - r.top) / (r.height + innerHeight * 0.35)));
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
  somAntes = somLigado;
  if (somLigado) desligarSom();
  carregar(vAfter);
  telaAfter.showModal();
  tocar(vAfter);
});
telaAfter.addEventListener('close', () => { vAfter.pause(); if (somAntes) ligarSom(); });

const telaFoto = $('#tela-foto');
const fotoGrande = $('#foto-grande');
$$('[data-ampliar]').forEach((b) => b.addEventListener('click', () => {
  fotoGrande.src = b.dataset.ampliar;
  fotoGrande.alt = $('img', b).alt;
  telaFoto.showModal();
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
    const campo = form.elements[nome];
    const vazio = !String(d[nome] || '').trim();
    campo.setAttribute('aria-invalid', String(vazio));
    if (vazio) ok = false;
  }
  if (!ok) { aviso.textContent = 'Preencha seu nome e o evento.'; return null; }
  const data = d.data ? new Date(d.data + 'T12:00').toLocaleDateString('pt-BR') : 'a combinar';
  const texto = [
    'Olá, Kay! Quero convidar você para tocar.',
    '',
    `Nome: ${d.nome.trim()}`,
    `Evento / produtora: ${d.evento.trim()}`,
    `Cidade: ${(d.cidade || '').trim() || 'a combinar'}`,
    `Data: ${data}`,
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
async function copiar(texto, msg, onde) {
  try { await navigator.clipboard.writeText(texto); onde.textContent = msg; }
  catch (e) { onde.textContent = 'Não deu para copiar aqui. Selecione e copie à mão.'; }
}
$('#copiar-pedido').addEventListener('click', () => { const p = montarPedido(); if (p) copiar(p.texto, 'Pedido copiado. Cole na DM ou no e-mail.', aviso); });
$('#copiar-release').addEventListener('click', (e) => {
  const b = e.currentTarget;
  copiar($('#release').content.textContent.trim(), 'Release copiado', { set textContent(v) { b.textContent = v; setTimeout(() => { b.textContent = 'Copiar o release'; }, 2200); } });
});

// ───────────── Início ─────────────
medirTela();
criarParticulas(celular ? 1100 : 2900);
carregarMapa().then((l) => { alvos = l.sort(() => Math.random() - 0.5); });
addEventListener('resize', () => {
  const antes = L;
  medirTela();
  if (fase === 'formando') posicionarAlvos();
  if (fase === 'caos' && antes) pts.forEach((p) => { p.x = (p.x / antes) * L; });
});
requestAnimationFrame(quadro);
if (reduz) { g2.clearRect(0, 0, L, A); }
