// Impact Groove · comportamento do site. Sem biblioteca, sem script inline (CSP script-src 'self').
// O site é um live do começo ao fim: a música (o lançamento "My LSD Song") entra no toque da
// entrada, a abertura explode no primeiro drop e, daí em diante, tudo pulsa no bumbo e no baixo.
(function () {
  'use strict';

  var raiz = document.documentElement;
  var corpo = document.body;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var mqReduz = matchMedia('(prefers-reduced-motion: reduce)');
  var mqCelular = matchMedia('(max-width: 899px)');
  var mqFino = matchMedia('(pointer: fine)');
  var economia = !!(navigator.connection && navigator.connection.saveData);
  var reduz = function () { return mqReduz.matches; };
  var leve = function () { return mqCelular.matches; };
  var params = new URLSearchParams(location.search);
  var guarda = {
    ler: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    grava: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* sem armazenamento */ } },
  };
  var mmss = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  var limita = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var css = function (el, k, v) { el.style.setProperty(k, v); };

  /* ---------- Variáveis que vêm do HTML (a CSP não deixa style="" no HTML) ---------- */
  $$('.letra[data-i]').forEach(function (el) { css(el, '--i', el.getAttribute('data-i')); });
  $$('.onda-drop').forEach(function (el) { css(el, '--x', el.getAttribute('data-x') + '%'); });
  $$('.retrato').forEach(function (el) { css(el, '--fundo', el.getAttribute('data-fundo')); css(el, '--tinta-r', el.getAttribute('data-tinta')); });
  var TILES = ['#ffd60a', '#ff8a00', '#1f6fe0', '#f1efe9', '#ff5a0a'];
  $$('.peca').forEach(function (el, i) {
    var a = (i * 137.5) * Math.PI / 180, d = 40 + (i % 5) * 12;
    css(el, '--dx', (Math.cos(a) * d).toFixed(1) + 'vw');
    css(el, '--dy', (Math.sin(a) * d * 0.6).toFixed(1) + 'vh');
    css(el, '--rot', (((i * 53) % 90) - 45) + 'deg');
    css(el, '--d', (Math.min(i, 40) * 0.025).toFixed(3) + 's');
    if (el.classList.contains('peca--foto')) css(el, '--tile', TILES[i % TILES.length]);
  });

  /* ---------- Idioma: a escolha manual fica guardada ---------- */
  $$('[data-idioma-para]').forEach(function (a) {
    a.addEventListener('click', function () {
      guarda.grava('impactgroove:idioma', a.getAttribute('data-idioma-para') === 'en' ? 'en' : 'pt');
      guarda.grava('impactgroove:entrou', '1', true);
      if (location.hash) a.setAttribute('href', a.getAttribute('href').split('#')[0] + location.hash);
    });
  });

  /* ================= Som ================= */
  var audio = $('#audio');
  var BPM = parseFloat(audio.getAttribute('data-bpm')) || 145;
  var BATIDA = 60 / BPM;
  var FASE = parseFloat(audio.getAttribute('data-fase')) || 0;
  var ENTRADA = parseFloat(audio.getAttribute('data-entrada')) || 0;
  var onda = $('.onda');
  var DROP1 = ENTRADA + 8 * BATIDA;
  var ctx = null, analisador = null, filtro = null, dadosFreq = null;
  var botaoSom = $('.som');
  var hud = $('.hud');
  var movimentoParado = false;

  // Na entrada só os metadados; o resto da faixa carrega quando a pessoa toca.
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
      filtro = ctx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 20000;
      filtro.Q.value = 0.6;
      analisador = ctx.createAnalyser();
      analisador.fftSize = 1024;
      analisador.smoothingTimeConstant = 0.35;
      fonte.connect(filtro);
      filtro.connect(analisador);
      analisador.connect(ctx.destination);
      dadosFreq = new Uint8Array(analisador.frequencyBinCount);
    } catch (e) { ctx = null; analisador = null; filtro = null; }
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
    var bp = $('.onda-play');
    if (bp) {
      bp.classList.toggle('tocando', t);
      bp.setAttribute('aria-label', bp.getAttribute(t ? 'data-pausar' : 'data-tocar'));
    }
    raiz.classList.toggle('com-som', t);
  }
  botaoSom.addEventListener('click', function () {
    if (tocando()) { audio.pause(); guarda.grava('impactgroove:mudo', '1'); }
    else { tocar(audio.currentTime > 1 ? undefined : DROP1 - 4 * BATIDA); guarda.grava('impactgroove:mudo', ''); }
  });
  audio.addEventListener('play', estadoSom);
  audio.addEventListener('pause', estadoSom);
  // No fim da faixa, volta para o primeiro drop: a festa não para.
  audio.addEventListener('ended', function () { tocar(DROP1); });

  // Filtro por trecho: as partes calmas (história, press kit) abafam um pouco a faixa.
  function ajustaFiltro(hz) {
    if (!filtro || !ctx) return;
    try { filtro.frequency.setTargetAtTime(hz, ctx.currentTime, 0.35); } catch (e) { filtro.frequency.value = hz; }
  }
  if ('IntersectionObserver' in window) {
    var comFiltro = $$('[data-filtro]');
    var ativos = {};
    var ioFiltro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { ativos[e.target.id] = e.isIntersecting ? parseFloat(e.target.getAttribute('data-filtro')) : 0; });
      var hz = 20000;
      Object.keys(ativos).forEach(function (k) { if (ativos[k]) hz = Math.min(hz, ativos[k]); });
      ajustaFiltro(hz);
    }, { rootMargin: '-45% 0px -45% 0px' });
    comFiltro.forEach(function (s) { ioFiltro.observe(s); });
  }

  /* ---------- Pulso: --bumbo e --baixo ---------- */
  // No psytrance o bumbo cai na cabeça da batida e o baixo nas três semicolcheias seguintes.
  // Com som, a força vem dos graves medidos agora; a posição na batida (pela grade da faixa)
  // diz se é bumbo ou baixo. Sem som, um pulso sintético a 145 BPM faz o mesmo.
  var ultB = -1, ultX = -1, suaveB = 0, suaveX = 0;
  var t0 = performance.now();
  function pulso(agora) {
    requestAnimationFrame(pulso);
    if (movimentoParado || reduz()) {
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
      if (pos < 0.22) b = forca; else x = forca * 0.85;
    } else {
      var fase = (((agora - t0) / 1000) / BATIDA) % 1;
      b = Math.exp(-fase * 6) * 0.7;
      x = fase > 0.25 ? Math.exp(-((fase * 4) % 1) * 4) * 0.45 : 0;
    }
    suaveB += (b - suaveB) * (b > suaveB ? 0.7 : 0.18);
    suaveX += (x - suaveX) * (x > suaveX ? 0.7 : 0.22);
    if (Math.abs(suaveB - ultB) > 0.01) { ultB = suaveB; css(raiz, '--bumbo', suaveB.toFixed(3)); }
    if (Math.abs(suaveX - ultX) > 0.01) { ultX = suaveX; css(raiz, '--baixo', suaveX.toFixed(3)); }
  }
  requestAnimationFrame(pulso);

  // HUD e onda do lançamento: tempo e progresso da faixa.
  var hudTempo = $('.hud-tempo'), hudBarra = $('.hud-barra');
  var ondaPos = onda ? $('.onda-pos', onda) : null, ondaAgora = onda ? $('.onda-agora', onda) : null;
  var duracao = onda ? parseFloat(onda.getAttribute('data-duracao')) : 0;
  var arrastando = false;
  function pintaTempo() {
    var t = audio.currentTime || 0, d = audio.duration || duracao || 1;
    hudTempo.textContent = mmss(t);
    css(hudBarra, '--progresso', ((t / d) * 100).toFixed(2) + '%');
    if (onda && !arrastando) {
      css(onda, '--onda-p', ((t / d) * 100).toFixed(2) + '%');
      ondaPos.value = t;
      ondaPos.setAttribute('aria-valuetext', mmss(t) + ' / ' + mmss(d));
      ondaAgora.textContent = mmss(t);
    }
  }
  audio.addEventListener('timeupdate', pintaTempo);
  if (onda) {
    $('.onda-play').addEventListener('click', function () { if (tocando()) audio.pause(); else tocar(); });
    ondaPos.addEventListener('input', function () {
      arrastando = true;
      var t = parseFloat(ondaPos.value);
      css(onda, '--onda-p', ((t / duracao) * 100).toFixed(2) + '%');
      ondaAgora.textContent = mmss(t);
    });
    ondaPos.addEventListener('change', function () { arrastando = false; tocar(parseFloat(ondaPos.value)); });
    $$('.onda-drop', onda).forEach(function (b) { b.addEventListener('click', function () { tocar(parseFloat(b.getAttribute('data-ir')) - 2 * BATIDA); }); });
  }

  // Parar o movimento (HUD): congela o pulso, as animações e os vídeos de fundo.
  var botaoMov = $('.hud-movimento');
  botaoMov.addEventListener('click', function () {
    movimentoParado = !movimentoParado;
    botaoMov.setAttribute('aria-pressed', String(movimentoParado));
    $('.sr', botaoMov).textContent = botaoMov.getAttribute(movimentoParado ? 'data-seguir' : 'data-pausar');
    raiz.classList.toggle('parado', movimentoParado);
    if (movimentoParado) fundos.forEach(desliga); else revisaFundos();
  });

  /* ================= Entrada e abertura ================= */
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
  // A abertura começa a carregar enquanto a pessoa lê a entrada, para tocar no instante do toque.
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
      setTimeout(function () { abertura.hidden = true; abertura.classList.remove('saindo'); video.removeAttribute('src'); video.load(); }, 520);
      ['keydown', 'wheel', 'touchmove'].forEach(function (t) { removeEventListener(t, fechar); });
    }
    video.addEventListener('ended', fechar);
    video.addEventListener('error', fechar);
    abertura.addEventListener('click', fechar);
    ['keydown', 'wheel', 'touchmove'].forEach(function (t) { addEventListener(t, fechar, { passive: true }); });
    // Se não começar em 4 s, entra no site; nunca passa de 10 s.
    espera = setTimeout(function () { if (video.paused) fechar(); }, 4000);
    limite = setTimeout(fechar, 10000);
    // Com som, o vídeo segue o relógio da faixa o tempo todo: a explosão cai junto com o drop.
    if (comSom) prende = setInterval(function () {
      if (video.paused || !tocando()) return;
      var alvo = audio.currentTime - ENTRADA;
      if (alvo > 0 && alvo < video.duration - 0.2 && Math.abs(video.currentTime - alvo) > 0.12) video.currentTime = alvo;
    }, 200);
    var p = video.play();
    if (p && p.catch) p.catch(fechar);
  }
  function entrar(comSom) {
    guarda.grava('impactgroove:entrou', '1', true);
    entrada.classList.add('saindo');
    setTimeout(function () { entrada.hidden = true; entrada.classList.remove('saindo'); }, 360);
    if (comSom) {
      tocar(ENTRADA).then(function () { rodaAbertura(true); }, function () { rodaAbertura(false); });
    } else {
      rodaAbertura(false);
    }
  }
  (function () {
    var pular = params.has('semabertura') || (location.hash && location.hash !== '#inicio');
    if (pular) { liberaSite(); return; }
    entrada.hidden = false;
    corpo.classList.add('preso');
    // Pré-carrega a faixa e a abertura enquanto a pessoa lê a entrada.
    // A abertura só começa a carregar depois da página: não disputa banda com a primeira imagem.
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
      var src = leve() && v.getAttribute('data-src-m') ? v.getAttribute('data-src-m') : v.getAttribute('data-src');
      v.setAttribute('src', src);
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
    }, { rootMargin: '25% 0px 25% 0px' });
    var observa = function () {
      if (aberturaAtiva) { depoisDaAbertura.push(observa); return; }
      fundos.forEach(function (v) { ioVideo.observe(v); });
    };
    if (document.readyState === 'complete') setTimeout(observa, 200);
    else addEventListener('load', function () { setTimeout(observa, 200); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) fundos.forEach(desliga); else revisaFundos(); });

  // A viagem do lançamento anda no tempo da faixa: o loop começa num compasso conhecido dela.
  var viagem = $('.lanc-video');
  function sincroniza() {
    if (!viagem || viagem.paused || !tocando()) return;
    var ini = parseFloat(viagem.getAttribute('data-sinc')), L = parseFloat(viagem.getAttribute('data-loop'));
    var alvo = (((audio.currentTime - ini) % L) + L) % L;
    var dif = Math.abs(viagem.currentTime - alvo);
    if (dif > 0.12 && dif < L - 0.12) viagem.currentTime = alvo;
  }
  if (viagem) { viagem.addEventListener('playing', sincroniza); setInterval(sincroniza, 2000); }

  /* ================= Cenas presas: a rolagem vira tempo ================= */
  var cenas = $$('[data-cena]').map(function (el) { return { el: el, tipo: el.getAttribute('data-cena'), p: -1 }; });
  function progresso(el) {
    var r = el.getBoundingClientRect();
    var total = r.height - innerHeight;
    if (total <= 0) return { p: r.top < 0 ? 1 : 0, viva: r.bottom > 0 && r.top < innerHeight };
    return { p: limita(-r.top / total, 0, 1), viva: r.bottom > -100 && r.top < innerHeight + 100 };
  }

  // Lançamento: título vindo do fundo, frases de quadrinho e o painel com a onda.
  var lanc = $('.lancamento');
  var orbita = $$('.orbita-foto');
  function cenaLancamento(p) {
    css(lanc, '--p', p.toFixed(4));
    var etapa = p < 0.16 ? 0 : p < 0.25 ? 1 : p < 0.34 ? 2 : p < 0.43 ? 3 : p < 0.52 ? 4 : 5;
    if (lanc.getAttribute('data-etapa') !== String(etapa)) lanc.setAttribute('data-etapa', String(etapa));
    var R = Math.min(innerWidth, 1400) * (leve() ? 0.42 : 0.36);
    orbita.forEach(function (f, i) {
      var ang = (p * 540 + i * 120) * Math.PI / 180;
      var x = Math.sin(ang) * R, z = Math.cos(ang) * R * 0.9 - R * 0.4, y = Math.sin(ang * 2 + i) * innerHeight * 0.06;
      var op = limita((p - 0.06) * 8, 0, 1) * (etapa === 5 ? 0.35 : 1);
      f.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotate(' + (Math.sin(ang) * 12).toFixed(1) + 'deg)';
      f.style.opacity = op.toFixed(2);
    });
  }

  // História: as figurinhas vêm do fundo do estúdio e as palavras acendem.
  var historia = $('.historia');
  var fotosHist = $$('.corredor-foto');
  var palavras = $$('.historia .palavra');
  $$('.historia .frase[data-f="4"] .palavra').forEach(function (w) { w.setAttribute('data-quente', ''); });
  var acesas = -1;
  function cenaHistoria(p) {
    var N = fotosHist.length;
    fotosHist.forEach(function (f, k) {
      var local = p * (N + 0.4) - k * 0.92;
      var z = -2400 + local * 2600;
      var op = local < 0 ? 0 : local < 0.18 ? local / 0.18 : local > 1.05 ? Math.max(0, 1 - (local - 1.05) * 6) : 1;
      var lado = k % 2 ? 1 : -1;
      var x = lado * (leve() ? 8 : 10) * (1 - local) + lado * 2;
      f.style.transform = 'translate3d(' + x.toFixed(2) + 'vw,' + ((k % 3) - 1) * 4 + 'vh,' + z.toFixed(0) + 'px) rotate(' + (lado * (6 - local * 4)).toFixed(1) + 'deg)';
      f.style.opacity = op.toFixed(2);
    });
    var n = Math.floor(limita((p - 0.04) / 0.8, 0, 1) * palavras.length);
    if (n !== acesas) {
      palavras.forEach(function (w, i) {
        w.classList.toggle('acesa', i < n);
        w.classList.toggle('quente', i < n && w.hasAttribute('data-quente'));
      });
      acesas = n;
    }
    historia.classList.toggle('fim', p > 0.86);
  }

  // Live: a rolagem vertical anda pelas noites na horizontal (só no desktop).
  var noites = $('.noites'), trilho = $('.noites-trilho');
  function medeNoites() {
    if (!noites) return;
    if (leve() || reduz()) { noites.style.height = ''; trilho.style.transform = ''; return; }
    var extra = trilho.scrollWidth - innerWidth;
    noites.style.height = (Math.max(0, extra) + innerHeight * 1.2).toFixed(0) + 'px';
  }
  function cenaNoites(p) {
    if (leve() || reduz()) return;
    var extra = Math.max(0, trilho.scrollWidth - innerWidth);
    trilho.style.transform = 'translate3d(' + (-p * extra).toFixed(1) + 'px,0,0)';
  }

  // Retratos: cada um abre no anterior pela janela em forma de explosão.
  var retratos = $$('.retrato');
  function cenaRetratos(p) {
    var n = retratos.length;
    var pos = p * (n - 1) * 1.08;
    retratos.forEach(function (r, k) {
      if (k === 0) return;
      var v = limita(pos - (k - 1), 0, 1);
      v = v * v * (3 - 2 * v);
      css(r, '--r', v.toFixed(3));
      r.classList.toggle('cheio', v >= 0.999);
      r.style.visibility = v <= 0.001 ? 'hidden' : '';
    });
  }

  // Fitas: cada uma corre conforme passa pela tela.
  var fitas = $$('.fitas, .rodape-fita');
  var figurinha = $('.inicio-figurinha');
  var pedido = false;
  function quadro() {
    pedido = false;
    topo.classList.toggle('topo--solido', scrollY > 40);
    css(raiz, '--rola', Math.min(scrollY, 2400).toFixed(0));
    fitas.forEach(function (f) {
      var r = f.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      css(f, '--rola', r.top.toFixed(0));
    });
    if (reduz()) return;
    cenas.forEach(function (c) {
      var g = progresso(c.el);
      if (!g.viva) return;
      if (Math.abs(g.p - c.p) < 0.0005) return;
      c.p = g.p;
      if (c.tipo === 'lancamento') cenaLancamento(g.p);
      else if (c.tipo === 'historia') cenaHistoria(g.p);
      else if (c.tipo === 'noites') cenaNoites(g.p);
      else if (c.tipo === 'retratos') cenaRetratos(g.p);
    });
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', function () { medeNoites(); cenas.forEach(function (c) { c.p = -1; }); pede(); }, { passive: true });
  addEventListener('load', function () { medeNoites(); pede(); });
  medeNoites();
  pede();
  mqReduz.addEventListener('change', function () { medeNoites(); pede(); });

  // Ponteiro: luz e paralaxe (só mouse).
  var pedidoMouse = false, mx = 0, my = 0;
  addEventListener('pointermove', function (e) {
    if (!mqFino.matches || reduz()) return;
    mx = (e.clientX / innerWidth) * 2 - 1;
    my = (e.clientY / innerHeight) * 2 - 1;
    if (!pedidoMouse) {
      pedidoMouse = true;
      requestAnimationFrame(function () { pedidoMouse = false; css(raiz, '--mx', mx.toFixed(3)); css(raiz, '--my', my.toFixed(3)); });
    }
  }, { passive: true });

  /* ================= Números que explodem ================= */
  var formata = function (n, alvo) { return alvo >= 1000 ? String(Math.round(n)) : String(Math.round(n)); };
  if ('IntersectionObserver' in window) {
    var ioNum = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        ioNum.unobserve(e.target);
        e.target.classList.add('visto');
        var el = $('.numero-conta', e.target), alvo = parseFloat(el.getAttribute('data-alvo'));
        if (reduz()) { el.textContent = formata(alvo, alvo); return; }
        var de = alvo >= 1000 ? alvo - 40 : 0, ini = performance.now(), dur = 1300;
        (function passo(t) {
          var k = limita((t - ini) / dur, 0, 1), v = de + (alvo - de) * (1 - Math.pow(1 - k, 3));
          el.textContent = formata(v, alvo);
          if (k < 1) requestAnimationFrame(passo);
        })(ini);
      });
    }, { threshold: 0.5 });
    $$('.numero').forEach(function (n) {
      var el = $('.numero-conta', n);
      if (!reduz()) el.textContent = el.getAttribute('data-alvo') >= 1000 ? String(el.getAttribute('data-alvo') - 40) : '0';
      ioNum.observe(n);
    });
  }

  /* ================= Parede de impacto ================= */
  var grade = $('.parede-grade');
  if (grade) {
    if (!('IntersectionObserver' in window) || reduz()) grade.classList.add('montada');
    else {
      var ioParede = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { grade.classList.add('montada'); ioParede.disconnect(); }
      }, { rootMargin: '0px 0px -20% 0px' });
      ioParede.observe(grade);
    }
    var lente = $('#lente'), lenteImg = $('.lente-img', lente), legenda = $('.lente-legenda', lente);
    var pecas = $$('.peca-botao'), atualPeca = 0, origemLente = null;
    var mostra = function (i) {
      atualPeca = (i + pecas.length) % pecas.length;
      var b = pecas[atualPeca];
      lenteImg.src = b.getAttribute('data-cheia');
      lenteImg.alt = b.getAttribute('aria-label');
      lenteImg.width = parseInt(b.getAttribute('data-w'), 10);
      lenteImg.height = parseInt(b.getAttribute('data-h'), 10);
      css(lenteImg, '--w', b.getAttribute('data-w') + 'px');
      legenda.textContent = b.getAttribute('aria-label');
    };
    pecas.forEach(function (b, i) { b.addEventListener('click', function () { origemLente = b; mostra(i); lente.showModal(); }); });
    $('.lente-fechar', lente).addEventListener('click', function () { lente.close(); });
    $('.lente-ir--ant', lente).addEventListener('click', function () { mostra(atualPeca - 1); });
    $('.lente-ir--prox', lente).addEventListener('click', function () { mostra(atualPeca + 1); });
    lente.addEventListener('click', function (e) { if (e.target === lente) lente.close(); });
    lente.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostra(atualPeca - 1); if (e.key === 'ArrowRight') mostra(atualPeca + 1); });
    lente.addEventListener('close', function () { if (origemLente) origemLente.focus(); });
  }

  /* ================= Filmes inteiros, com som ================= */
  var player = $('#player'), palco = $('.player-palco', player);
  var voltarSom = false, origemFilme = null;
  player.addEventListener('close', function () {
    palco.innerHTML = '';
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
      palco.className = 'player-palco player-palco--' + b.getAttribute('data-formato');
      var v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'metadata';
      v.poster = b.getAttribute('data-capa');
      v.src = b.getAttribute('data-filme');
      v.setAttribute('aria-label', b.getAttribute('data-titulo'));
      palco.innerHTML = '';
      palco.appendChild(v);
      player.showModal();
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* a pessoa aperta o play */ });
    });
  });

  /* ================= SoundCloud só carrega quando pedem ================= */
  $$('[data-soundcloud]').forEach(function (b) {
    b.addEventListener('click', function () {
      var caixa = $('.sc-caixa', b.closest('.lanc-painel, .demons'));
      var f = document.createElement('iframe');
      f.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(b.getAttribute('data-soundcloud')) + '&color=%23ff5a0a&auto_play=true&hide_related=true&show_comments=false&show_teaser=false';
      f.title = 'SoundCloud · ' + b.getAttribute('data-titulo');
      f.allow = 'autoplay; encrypted-media';
      f.loading = 'lazy';
      if (tocando()) audio.pause();
      caixa.innerHTML = '';
      caixa.appendChild(f);
      caixa.hidden = false;
      b.hidden = true;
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

  /* ================= Pedido de booking: monta o texto, copia e abre a DM ================= */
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
      // A conversa abre dentro do clique (depois disso o navegador bloquearia como pop-up).
      if (/^mailto:/.test(canal)) location.href = canal + '?subject=' + encodeURIComponent('Booking · Impact Groove') + '&body=' + encodeURIComponent(texto);
      else if (/^https:\/\/wa\.me\//.test(canal)) window.open(canal + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      else if (canal) window.open(canal, '_blank', 'noopener');
      copia(texto).then(function () { status.textContent = form.getAttribute('data-ok'); }, function () { status.textContent = form.getAttribute('data-ok-sem-copia'); });
    });
  }
})();
