// Macedo · comportamento do site. Sem biblioteca, sem script inline (CSP script-src 'self').
// O site é um fanzine impresso em risografia que está vivo: o toque no smiley liga Balango Dango,
// a abertura imprime a capa no tempo da faixa, e depois as chapas de tinta saem de registro no grave.
(function () {
  'use strict';

  var raiz = document.documentElement;
  var corpo = document.body;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var mqReduz = matchMedia('(prefers-reduced-motion: reduce)');
  var mqCelular = matchMedia('(max-width: 899px)');
  var economia = !!(navigator.connection && navigator.connection.saveData);
  var reduz = function () { return mqReduz.matches; };
  var leve = function () { return mqCelular.matches; };
  var params = new URLSearchParams(location.search);
  var guarda = function (k, v, sessao) { try { (sessao ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* sem armazenamento */ } };
  var mmss = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  var limita = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var css = function (el, k, v) { el.style.setProperty(k, v); };

  /* ---------- Variáveis por elemento (a CSP não deixa style="" no HTML) ---------- */
  $$('.nome').forEach(function (el) {
    var k = parseInt(el.getAttribute('data-k'), 10) || 0;
    css(el, '--r', (((k * 37) % 9) - 4) * 0.7 + 'deg');
    css(el, '--k', String(k));
    css(el, '--pula', String(k % 2));
  });
  $$('.cartaz').forEach(function (el, i) { css(el, '--r', [-2.6, 1.8, -1.2, 2.8, -2][i % 5] + 'deg'); });
  $$('.recorte').forEach(function (el, i) { css(el, '--k', String(i)); });
  $$('.carimbo').forEach(function (el) { css(el, '--r', (el.getAttribute('data-r') || -4) + 'deg'); });

  /* ---------- Idioma: a escolha manual fica guardada ---------- */
  $$('[data-idioma-para]').forEach(function (a) {
    a.addEventListener('click', function () {
      guarda('macedo:idioma', a.getAttribute('data-idioma-para'));
      guarda('macedo:entrou', '1', true);
      if (location.hash) a.setAttribute('href', a.getAttribute('href').split('#')[0] + location.hash);
    });
  });

  /* ================= Som ================= */
  var audio = $('#audio');
  var BPM = parseFloat(audio.getAttribute('data-bpm')) || 145;
  var BATIDA = 60 / BPM;
  var FASE = parseFloat(audio.getAttribute('data-fase')) || 0;
  var ENTRADA = parseFloat(audio.getAttribute('data-entrada')) || 0;
  var DROP = parseFloat(audio.getAttribute('data-drop')) || 0;
  var DUR = parseFloat(audio.getAttribute('data-duracao')) || 1;
  css(raiz, '--batida', BATIDA.toFixed(4) + 's');
  var ctx = null, analisador = null, dadosFreq = null;
  var botaoSom = $('.som');
  var hud = $('.hud');
  var hudTempo = $('.hud-tempo');
  var movimentoParado = false;

  function carregaFonte(tudo) {
    if (!audio.getAttribute('src')) { audio.preload = tudo ? 'auto' : 'metadata'; audio.src = audio.getAttribute('data-src'); }
    else if (tudo) audio.preload = 'auto';
  }
  function preparaAudio() {
    if (ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      var fonte = ctx.createMediaElementSource(audio);
      analisador = ctx.createAnalyser();
      analisador.fftSize = 1024;
      analisador.smoothingTimeConstant = 0.3;
      fonte.connect(analisador);
      analisador.connect(ctx.destination);
      dadosFreq = new Uint8Array(analisador.frequencyBinCount);
    } catch (e) { ctx = null; analisador = null; }
  }
  function vaiPara(t) {
    if (audio.readyState >= 1) audio.currentTime = t;
    else audio.addEventListener('loadedmetadata', function () { audio.currentTime = t; }, { once: true });
  }
  function tocar(desde) {
    carregaFonte(true);
    preparaAudio();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    if (typeof desde === 'number') vaiPara(desde);
    fechaGaveta();
    var p = audio.play();
    return p && p.then ? p : Promise.resolve();
  }
  function tocando() { return !audio.paused && !audio.ended; }
  function estadoSom() {
    var t = tocando();
    botaoSom.setAttribute('aria-pressed', String(t));
    $('.som-texto', botaoSom).textContent = botaoSom.getAttribute(t ? 'data-desligar' : 'data-ligar');
    botaoSom.setAttribute('aria-label', botaoSom.getAttribute(t ? 'data-desligar' : 'data-ligar'));
    raiz.classList.toggle('com-som', t);
  }
  botaoSom.addEventListener('click', function () {
    if (tocando()) audio.pause();
    else tocar(audio.currentTime > 1 ? undefined : DROP - 16 * BATIDA);
  });
  audio.addEventListener('play', estadoSom);
  audio.addEventListener('pause', estadoSom);
  // No fim, volta para o primeiro drop: a pista não esvazia.
  audio.addEventListener('ended', function () { tocar(DROP); });
  audio.addEventListener('timeupdate', function () { hudTempo.textContent = mmss(audio.currentTime) + ' / ' + mmss(DUR); });

  /* ---------- Pulso: --bumbo e --baixo ---------- */
  // No psytrance o bumbo cai na cabeça da batida e o baixo rola nas semicolcheias seguintes:
  // a posição na grade diz se o grave daquele instante é bumbo ou baixo.
  // Sem som, um pulso sintético no mesmo andamento (no celular, nenhum: economiza bateria).
  var ultB = -1, ultX = -1, suaveB = 0, suaveX = 0;
  var t0 = performance.now(), ultimoSintetico = 0;
  function pulso(agora) {
    requestAnimationFrame(pulso);
    if (movimentoParado || reduz() || (leve() && !tocando())) {
      if (ultB !== 0) { css(raiz, '--bumbo', '0'); css(raiz, '--baixo', '0'); ultB = ultX = 0; }
      return;
    }
    var b = 0, x = 0;
    if (tocando() && analisador) {
      analisador.getByteFrequencyData(dadosFreq);
      var s = 0;
      for (var i = 1; i < 5; i++) s += dadosFreq[i];
      var forca = limita((s / 4 - 110) / 125, 0, 1);
      var pos = (((audio.currentTime - FASE) / BATIDA) % 1 + 1) % 1;
      if (pos < 0.25) b = forca; else x = forca * 0.8;
    } else {
      if (agora - ultimoSintetico < 32) return;
      ultimoSintetico = agora;
      var fase = (((agora - t0) / 1000) / BATIDA) % 1;
      b = Math.exp(-fase * 7) * 0.5;
      x = fase > 0.25 ? 0.22 * Math.abs(Math.sin(fase * Math.PI * 4)) : 0;
    }
    suaveB += (b - suaveB) * (b > suaveB ? 0.75 : 0.22);
    suaveX += (x - suaveX) * (x > suaveX ? 0.6 : 0.3);
    if (Math.abs(suaveB - ultB) > 0.012) { ultB = suaveB; css(raiz, '--bumbo', suaveB.toFixed(3)); }
    if (Math.abs(suaveX - ultX) > 0.012) { ultX = suaveX; css(raiz, '--baixo', suaveX.toFixed(3)); }
  }
  requestAnimationFrame(pulso);

  var botaoMov = $('.hud-movimento');
  botaoMov.addEventListener('click', function () {
    movimentoParado = !movimentoParado;
    botaoMov.setAttribute('aria-pressed', String(movimentoParado));
    $('.sr', botaoMov).textContent = botaoMov.getAttribute(movimentoParado ? 'data-seguir' : 'data-pausar');
    raiz.classList.toggle('parado', movimentoParado);
    if (movimentoParado) fundos.forEach(desliga); else revisaFundos();
  });

  /* ================= Entrada (o smiley) e abertura ================= */
  var entrada = $('#entrada');
  var abertura = $('#abertura');
  var aberturaAtiva = false;
  var depoisDaAbertura = [];
  function liberaSite() {
    corpo.classList.remove('preso');
    hud.classList.add('visivel');
    aberturaAtiva = false;
    depoisDaAbertura.splice(0).forEach(function (f) { f(); });
  }
  var videoAbertura = null;
  function preparaAbertura() {
    if (videoAbertura) return videoAbertura;
    videoAbertura = $('video', abertura);
    videoAbertura.preload = 'auto';
    videoAbertura.src = abertura.getAttribute(innerHeight > innerWidth ? 'data-src-v' : 'data-src');
    return videoAbertura;
  }
  function rodaAbertura(comSom) {
    if (reduz() || economia) { liberaSite(); return; }
    aberturaAtiva = true;
    var video = preparaAbertura();
    abertura.hidden = false;
    var fechado = false, limite, espera, prende;
    function fechar() {
      if (fechado) return;
      fechado = true;
      clearTimeout(limite); clearTimeout(espera); clearInterval(prende);
      abertura.classList.add('saindo');
      liberaSite();
      setTimeout(function () { abertura.hidden = true; abertura.classList.remove('saindo'); video.removeAttribute('src'); video.load(); }, 600);
      ['keydown', 'wheel', 'touchmove'].forEach(function (t) { removeEventListener(t, fechar); });
    }
    video.addEventListener('ended', fechar);
    video.addEventListener('error', fechar);
    abertura.addEventListener('click', fechar);
    ['keydown', 'wheel', 'touchmove'].forEach(function (t) { addEventListener(t, fechar, { passive: true }); });
    espera = setTimeout(function () { if (video.paused) fechar(); }, 4000);
    limite = setTimeout(fechar, 13000);
    // Com som, o vídeo segue o relógio da faixa: a capa fecha o registro junto com o drop.
    // Só corrige atraso acima de 0,25 s, no máximo uma vez por segundo (aparelho lento trava buscando).
    var ultimaBusca = 0;
    if (comSom) prende = setInterval(function () {
      if (video.paused || !tocando() || video.seeking) return;
      var alvo = audio.currentTime - ENTRADA, agora = performance.now();
      if (alvo > 0 && alvo < video.duration - 0.3 && Math.abs(video.currentTime - alvo) > 0.25 && agora - ultimaBusca > 1000) {
        ultimaBusca = agora;
        video.currentTime = alvo;
      }
    }, 250);
    var p = video.play();
    if (p && p.catch) p.catch(fechar);
  }
  function entrar(comSom) {
    guarda('macedo:entrou', '1', true);
    entrada.classList.add('carimbando');
    setTimeout(function () { entrada.classList.add('saindo'); }, 300);
    setTimeout(function () { entrada.hidden = true; entrada.classList.remove('saindo', 'carimbando'); }, 900);
    if (comSom) tocar(ENTRADA).then(function () { rodaAbertura(true); }, function () { rodaAbertura(false); });
    else rodaAbertura(false);
  }
  (function () {
    var pular = params.has('semabertura') || (location.hash && location.hash !== '#capa');
    if (pular) { liberaSite(); return; }
    entrada.hidden = false;
    corpo.classList.add('preso');
    var depoisDoLoad = function () { carregaFonte(); if (!reduz() && !economia) if (window.requestIdleCallback) requestIdleCallback(preparaAbertura, { timeout: 2000 }); else setTimeout(preparaAbertura, 300); };
    if (document.readyState === 'complete') depoisDoLoad(); else addEventListener('load', depoisDoLoad, { once: true });
    var bEntrar = $('[data-entrar="som"]', entrada);
    setTimeout(function () { try { bEntrar.focus({ preventScroll: true }); } catch (e) { bEntrar.focus(); } }, 60);
    bEntrar.addEventListener('click', function () { entrar(true); });
    $('[data-entrar="mudo"]', entrada).addEventListener('click', function () { entrar(false); });
  })();

  /* ================= Topo, menu e seção atual ================= */
  var topo = $('#topo');
  var menuBotao = $('.menu-botao');
  var menu = $('#menu');
  function abreMenu(abrir) {
    menuBotao.setAttribute('aria-expanded', String(abrir));
    $('.sr', menuBotao).textContent = menuBotao.getAttribute(abrir ? 'data-fechar' : 'data-abrir');
    corpo.classList.toggle('menu-aberto', abrir);
    if (abrir) setTimeout(function () { var a = $('a', menu); if (a) a.focus(); }, 60);
  }
  menuBotao.addEventListener('click', function () { abreMenu(menuBotao.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { if (corpo.classList.contains('menu-aberto')) abreMenu(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && corpo.classList.contains('menu-aberto')) { abreMenu(false); menuBotao.focus(); } });
  mqCelular.addEventListener('change', function () { if (!mqCelular.matches) abreMenu(false); });
  if ('IntersectionObserver' in window) {
    var links = {};
    $$('a', menu).forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var ioSecao = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = links[e.target.id];
        if (!a || !e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) ioSecao.observe(s); });
  }

  /* ================= Vídeo da capa: carrega perto da tela, pausa fora ================= */
  var fundos = $$('video[data-src]');
  var visiveis = new Set();
  function liga(v) {
    if (reduz() || economia || movimentoParado) return;
    if (!v.getAttribute('src')) {
      v.setAttribute('src', leve() && v.getAttribute('data-src-m') ? v.getAttribute('data-src-m') : v.getAttribute('data-src'));
      v.addEventListener('playing', function () { v.classList.add('tocando'); }, { once: true });
    }
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* fica a capa */ });
  }
  function desliga(v) { if (!v.paused) v.pause(); }
  function revisaFundos() { visiveis.forEach(function (v) { if (!document.hidden) liga(v); }); }
  if ('IntersectionObserver' in window) {
    var ioVideo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { visiveis.add(e.target); if (!document.hidden) liga(e.target); }
        else { visiveis.delete(e.target); desliga(e.target); }
      });
    }, { rootMargin: '20% 0px 20% 0px' });
    var observa = function () {
      if (aberturaAtiva || corpo.classList.contains('preso')) { depoisDaAbertura.push(observa); return; }
      fundos.forEach(function (v) { ioVideo.observe(v); });
    };
    if (document.readyState === 'complete') setTimeout(observa, 200);
    else addEventListener('load', function () { setTimeout(observa, 200); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) fundos.forEach(desliga); else revisaFundos(); });

  /* ================= Retícula: cada retrato impresso em duas tintas ================= */
  // A foto é amostrada num canvas pequeno e vira duas chapas de pontos: azul a 45° (as sombras)
  // e rosa fluorescente a 15° (os meios-tons e a pele), multiplicadas sobre o papel.
  var TINTAS = [
    { sel: '.placa--azul', ang: 45, cor: '#2453b8', dens: function (l) { return Math.pow(limita((0.95 - l) / 0.95, 0, 1), 1.5) * 0.8; } },
    { sel: '.placa--rosa', ang: 15, cor: '#ff4fa3', dens: function (l) { return limita(1 - Math.abs(l - 0.5) / 0.5, 0, 1) * 0.78 + (l < 0.2 ? 0.14 : 0.04); } },
  ];
  // Onde dá, a impressão roda num Web Worker (js/reticula.js) e volta pronta como ImageBitmap:
  // no celular, desenhar milhares de pontos na linha principal travava a página.
  var PASTA_JS = (document.currentScript && document.currentScript.src || '').replace(/app\.js(\?.*)?$/, '') || 'js/';
  var trabalhador = null, pedidos = {}, nPedido = 0;
  if (window.Worker && window.OffscreenCanvas && window.createImageBitmap) {
    try {
      trabalhador = new Worker(PASTA_JS + 'reticula.js');
      trabalhador.onmessage = function (e) {
        var el = pedidos[e.data.id];
        delete pedidos[e.data.id];
        if (!el) return;
        [$('.placa--azul', el), $('.placa--rosa', el)].forEach(function (cv, i) {
          cv.getContext('bitmaprenderer').transferFromImageBitmap(e.data.chapas[i]);
        });
        el.classList.add('impresso');
      };
    } catch (e) { trabalhador = null; }
  }
  function imprime(el, im) {
    var w = el.clientWidth, h = el.clientHeight;
    if (!w || !h || !im.naturalWidth) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (trabalhador) {
      var op0 = getComputedStyle($('.riso-cor', el)).objectPosition.split(' ').map(function (v) { return parseFloat(v) / 100; });
      el.__largura = w;
      createImageBitmap(im).then(function (bm) {
        var id = ++nPedido;
        pedidos[id] = el;
        trabalhador.postMessage({ id: id, foto: bm, w: w, h: h, dpr: dpr, ox: isNaN(op0[0]) ? 0.5 : op0[0], oy: isNaN(op0[1]) ? 0.5 : op0[1] }, [bm]);
      });
      return;
    }
    var passo = limita(w / 62, 4.2, 8.5);
    var sw = Math.ceil((w / passo) * 2), sh = Math.ceil((h / passo) * 2);
    var cs = document.createElement('canvas'); cs.width = sw; cs.height = sh;
    var c = cs.getContext('2d', { willReadFrequently: true });
    var foto = $('.riso-cor', el);
    var op = getComputedStyle(foto).objectPosition.split(' ').map(function (v) { return parseFloat(v) / 100; });
    var k = Math.max(sw / im.naturalWidth, sh / im.naturalHeight);
    var dw = im.naturalWidth * k, dh = im.naturalHeight * k;
    c.drawImage(im, (sw - dw) * (isNaN(op[0]) ? 0.5 : op[0]), (sh - dh) * (isNaN(op[1]) ? 0.5 : op[1]), dw, dh);
    var d = c.getImageData(0, 0, sw, sh).data;
    // Níveis automáticos: as fotos são de estúdio com fundo escuro; esticar do 3% ao 99,5% dá
    // contraste ao rosto e deixa o papel aparecer nas luzes, como numa boa retícula.
    var L = new Float32Array(sw * sh), hist = new Uint32Array(256);
    for (var p = 0, q = 0; p < L.length; p++, q += 4) { var l = (0.3 * d[q] + 0.59 * d[q + 1] + 0.11 * d[q + 2]) / 255; L[p] = l; hist[Math.round(l * 255)]++; }
    var corte = function (f) { var alvo = L.length * f, s = 0; for (var b = 0; b < 256; b++) { s += hist[b]; if (s >= alvo) return b / 255; } return 1; };
    var lo = corte(0.03), hi = Math.max(lo + 0.1, corte(0.995));
    var lum = function (x, y) {
      var sx = limita(Math.floor((x / w) * sw), 0, sw - 1), sy = limita(Math.floor((y / h) * sh), 0, sh - 1);
      return Math.pow(limita((L[sy * sw + sx] - lo) / (hi - lo), 0, 1), 0.85);
    };
    var diag = Math.sqrt(w * w + h * h) / 2, cx = w / 2, cy = h / 2;
    TINTAS.forEach(function (t) {
      var cv = $(t.sel, el);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      var g = cv.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = t.cor;
      g.beginPath();
      var a = (t.ang * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
      for (var u = -diag; u <= diag; u += passo) {
        for (var v = -diag; v <= diag; v += passo) {
          var x = cx + u * co - v * si, y = cy + u * si + v * co;
          if (x < -passo || y < -passo || x > w + passo || y > h + passo) continue;
          var r = passo * 0.6 * Math.sqrt(t.dens(lum(x, y)));
          if (r < 0.35) continue;
          g.moveTo(x + r, y);
          g.arc(x, y, r, 0, 6.2832);
        }
      }
      g.fill();
    });
    el.classList.add('impresso');
    el.__largura = w;
  }
  function carregaRiso(el) {
    if (el.__img) { imprime(el, el.__img); return; }
    var im = new Image();
    im.decoding = 'async';
    im.onload = function () { el.__img = im; imprime(el, im); };
    im.src = leve() ? el.getAttribute('data-foto-m') : el.getAttribute('data-foto');
  }
  var risos = $$('.riso');
  var risosVivos = new Set();
  if ('IntersectionObserver' in window) {
    var ioRiso = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { risosVivos.add(e.target); if (!e.target.__img) carregaRiso(e.target); }
        else risosVivos.delete(e.target);
      });
    }, { rootMargin: '400px 400px 400px 400px' });
    risos.forEach(function (r) { ioRiso.observe(r); });
  } else risos.forEach(carregaRiso);
  var reimprime = null;
  addEventListener('resize', function () {
    clearTimeout(reimprime);
    reimprime = setTimeout(function () { risos.forEach(function (r) { if (r.__img && Math.abs(r.clientWidth - r.__largura) > 2) imprime(r, r.__img); }); }, 250);
  }, { passive: true });
  // Fora do centro da tela as chapas saem de registro; no centro, encaixam.
  function registro() {
    if (reduz()) return;
    var meio = innerHeight / 2;
    var medidas = [];
    risosVivos.forEach(function (r) { medidas.push([r, r.getBoundingClientRect()]); });
    medidas.forEach(function (m) {
      var dist = Math.abs(m[1].top + m[1].height / 2 - meio) / innerHeight;
      css(m[0], '--desvio', (limita(dist - 0.08, 0, 0.6) * 18).toFixed(1) + 'px');
    });
  }

  /* ================= Cenas ligadas à rolagem ================= */
  var nomesCab = $('.nomes-cab');
  var palavras = $$('.nomes-frase .palavra');
  var acesas = -1;
  function cenaNomes() {
    if (!nomesCab) return;
    if (reduz()) { if (acesas !== palavras.length) { palavras.forEach(function (w) { w.classList.add('acesa'); }); acesas = palavras.length; } return; }
    var r = nomesCab.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    var p = limita((innerHeight * 0.8 - r.top) / (r.height * 0.9), 0, 1);
    var n = Math.round(p * palavras.length);
    if (n !== acesas) { palavras.forEach(function (w, i) { w.classList.toggle('acesa', i < n); }); acesas = n; }
  }

  var tunel = $('.varal-tunel'), varal = $('.varal');
  var pVaral = 0, soltaVaral = null;
  function medeVaral() {
    if (!tunel) return;
    if (leve() || reduz()) { tunel.style.height = ''; varal.style.transform = ''; return; }
    var extra = varal.scrollWidth - innerWidth;
    tunel.style.height = (Math.max(0, extra) + innerHeight * 1.1).toFixed(0) + 'px';
  }
  function cenaVaral() {
    if (!tunel || leve() || reduz()) return;
    var r = tunel.getBoundingClientRect();
    var total = r.height - innerHeight;
    if (r.bottom < 0 || r.top > innerHeight || total <= 0) return;
    var p = limita(-r.top / total, 0, 1);
    var extra = Math.max(0, varal.scrollWidth - innerWidth);
    varal.style.transform = 'translate3d(' + (-p * extra).toFixed(1) + 'px,0,0)';
    // os retratos balançam no varal quando ele anda, e param devagar
    var vel = limita((p - pVaral) * 900, -7, 7);
    pVaral = p;
    css(varal, '--balanco', vel.toFixed(2));
    clearTimeout(soltaVaral);
    soltaVaral = setTimeout(function () { css(varal, '--balanco', '0'); }, 120);
  }

  var pedido = false;
  function quadro() {
    pedido = false;
    topo.classList.toggle('topo--solido', scrollY > 40);
    cenaNomes();
    cenaVaral();
    registro();
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', function () { medeVaral(); pede(); }, { passive: true });
  addEventListener('load', function () { medeVaral(); pede(); });
  medeVaral();
  pede();
  mqReduz.addEventListener('change', function () { medeVaral(); pede(); });

  /* ================= Números que contam ao aparecer ================= */
  var contas = $$('[data-conta]');
  if (contas.length && 'IntersectionObserver' in window && !reduz()) {
    var fmt = new Intl.NumberFormat(raiz.lang);
    var ioConta = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        ioConta.unobserve(e.target);
        var el = e.target, alvo = parseInt(el.getAttribute('data-conta'), 10), ini = performance.now();
        (function passo(agora) {
          var p = limita((agora - ini) / 1600, 0, 1), q = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt.format(Math.round(alvo * q));
          if (p < 1) requestAnimationFrame(passo);
        })(ini);
      });
    }, { threshold: 0.6 });
    contas.forEach(function (c) { c.textContent = '0'; ioConta.observe(c); });
  }

  /* ================= Os nomes: filtros e a colagem que entra ================= */
  var mural = $('.nomes-mural');
  if (mural) {
    if ('IntersectionObserver' in window && !reduz()) {
      var ioMural = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        mural.classList.add('entrou');
        ioMural.disconnect();
      }, { threshold: 0.12 });
      ioMural.observe(mural);
    }
    $$('.filtro').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filtro');
        $$('.filtro').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('.nome', mural).forEach(function (n) { n.hidden = f !== 'todos' && n.getAttribute('data-grupo') !== f; });
      });
    });
  }

  /* ================= Gaveta do SoundCloud: o player só carrega quando pedem ================= */
  var gaveta = $('#gaveta'), gavetaPlayer = $('.gaveta-player', gaveta);
  function fechaGaveta() {
    if (gaveta.hidden) return;
    gavetaPlayer.innerHTML = '';
    gaveta.hidden = true;
    $$('.nome.tocando').forEach(function (n) { n.classList.remove('tocando'); });
  }
  $('.gaveta-fechar', gaveta).addEventListener('click', fechaGaveta);
  $$('[data-soundcloud]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (tocando()) audio.pause();
      var url = b.getAttribute('data-soundcloud');
      var fr = document.createElement('iframe');
      fr.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) + '&color=%23ff4fa3&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false';
      fr.title = 'SoundCloud · ' + b.getAttribute('data-titulo');
      fr.allow = 'autoplay; encrypted-media';
      gavetaPlayer.innerHTML = '';
      gavetaPlayer.appendChild(fr);
      $('.gaveta-titulo', gaveta).textContent = b.getAttribute('data-titulo');
      $('.gaveta-abrir', gaveta).href = url;
      gaveta.hidden = false;
      $$('.nome.tocando').forEach(function (n) { n.classList.remove('tocando'); });
      var nome = b.closest('.nome'); if (nome) nome.classList.add('tocando');
    });
  });

  /* ================= Janela: set no YouTube (sem cookies) e foto em cores ================= */
  var janela = $('#janela'), palco = $('.janela-palco', janela);
  var voltarSom = false, origem = null;
  janela.addEventListener('close', function () {
    palco.innerHTML = '';
    if (voltarSom) tocar();
    voltarSom = false;
    if (origem) origem.focus();
  });
  $('.janela-fechar', janela).addEventListener('click', function () { janela.close(); });
  janela.addEventListener('click', function (e) { if (e.target === janela) janela.close(); });
  function abreJanela(b, titulo, conteudo, pararSom) {
    origem = b;
    voltarSom = pararSom && tocando();
    if (voltarSom) audio.pause();
    $('#janela-t').textContent = titulo;
    palco.innerHTML = '';
    palco.appendChild(conteudo);
    janela.showModal();
  }
  $$('[data-youtube]').forEach(function (b) {
    b.addEventListener('click', function () {
      fechaGaveta();
      var fr = document.createElement('iframe');
      fr.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.getAttribute('data-youtube')) + '?autoplay=1&rel=0&modestbranding=1';
      fr.title = b.getAttribute('data-titulo');
      fr.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      fr.allowFullscreen = true;
      abreJanela(b, b.getAttribute('data-titulo'), fr, true);
    });
  });
  $$('[data-ampliar]').forEach(function (b) {
    b.addEventListener('click', function () {
      var im = document.createElement('img');
      im.src = b.getAttribute('data-ampliar');
      im.alt = b.getAttribute('data-alt');
      abreJanela(b, b.getAttribute('data-alt'), im, false);
    });
  });

  /* ================= Copiar bio ================= */
  function copia(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    return new Promise(function (ok, falha) {
      var t = document.createElement('textarea');
      t.value = texto; t.setAttribute('readonly', '');
      t.style.position = 'fixed'; t.style.opacity = '0';
      corpo.appendChild(t); t.select();
      try { if (document.execCommand('copy')) ok(); else falha(); } catch (e) { falha(e); }
      t.remove();
    });
  }
  $$('[data-copiar]').forEach(function (b) {
    var original = b.textContent;
    b.addEventListener('click', function () {
      var alvo = $(b.getAttribute('data-copiar'));
      copia($$('p', alvo).map(function (p) { return p.textContent; }).join('\n\n')).then(function () {
        b.textContent = b.getAttribute('data-ok'); b.classList.add('ok');
        setTimeout(function () { b.textContent = original; b.classList.remove('ok'); }, 2200);
      }, function () {
        var r = document.createRange(); r.selectNodeContents(alvo);
        var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      });
    });
  });

  /* ================= Cupom de booking: vai pronto para o WhatsApp da agência ================= */
  var cupom = $('.cupom');
  if (cupom) {
    var hoje = new Date(); hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
    var campoData = $('[name=data]', cupom); if (campoData) campoData.min = hoje.toISOString().slice(0, 10);
    cupom.addEventListener('submit', function (e) {
      e.preventDefault();
      var linhas = [cupom.getAttribute('data-ola')];
      $$('.campo', cupom).forEach(function (c) {
        var campo = $('input, textarea', c), v = campo.value.trim();
        if (!v) return;
        if (campo.type === 'date') { var d = new Date(v + 'T12:00:00'); if (!isNaN(d)) v = d.toLocaleDateString(raiz.lang, { day: '2-digit', month: 'long', year: 'numeric' }); }
        linhas.push($('span', c).textContent + ': ' + v);
      });
      var texto = linhas.join('\n');
      var status = $('.cupom-status', cupom), pre = $('.cupom-texto', cupom);
      pre.textContent = texto; pre.hidden = false;
      window.open(cupom.getAttribute('data-canal') + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      copia(texto).then(function () { status.textContent = cupom.getAttribute('data-ok'); }, function () { status.textContent = cupom.getAttribute('data-ok-sem-copia'); });
    });
  }
})();
