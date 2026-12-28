// MHAVCK: música, primeira tela, estúdio, luzes, visor e booking. Sem bibliotecas.
import { orbitas } from './orbitas.js';
import { globo } from './globo.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const base = document.body.dataset.base, raiz = document.documentElement;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = (e) => matchMedia(e).matches;

// ---- a grade da faixa. O áudio vai do compasso 73 ao 111 e repete no tempo exato.
const BATIDA = 60 / 130, COMPASSO = BATIDA * 4, DE = 73, ATE = 111, TOTAL = (ATE - DE) * COMPASSO;
const DROP = (97 - DE) * COMPASSO, SUBIDA = 16 * BATIDA, LACO = 32 * BATIDA;
const som = $('audio');
const compasso = () => DE + som.currentTime / COMPASSO;
const temBumbo = (c) => c < 88 || (c >= 97 && c < 104) || c >= 105;
// o bumbo sai da grade, não de análise: funciona em qualquer navegador e nunca atrasa
const pulso = () => { if (som.paused || calmo) return 0; const c = compasso(); return temBumbo(c) ? Math.exp(-((som.currentTime / BATIDA) % 1) * 5) : 0; };

// ---- som
const player = $('.player'), botaoP = $('.player__botao'), faixa = $('.player input'), corte = $('.player__corte');
let quis = false; // o visitante quer ouvir: volta depois que um vídeo do visor fecha
const tocar = (t) => {
  quis = true;
  const vai = () => { if (t !== undefined) som.currentTime = t; };
  if (som.readyState) vai(); else { som.addEventListener('loadedmetadata', vai, { once: true }); som.load(); }
  return som.play().catch(() => {});
};
const pausar = () => { quis = false; som.pause(); };
const marca = () => { const on = !som.paused; raiz.classList.toggle('som', on); botaoP.setAttribute('aria-label', on ? player.dataset.pausar : player.dataset.tocar); if (on) liga(); };
som.addEventListener('play', marca); som.addEventListener('pause', marca);
som.addEventListener('seeked', () => { pinta(); });
faixa.addEventListener('input', () => { const t = faixa.value / 1000 * TOTAL; if (som.paused && !som.readyState) tocar(t); else som.currentTime = Math.min(t, TOTAL - 0.05); pinta(); });

// ---- primeira tela: o LogoReveal na subida e o drop em laço. Sem som, anda sozinha; com som, segue a faixa.
const hero = $('.hero'), hv = $('.hero__video');
let heroVisto = true, heroPronto = false;
const armaHero = () => {
  if (heroPronto || calmo) return; heroPronto = true;
  hv.src = q('(max-aspect-ratio: 1/1)') ? hv.dataset.pe : hv.dataset.deitado;
  hv.addEventListener('playing', () => hero.classList.add('tocando'), { once: true });
  hv.addEventListener('timeupdate', cena);
  hv.addEventListener('ended', () => { hv.currentTime = SUBIDA; hv.play().catch(() => {}); });
  hero.classList.add('revelando');
  hv.play().catch(() => hero.classList.remove('revelando'));
  setTimeout(() => { if (hv.readyState < 2) hero.classList.remove('revelando'); }, 3500); // rede lenta: não segura o logo
};
const cena = () => hero.classList.toggle('revelando', hero.classList.contains('tocando') && hv.currentTime < SUBIDA - 0.04);
const alvoHero = () => { const r = som.currentTime - (DROP - SUBIDA); if (r >= 0 && r < SUBIDA) return r; return SUBIDA + (((som.currentTime - DROP) % LACO) + LACO) % LACO; };
let buscou = 0;
const casaHero = (agora) => {
  if (!heroVisto || hv.readyState < 2 || hv.seeking) return;
  const alvo = alvoHero(), dif = alvo - hv.currentTime;
  if (Math.abs(dif) > 0.3 && agora - buscou > 700) { buscou = agora; hv.currentTime = alvo; hv.playbackRate = 1; }
  else hv.playbackRate = Math.abs(dif) > 0.035 && Math.abs(dif) < 0.3 ? 1 + Math.sign(dif) * 0.08 : 1;
  if (hv.paused) hv.play().catch(() => {});
};
new IntersectionObserver(([e]) => { heroVisto = e.isIntersecting; if (!heroPronto) return; if (heroVisto) hv.play().catch(() => {}); else hv.pause(); }).observe(hero);

