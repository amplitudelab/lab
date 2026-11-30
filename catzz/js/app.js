// Catzz · comportamento do site. Sem biblioteca, sem script inline (CSP script-src 'self').
// O site é um parque de diversões sombrio: o toque no ingresso liga "Dark Carnival" 16 batidas antes
// do primeiro drop e a abertura explode junto com ele. Depois tudo quica no kick (168 BPM), a
// montanha-russa anda no tempo da faixa e cada drop solta confete.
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
  var guarda = {
    grava: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* sem armazenamento */ } },
  };
  var mmss = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  var limita = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var css = function (el, k, v) { el.style.setProperty(k, v); };

  /* ---------- Variáveis que vêm do HTML (a CSP não deixa style="" no HTML) ---------- */
  $$('.queda').forEach(function (el) { css(el, '--x', el.getAttribute('data-x') + '%'); });
  $$('.lampada-letra').forEach(function (el, i) { css(el, '--i', String(i)); });

  /* ---------- Idioma: a escolha manual fica guardada ---------- */
  $$('[data-idioma-para]').forEach(function (a) {
    a.addEventListener('click', function () {
      guarda.grava('catzz:idioma', a.getAttribute('data-idioma-para') === 'en' ? 'en' : 'pt');
      guarda.grava('catzz:entrou', '1', true);
      if (location.hash) a.setAttribute('href', a.getAttribute('href').split('#')[0] + location.hash);
    });
  });

  /* ================= Som ================= */
  var audio = $('#audio');
  var BPM = parseFloat(audio.getAttribute('data-bpm')) || 168;
  var BATIDA = 60 / BPM;
  var FASE = parseFloat(audio.getAttribute('data-fase')) || 0;
  var ENTRADA = parseFloat(audio.getAttribute('data-entrada')) || 0;
  var DROP = parseFloat(audio.getAttribute('data-drop')) || 0;
  var DROPS = (audio.getAttribute('data-drops') || '').split(',').map(parseFloat).filter(function (x) { return !isNaN(x); });
  var ctx = null, analisador = null, dadosFreq = null;
  var botaoSom = $('.som');
  var hud = $('.hud');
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
    var p = audio.play();
    return p && p.then ? p : Promise.resolve();
  }
  function tocando() { return !audio.paused && !audio.ended; }
  function estadoSom() {
    var t = tocando();
    botaoSom.setAttribute('aria-pressed', String(t));
    $('.som-texto', botaoSom).textContent = botaoSom.getAttribute(t ? 'data-desligar' : 'data-ligar');
    botaoSom.setAttribute('aria-label', botaoSom.getAttribute(t ? 'data-desligar' : 'data-ligar'));
    var bp = $('.montanha-play');
    if (bp) { bp.classList.toggle('tocando', t); bp.setAttribute('aria-label', bp.getAttribute(t ? 'data-pausar' : 'data-tocar')); }
    raiz.classList.toggle('com-som', t);
  }
  botaoSom.addEventListener('click', function () {
    if (tocando()) { audio.pause(); guarda.grava('catzz:mudo', '1'); }
    else { tocar(audio.currentTime > 1 ? undefined : DROP - 8 * BATIDA); guarda.grava('catzz:mudo', ''); }
  });
  audio.addEventListener('play', estadoSom);
  audio.addEventListener('pause', estadoSom);
  // No fim, volta para o primeiro drop: o carnaval não fecha.
  audio.addEventListener('ended', function () { tocar(DROP); });

  /* ---------- Drops: confete e estrobo ---------- */
  var confete = $('.confete');
  var CORES = ['#7dff3a', '#ff2e88', '#ffcf4a', '#f2ecdf', '#8a4dff'];
  var aberturaAtiva = false;
  function soltaConfete() {
    if (reduz() || movimentoParado || aberturaAtiva) return;
    raiz.classList.remove('estrobo'); void raiz.offsetWidth; raiz.classList.add('estrobo');
    setTimeout(function () { raiz.classList.remove('estrobo'); }, 700);
    var n = leve() ? 36 : 70;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      s.style.setProperty('--x', (Math.random() * 100).toFixed(1) + 'vw');
      s.style.setProperty('--dx', ((Math.random() - 0.5) * 40).toFixed(1) + 'vw');
      s.style.setProperty('--giro', ((Math.random() - 0.5) * 1440).toFixed(0) + 'deg');
      s.style.setProperty('--d', (Math.random() * 0.4).toFixed(2) + 's');
      s.style.setProperty('--dur', (1.6 + Math.random() * 1.4).toFixed(2) + 's');
      s.style.setProperty('--cor', CORES[i % CORES.length]);
      if (i % 3 === 0) s.className = 'fita';
      frag.appendChild(s);
    }
    confete.appendChild(frag);
    setTimeout(function () { confete.innerHTML = ''; }, 3600);
  }
  var ultimoT = 0;
  audio.addEventListener('timeupdate', function () {
    var t = audio.currentTime;
    if (t > ultimoT && t - ultimoT < 1.5) DROPS.forEach(function (d) { if (ultimoT < d && t >= d) soltaConfete(); });
    ultimoT = t;
  });

  /* ---------- Pulso: --bumbo e --baixo ---------- */
  // No Hard Bounce o kick é tudo: cai na cabeça da batida e manda o resto quicar.
  // Com som, a força vem dos graves medidos agora; sem som, um pulso sintético a 168 BPM.
  var ultB = -1, ultX = -1, suaveB = 0, suaveX = 0;
  var t0 = performance.now(), ultimoSintetico = 0;
  function pulso(agora) {
    requestAnimationFrame(pulso);
    // No celular sem som não há pulso sintético: cada quadro recalcularia a página inteira.
    if (movimentoParado || reduz() || (leve() && !tocando())) {
      if (ultB !== 0) { css(raiz, '--bumbo', '0'); css(raiz, '--baixo', '0'); ultB = ultX = 0; }
      return;
    }
    var b = 0, x = 0;
    if (tocando() && analisador) {
      analisador.getByteFrequencyData(dadosFreq);
      var s = 0;
      for (var i = 1; i < 5; i++) s += dadosFreq[i];
      var forca = limita((s / 4 - 120) / 120, 0, 1);
      var pos = (((audio.currentTime - FASE) / BATIDA) % 1 + 1) % 1;
      if (pos < 0.3) b = forca; else x = forca * 0.7;
    } else {
      // sem som, 30 quadros por segundo bastam (cada troca recalcula o estilo da página)
      if (agora - ultimoSintetico < 32) return;
      ultimoSintetico = agora;
      var fase = (((agora - t0) / 1000) / BATIDA) % 1;
      b = Math.exp(-fase * 6) * 0.55;
      x = fase > 0.45 && fase < 0.75 ? 0.25 : 0;
    }
    suaveB += (b - suaveB) * (b > suaveB ? 0.75 : 0.2);
    suaveX += (x - suaveX) * (x > suaveX ? 0.6 : 0.25);
    if (Math.abs(suaveB - ultB) > 0.01) { ultB = suaveB; css(raiz, '--bumbo', suaveB.toFixed(3)); }
    if (Math.abs(suaveX - ultX) > 0.01) { ultX = suaveX; css(raiz, '--baixo', suaveX.toFixed(3)); }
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

  /* ================= Entrada (o ingresso) e abertura ================= */
  var entrada = $('#entrada');
  var abertura = $('#abertura');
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
    limite = setTimeout(fechar, 10500);
    // Com som, o vídeo segue o relógio da faixa: o logo explode junto com o drop.
    // Só corrige se o atraso passar de 0,25 s, e no máximo uma vez por segundo: em aparelho lento,
    // corrigir toda hora faz o vídeo ficar preso buscando o quadro e não andar.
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
    guarda.grava('catzz:entrou', '1', true);
    entrada.classList.add('rasgando');
    setTimeout(function () { entrada.classList.add('saindo'); }, 380);
    setTimeout(function () { entrada.hidden = true; entrada.classList.remove('saindo', 'rasgando'); }, 900);
    if (comSom) {
      tocar(ENTRADA).then(function () { rodaAbertura(true); }, function () { rodaAbertura(false); });
    } else {
      rodaAbertura(false);
    }
  }
  (function () {
    var pular = params.has('semabertura') || (location.hash && location.hash !== '#picadeiro');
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

  /* ================= Vídeos de fundo: carregam perto da tela, pausam fora ================= */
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

  /* ================= Montanha-russa: o carrinho anda no tempo da faixa ================= */
  var montanha = $('.montanha-palco');
  var rolo = $('.montanha-rolo');
  var carrinho = $('.carrinho');
  var luz = $('.trilho--luz');
  var agoraEl = $('.montanha-agora');
  var hudTempo = $('.hud-tempo');
  var YS = montanha ? montanha.getAttribute('data-ys').split(',').map(parseFloat) : [];
  var MH = montanha ? parseFloat(montanha.getAttribute('data-mh')) : 300;
  var DUR = montanha ? parseFloat(montanha.getAttribute('data-duracao')) : 1;
  function alturaEm(f) { // f de 0 a 1 ao longo da faixa → y no viewBox
    var x = limita(f, 0, 1) * (YS.length - 1), i = Math.floor(x), r = x - i;
    var a = YS[i], b = YS[Math.min(YS.length - 1, i + 1)];
    return a + (b - a) * r;
  }
  $$('.queda').forEach(function (q) {
    var f = parseFloat(q.getAttribute('data-x')) / 100;
    css(q, '--y', ((alturaEm(f) / MH) * 100).toFixed(2) + '%');
    q.addEventListener('click', function () { tocar(parseFloat(q.getAttribute('data-ir')) - 4 * BATIDA); });
  });
  var ultimoCarro = -1;
  function andaCarrinho() {
    requestAnimationFrame(andaCarrinho);
    if (!montanha) return;
    var t = audio.currentTime || 0;
    if (Math.abs(t - ultimoCarro) < 0.02) return;
    ultimoCarro = t;
    var f = limita(t / DUR, 0, 1);
    var y = alturaEm(f), y2 = alturaEm(f + 0.004);
    var w = rolo.clientWidth, h = rolo.clientHeight;
    var ang = Math.atan2(((y2 - y) / MH) * h, 0.004 * w) * 180 / Math.PI;
    carrinho.style.transform = 'translate3d(' + (f * w).toFixed(1) + 'px,' + ((y / MH) * h).toFixed(1) + 'px,0) rotate(' + ang.toFixed(1) + 'deg)';
    luz.style.strokeDashoffset = (1000 - f * 1000).toFixed(1);
    agoraEl.textContent = mmss(t);
    hudTempo.textContent = mmss(t);
    // no celular o trilho é mais largo que a tela: a janela acompanha o carrinho
    if (leve() && tocando() && !arrastandoMontanha) {
      var alvo = f * w - montanha.clientWidth * 0.4;
      if (Math.abs(montanha.scrollLeft - alvo) > 40) montanha.scrollLeft = alvo;
    }
  }
  var arrastandoMontanha = false, soltouEm = 0;
  if (montanha) {
    montanha.addEventListener('pointerdown', function () { arrastandoMontanha = true; });
    addEventListener('pointerup', function () { if (arrastandoMontanha) { soltouEm = Date.now(); setTimeout(function () { if (Date.now() - soltouEm >= 2900) arrastandoMontanha = false; }, 3000); } });
    $('.montanha-play').addEventListener('click', function () { if (tocando()) audio.pause(); else tocar(audio.currentTime > 1 ? undefined : DROP - 8 * BATIDA); });
    requestAnimationFrame(andaCarrinho);
  }

  /* ================= Cenas presas ================= */
  var cenas = $$('[data-cena]').map(function (el) { return { el: el, tipo: el.getAttribute('data-cena'), p: -1 }; });
  function progresso(el) {
    var r = el.getBoundingClientRect();
    var total = r.height - innerHeight;
    if (total <= 0) return { p: r.top < 0 ? 1 : 0, viva: r.bottom > 0 && r.top < innerHeight, r: r };
    return { p: limita(-r.top / total, 0, 1), viva: r.bottom > 0 && r.top < innerHeight, r: r };
  }

  var apresentador = $('.apresentador');
  var palavras = $$('.apresentador .palavra');
  var acesas = -1;
  function cenaApresentador(p) {
    css(apresentador, '--p', p.toFixed(4));
    var n = Math.floor(limita((p - 0.05) / 0.75, 0, 1) * palavras.length);
    if (n !== acesas) { palavras.forEach(function (w, i) { w.classList.toggle('acesa', i < n); }); acesas = n; }
    apresentador.classList.toggle('fim', p > 0.84);
  }


  var tunel = $('.trem-tunel'), trilhoTrem = $('.trem-trilho');
  function medeTrem() {
    if (!tunel) return;
    if (leve() || reduz()) { tunel.style.height = ''; trilhoTrem.style.transform = ''; return; }
    var extra = trilhoTrem.scrollWidth - innerWidth;
    tunel.style.height = (Math.max(0, extra) + innerHeight * 1.15).toFixed(0) + 'px';
  }
  function cenaTrem(p) {
    if (leve() || reduz()) return;
    var extra = Math.max(0, trilhoTrem.scrollWidth - innerWidth);
    trilhoTrem.style.transform = 'translate3d(' + (-p * extra).toFixed(1) + 'px,0,0)';
    css(tunel, '--p', p.toFixed(4));
  }


  var pedido = false;
  function quadro() {
    pedido = false;
    var medidas = cenas.map(function (c) { return progresso(c.el); });
    topo.classList.toggle('topo--solido', scrollY > 40);
    cenas.forEach(function (c, i) {
      var g = medidas[i];
      if (reduz() || !g.viva) return;
      if (Math.abs(g.p - c.p) < 0.0005) return;
      c.p = g.p;
      if (c.tipo === 'apresentador') cenaApresentador(g.p);
      else if (c.tipo === 'trem') cenaTrem(g.p);
    });
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', function () { medeTrem(); cenas.forEach(function (c) { c.p = -1; }); pede(); }, { passive: true });
  addEventListener('load', function () { medeTrem(); pede(); });
  medeTrem();
  pede();
  mqReduz.addEventListener('change', function () { medeTrem(); pede(); });

  // O letreiro acende quando entra na tela.
  var letreiro = $('.letreiro');
  if (letreiro) {
    if (!('IntersectionObserver' in window) || reduz()) letreiro.classList.add('aceso');
    else new IntersectionObserver(function (es) { letreiro.classList.toggle('aceso', es[0].isIntersecting); }, { threshold: 0.4 }).observe(letreiro);
  }

  /* ================= Fundo vivo: os vídeos das noites atrás da página ================= */
  // Dois vídeos se revezam: enquanto um passa, o outro já carrega o próximo, e a troca é um
  // corte cruzado. Começa depois da entrada e para com a aba escondida ou o movimento parado.
  var fundoVivo = $('.fundo-vivo');
  if (fundoVivo && !reduz() && !economia) {
    var lista = fundoVivo.getAttribute('data-videos').split(',').map(function (par) { var p = par.split('|'); return leve() ? p[1] : p[0]; });
    var vids = $$('video', fundoVivo), vez = 0, proximo = 1;
    var carrega = function (v, i) { v.src = lista[i % lista.length]; v.load(); };
    var mostra = function () {
      var v = vids[vez];
      if (movimentoParado || document.hidden) return;
      var p = v.play(); if (p && p.catch) p.catch(function () { /* fica o fundo escuro */ });
      v.classList.add('ativo');
      vids[1 - vez].classList.remove('ativo');
    };
    vids.forEach(function (v) {
      v.addEventListener('ended', function () {
        if (v !== vids[vez]) return;
        var velho = vez; vez = 1 - vez;
        mostra();
        setTimeout(function () { vids[velho].pause(); carrega(vids[velho], ++proximo); }, 900);
      });
    });
    var comeca = function () {
      if (aberturaAtiva || corpo.classList.contains('preso')) { depoisDaAbertura.push(comeca); return; }
      carrega(vids[0], 0); carrega(vids[1], 1);
      vids[0].addEventListener('canplay', mostra, { once: true });
      fundoVivo.classList.add('ligado');
    };
    if (document.readyState === 'complete') setTimeout(comeca, 400); else addEventListener('load', function () { setTimeout(comeca, 400); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) vids.forEach(desliga); else if (fundoVivo.classList.contains('ligado')) mostra(); });
    botaoMov.addEventListener('click', function () { if (movimentoParado) vids.forEach(desliga); else mostra(); });
  }

  /* ================= SoundCloud só carrega quando pedem ================= */
  var caixaAberta = null;
  $$('[data-soundcloud]').forEach(function (b) {
    b.addEventListener('click', function () {
      var caixa = $('.sc-caixa', b.closest('.sc-faixa, .sc-destaque'));
      if (caixaAberta && caixaAberta !== caixa) { caixaAberta.innerHTML = ''; caixaAberta.hidden = true; }
      var fr = document.createElement('iframe');
      fr.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(b.getAttribute('data-soundcloud')) + '&color=%237dff3a&auto_play=true&hide_related=true&show_comments=false&show_teaser=false&visual=false';
      fr.title = 'SoundCloud · ' + b.getAttribute('data-titulo');
      fr.allow = 'autoplay; encrypted-media';
      fr.loading = 'lazy';
      if (tocando()) audio.pause();
      caixa.innerHTML = '';
      caixa.appendChild(fr);
      caixa.hidden = false;
      caixaAberta = caixa;
    });
  });

  /* ================= Filmes inteiros, com som ================= */
  var player = $('#player'), palcoPlayer = $('.player-palco', player);
  var voltarSom = false, origemFilme = null;
  player.addEventListener('close', function () {
    palcoPlayer.innerHTML = '';
    if (voltarSom) tocar();
    voltarSom = false;
    if (origemFilme) origemFilme.focus();
  });
  $('.player-fechar', player).addEventListener('click', function () { player.close(); });
  player.addEventListener('click', function (e) { if (e.target === player) player.close(); });
  $$('[data-filme]').forEach(function (b) {
    b.addEventListener('click', function () {
      origemFilme = b;
      voltarSom = tocando();
      if (voltarSom) audio.pause();
      $('#player-t').textContent = b.getAttribute('data-titulo');
      var v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'metadata';
      v.poster = b.getAttribute('data-capa');
      v.src = b.getAttribute('data-filme');
      v.setAttribute('aria-label', b.getAttribute('data-titulo'));
      palcoPlayer.innerHTML = '';
      palcoPlayer.appendChild(v);
      player.showModal();
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* a pessoa aperta o play */ });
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

  /* ================= Pedido de booking ================= */
  var form = $('.pedido');
  if (form) {
    var hoje = new Date(); hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
    var campoData = $('[name=data]', form); if (campoData) campoData.min = hoje.toISOString().slice(0, 10);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var linhas = [form.getAttribute('data-ola')];
      $$('.campo', form).forEach(function (c) {
        var campo = $('input, textarea', c), v = campo.value.trim();
        if (!v) return;
        if (campo.type === 'date') { var d = new Date(v + 'T12:00:00'); if (!isNaN(d)) v = d.toLocaleDateString(raiz.lang, { day: '2-digit', month: 'long', year: 'numeric' }); }
        linhas.push($('span', c).textContent + ': ' + v);
      });
      var texto = linhas.join('\n');
      var canal = form.getAttribute('data-canal');
      var status = $('.pedido-status', form), pre = $('.pedido-texto', form);
      pre.textContent = texto; pre.hidden = false;
      if (/^mailto:/.test(canal)) location.href = canal + '?subject=' + encodeURIComponent('Booking · Catzz') + '&body=' + encodeURIComponent(texto);
      else if (/^https:\/\/wa\.me\//.test(canal)) window.open(canal + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      else if (canal) window.open(canal, '_blank', 'noopener');
      copia(texto).then(function () { status.textContent = form.getAttribute('data-ok'); }, function () { status.textContent = form.getAttribute('data-ok-sem-copia'); });
    });
  }
})();