// ---- estúdio
const campo = $('.arr__campo'), cursor = $('.arr__cursor'), nomes = $$('.arr__nomes li'), cam = $('.cam video');
const clips = $$('.clip').map((el) => ({ el, a: +el.dataset.a, z: +el.dataset.z, l: Math.round((+el.getAttribute('y') - 3) / 26), s: '' }));
let estudioVisto = false;
new IntersectionObserver(([e]) => { estudioVisto = e.isIntersecting; if (estudioVisto && !cam.src) { cam.src = cam.dataset.src; cam.preload = 'auto'; cam.load(); } if (!estudioVisto) cam.pause(); pinta(); }, { rootMargin: '200px' }).observe($('.arr'));
new IntersectionObserver(([e]) => { if (e.isIntersecting && !cam.src) { cam.src = cam.dataset.src; cam.load(); } }).observe(cam);
campo.addEventListener('click', (e) => { const r = campo.getBoundingClientRect(); tocar(Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width)) * TOTAL); });
const casaCam = () => {
  if (!cam.src || cam.readyState < 2 || cam.seeking) return;
  if (som.paused) { cam.pause(); return; }
  const d = som.currentTime - cam.currentTime;
  if (Math.abs(d) > 0.35) cam.currentTime = som.currentTime; else cam.playbackRate = Math.abs(d) > 0.06 ? 1 + Math.sign(d) * 0.1 : 1;
  if (cam.paused) cam.play().catch(() => {});
};
function pinta() {
  const p = som.currentTime / TOTAL, c = compasso();
  corte.setAttribute('width', (p * 1000).toFixed(1));
  if (document.activeElement !== faixa || !som.paused) faixa.value = p * 1000;
  if (!estudioVisto) return;
  cursor.style.transform = `translateX(${p * campo.clientWidth}px)`;
  const vivos = new Set();
  for (const k of clips) {
    const s = som.currentTime > 0 && c >= k.a && c < k.z ? 'on' : c >= k.z ? 'foi' : '';
    if (s === 'on') vivos.add(k.l);
    if (s !== k.s) { k.s = s; k.el.setAttribute('class', 'clip ' + s); }
  }
  nomes.forEach((n, i) => n.classList.toggle('on', vivos.has(i)));
}
let rodando = false;
const liga = () => { if (!rodando) { rodando = true; requestAnimationFrame(passo); } };
function passo(t) {
  if (som.paused) { rodando = false; cam.pause(); hv.playbackRate = 1; pinta(); return; }
  requestAnimationFrame(passo);
  pinta(); casaHero(t); if (estudioVisto) casaCam();
}

// ---- botões
const irDrop = (vaiInicio) => {
  if (vaiInicio) { armaHero(); if (hv.src && !calmo) { try { hv.currentTime = 0; } catch (e) { /* ainda sem dados */ } hero.classList.add('revelando'); setTimeout(cena, 1200); } }
  tocar(DROP - SUBIDA);
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-acao]'); if (!a) return;
  if (a.dataset.acao === 'tocar') som.paused ? tocar() : pausar();
  if (a.dataset.acao === 'drop') irDrop(true);
  if (a.dataset.acao === 'drop-aqui') tocar(DROP - 8 * BATIDA);
});

// ---- órbitas atrás do estúdio e do booking
$$('canvas.orbitas').forEach((c, n) => {
  const x = c.getContext('2d'); let visto = false, ult = 0;
  const desenha = (t) => {
    const d = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    x.clearRect(0, 0, W, H);
    orbitas(x, W, H, (t / 1000 / (BATIDA * 64) + n * 0.4) % 1, { linhas: q('(max-width: 760px)') ? 18 : 30, pulso: pulso(), forca: n ? 0.75 : 0.5, cy: n ? 0.55 : 0.3, cx: n ? 0.35 : 0.6 });
  };
  const roda = (t) => { if (!visto) return; requestAnimationFrame(roda); if (t - ult < 30) return; ult = t; desenha(t); };
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !visto) { visto = v; calmo ? desenha(4000) : requestAnimationFrame(roda); } visto = v; }).observe(c);
});

// ---- luzes: a foto acende ao chegar no meio da tela
const acende = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('acesa', e.isIntersecting)), { rootMargin: '-30% 0px -30% 0px' });
$$('[data-acende]').forEach((e) => acende.observe(e));
if (q('(hover: none)')) { const g = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('acesa', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' }); $$('.g').forEach((e) => g.observe(e)); }
const gels = $$('.gel');
gels.forEach((g) => { const on = () => gels.forEach((o) => o.setAttribute('aria-pressed', o === g)); g.addEventListener('click', on); if (q('(hover: hover)')) g.addEventListener('pointerenter', on); });

// ---- visor
const visor = $('.visor'), palco = $('.visor__palco'), conta = $('.visor__conta'), CLIPES = $$('.tira button').length;
let atual = 0, voltaSom = false, bola = null;
const abre = (el, so) => { palco.replaceChildren(el); visor.classList.toggle('so', so); if (!visor.open) { voltaSom = !som.paused; visor.showModal(); hv.pause(); bola && bola.parar(true); } };
const calaSom = () => { if (!som.paused) { voltaSom = true; som.pause(); } };
const abreClipe = (n) => {
  atual = (n - 1 + CLIPES) % CLIPES + 1;
  const v = document.createElement('video');
  Object.assign(v, { src: `${base}assets/video/clipes/${String(atual).padStart(2, '0')}.mp4`, poster: `${base}assets/img/quadros/${String(atual).padStart(2, '0')}.webp`, loop: true, playsInline: true, autoplay: true, controls: false });
  v.addEventListener('click', () => (v.paused ? v.play() : v.pause()));
  abre(v, false); calaSom(); conta.textContent = `${atual} / ${CLIPES}`;
  v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
};
$('.tira').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) abreClipe(+b.dataset.clipe); });
$('.galeria').addEventListener('click', (e) => { const b = e.target.closest('.g'); if (!b) return; const i = new Image(); i.src = b.dataset.foto; i.alt = $('img', b).alt; abre(i, true); });
$('.discos').addEventListener('click', (e) => {
  const b = e.target.closest('[data-yt]'); if (!b) return;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`; f.title = b.dataset.nome; f.allow = 'autoplay; encrypted-media; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin';
  abre(f, true); calaSom();
});
visor.addEventListener('click', (e) => { const b = e.target.closest('[data-visor]'); if (b) b.dataset.visor === 'x' ? visor.close() : abreClipe(atual + +b.dataset.visor); else if (e.target === visor) visor.close(); });
visor.addEventListener('keydown', (e) => { if (visor.classList.contains('so')) return; if (e.key === 'ArrowRight') abreClipe(atual + 1); if (e.key === 'ArrowLeft') abreClipe(atual - 1); });
visor.addEventListener('close', () => { palco.replaceChildren(); if (voltaSom && quis) som.play().catch(() => {}); voltaSom = false; if (heroVisto && heroPronto) hv.play().catch(() => {}); bola && bola.parar(false); });
bola = globo($('.globo__tela'), { pulso, escolher: abreClipe, calmo });
if (!bola) $('.globo__tela').remove();

// ---- booking: monta a mensagem e abre o e-mail ou o WhatsApp
const form = $('form');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  $$('.erro', form).forEach((x) => x.remove());
  let ruim = null;
  $$('[required]', form).forEach((i) => { const mal = !i.value.trim(); i.setAttribute('aria-invalid', mal); if (mal) { const s = document.createElement('span'); s.className = 'erro'; s.textContent = form.dataset.falta; i.after(s); ruim = ruim || i; } });
  if (ruim) { ruim.focus(); return; }
  const linhas = $$('label', form).map((l) => [$('span', l).textContent.replace(/ \(.*\)$/, ''), $('input,textarea', l).value.trim()]).filter((x) => x[1]).map((x) => x.join(': '));
  const texto = [form.dataset.ola, '', ...linhas].join('\n');
  if (e.submitter && e.submitter.value === 'whats') open(`https://wa.me/${form.dataset.whats}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
  else location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(form.dataset.assunto)}&body=${encodeURIComponent(texto)}`;
});

// ---- topo e línguas
const topo = $('.topo');
const rola = () => topo.classList.toggle('solto', scrollY > innerHeight * 0.7);
addEventListener('scroll', rola, { passive: true }); rola();
$$('[data-lingua]').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('mhavck:idioma', a.dataset.lingua); } catch (e) { /* modo privado */ } a.href = a.href.split('#')[0] + location.hash; }));
if (location.hash.length > 1 || calmo) { if (!calmo) { armaHero(); hv.addEventListener('loadedmetadata', () => { hv.currentTime = SUBIDA; }, { once: true }); hero.classList.remove('revelando'); } } else armaHero();
