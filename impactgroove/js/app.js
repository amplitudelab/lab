// Impact Groove · comportamento do site. Sem biblioteca, sem script inline (CSP script-src 'self').
// O site é um live do começo ao fim: a música ("Ciranda pra Janaina") entra no toque da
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
  var BPM = parseFloat(audio.getAttribute('data-bpm')) || 146;
  var BATIDA = 60 / BPM;
  var FASE = parseFloat(audio.getAttribute('data-fase')) || 0;
  var ENTRADA = parseFloat(audio.getAttribute('data-entrada')) || 0;
  var onda = $('.onda');
  var DROP1 = parseFloat(audio.getAttribute('data-drop')) || 0;
  var VOLTA = parseFloat(audio.getAttribute('data-volta')) || DROP1;
  var ctx = null, analisador = null, filtro = null, dadosFreq = null;
  var botaoSom = $('.som');
  var hud = $('.hud');
  var hudSom = $('.hud-som');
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
    hudSom.classList.toggle('tocando', t);
    $('.sr', hudSom).textContent = hudSom.getAttribute(t ? 'data-pausar' : 'data-tocar');
    raiz.classList.toggle('com-som', t);
  }
  // O botão do topo e o do canto (HUD) fazem a mesma coisa: tocam e param a música.
  function alternaSom() {
    if (tocando()) { audio.pause(); guarda.grava('impactgroove:mudo', '1'); }
    else { tocar(audio.currentTime > 1 ? undefined : DROP1 - 4 * BATIDA); guarda.grava('impactgroove:mudo', ''); }
  }
  botaoSom.addEventListener('click', alternaSom);
  hudSom.addEventListener('click', alternaSom);
  // A música da página nunca toca junto com um player do SoundCloud aberto: ele fecha.
  audio.addEventListener('play', function () {
    estadoSom();
    $$('.sc-caixa').forEach(function (c) {
      if (c.hidden) return;
      c.innerHTML = ''; c.hidden = true;
      var b = $('[data-soundcloud]', c.parentNode); if (b) b.hidden = false;
    });
  });
  audio.addEventListener('pause', estadoSom);
  // No fim do trecho, volta para a subida do primeiro drop: a festa não para.
  audio.addEventListener('ended', function () { tocar(VOLTA); });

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
  // diz se é bumbo ou baixo. Sem som, um pulso sintético a 146 BPM faz o mesmo.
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

  // Parar o movimento (rodapé): congela o pulso, as animações e os vídeos de fundo.
  var botaoMov = $('.movimento');
  botaoMov.addEventListener('click', function () {
    movimentoParado = !movimentoParado;
    botaoMov.setAttribute('aria-pressed', String(movimentoParado));
    botaoMov.textContent = botaoMov.getAttribute(movimentoParado ? 'data-seguir' : 'data-pausar');
    raiz.classList.toggle('parado', movimentoParado);
    if (movimentoParado) fundos.forEach(desliga); else revisaFundos();
  });

  /* ================= Entrada e abertura ================= */
  var entrada = $('#entrada');
  var abertura = $('#abertura');
  var aberturaAtiva = false;
  var depoisDaAbertura = [];
  function liberaSite() {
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
  var entrou = false;
  function entrar(comSom, semAbertura) {
    if (entrou) return;
    entrou = true;
    guarda.grava('impactgroove:entrou', '1', true);
    entrada.classList.add('saindo');
    setTimeout(function () { entrada.hidden = true; entrada.classList.remove('saindo'); }, 360);
    if (semAbertura) {
      liberaSite();
    } else if (comSom) {
      tocar(ENTRADA).then(function () { rodaAbertura(true); }, function () { rodaAbertura(false); });
    } else {
      rodaAbertura(false);
    }
  }
  (function () {
    var pular = params.has('semabertura') || (location.hash && location.hash !== '#inicio');
    if (pular) { liberaSite(); return; }
    entrada.hidden = false;
    // A entrada não prende a rolagem: quem rolar já cai no site, sem som.
    addEventListener('load', function () {
      setTimeout(function () {
        var de = scrollY;
        addEventListener('scroll', function rolou() {
          if (entrada.hidden || entrou) { removeEventListener('scroll', rolou); return; }
          if (Math.abs(scrollY - de) > 40) { removeEventListener('scroll', rolou); entrar(false, true); }
        }, { passive: true });
      }, 100);
    });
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
  var filmeAberto = false; // com um filme aberto, os fundos param: a conexão fica toda para ele
  function liga(v) {
    if (reduz() || economia || movimentoParado || filmeAberto) return;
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
    // O vídeo foi feito em 145 BPM; anda um pouco mais rápido para casar com a faixa.
    var ritmo = parseFloat(viagem.getAttribute('data-ritmo')) || 1;
    viagem.playbackRate = ritmo;
    var alvo = ((((audio.currentTime - ini) * ritmo) % L) + L) % L;
    var dif = Math.abs(viagem.currentTime - alvo);
    if (dif > 0.12 && dif < L - 0.12) viagem.currentTime = alvo;
  }
  if (viagem) { viagem.addEventListener('playing', sincroniza); setInterval(sincroniza, 2000); }

  /* ================= Cenas: tocam sozinhas quando aparecem, no próprio tempo ================= */
  // Nenhuma animação depende da posição da rolagem: a página rola livre e a cena segue tocando.
  function aoAparecer(el, parte, f) {
    if (!el) return;
    if (reduz() || !('IntersectionObserver' in window)) { f(true); return; }
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); f(false); }
    }, { rootMargin: '0px 0px -' + parte + '% 0px' });
    io.observe(el);
  }
  function anima(ms, passo) {
    var ini = performance.now();
    (function q(t) { var k = limita((t - ini) / ms, 0, 1); passo(k); if (k < 1) requestAnimationFrame(q); })(ini);
  }

  // Faixa em destaque: as letras do título vêm do fundo e as figurinhas orbitam o painel sem parar.
  var lanc = $('.lancamento');
  var orbita = $$('.orbita-foto');
  if (!reduz()) css(lanc, '--p', '0');
  aoAparecer($('.lanc-titulo'), 12, function (ja) {
    if (ja) css(lanc, '--p', '1');
    else anima(1300, function (k) { css(lanc, '--p', (k * 0.45).toFixed(4)); });
  });
  var orbitaViva = false, orbitaGiro = 0, orbitaAntes = 0;
  function giraOrbita(t) {
    if (!orbitaViva || reduz()) { orbitaViva = false; orbitaAntes = 0; return; }
    if (orbitaAntes && !movimentoParado) orbitaGiro += Math.min(t - orbitaAntes, 60) * 0.024;
    orbitaAntes = t;
    var R = Math.min(innerWidth, 1500) * (leve() ? 0.42 : 0.4);
    orbita.forEach(function (f, i) {
      var ang = (orbitaGiro + i * 120) * Math.PI / 180;
      var x = Math.sin(ang) * R, z = Math.cos(ang) * R * 0.9 - R * 0.4, y = Math.sin(ang * 2 + i) * innerHeight * 0.06;
      f.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotate(' + (Math.sin(ang) * 12).toFixed(1) + 'deg)';
    });
    requestAnimationFrame(giraOrbita);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    var v = es[es.length - 1].isIntersecting;
    if (v && !orbitaViva) { orbitaViva = true; requestAnimationFrame(giraOrbita); } else if (!v) orbitaViva = false;
  }).observe(lanc);

  // História: "3, 2, 1", o Marcello explode e a cor da foto invade a seção em forma de estrela.
  // Depois as fotos trocam sozinhas (com som, a cada 8 batidas da faixa) e a frase da vez acende junto.
  var historia = $('.historia');
  var palavras = $$('.historia .palavra'), frases = $$('.historia .frase');
  aoAparecer($('.frases'), 10, function (ja) {
    var acende = function (k) {
      var n = Math.ceil(k * palavras.length);
      palavras.forEach(function (w, i) { w.classList.toggle('acesa', i < n); });
      if (k >= 1) historia.classList.add('fim');
    };
    if (ja) acende(1); else anima(1500, acende);
  });
  var cena = $('.palco3'), herois = $$('.heroi'), conta = $('.palco3-conta'), onda3 = $('.historia-onda');
  var podeAnimar = !!(cena.animate && window.IntersectionObserver);
  var heroiN = -1, cenaPronta = false, cenaVisivel = false, cenaEspera = 0, cenaCompasso = -1;
  // Estrela de 18 pontas em volta de (x, y): a mesma quantidade de pontos no começo e no fim.
  function estrela(x, y, r, giro) {
    var p = [];
    for (var i = 0; i < 36; i++) {
      var a = (i * 10 + giro) * Math.PI / 180, q = i % 2 ? r * 0.66 : r * (1 + ((i * 7) % 5) * 0.07);
      p.push((x + Math.cos(a) * q).toFixed(1) + 'px ' + (y + Math.sin(a) * q).toFixed(1) + 'px');
    }
    return 'polygon(' + p.join(',') + ')';
  }
  function estilhaca(cores) {
    var raio = Math.min(cena.offsetWidth, cena.offsetHeight) * 0.75;
    for (var i = 0; i < (leve() ? 9 : 16); i++) (function (i, n) {
      var e = document.createElement('span'), a = (i / n) * Math.PI * 2 + 0.2, d = raio * (0.75 + ((i * 37) % 10) / 18);
      e.className = 'estilhaco';
      e.style.background = cores[i % cores.length];
      cena.insertBefore(e, cena.children[1]);
      e.animate([
        { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d).toFixed(0) + 'px) scale(' + (0.6 + (i % 4) * 0.35) + ') rotate(' + (200 + i * 40) + 'deg)', opacity: 1, offset: 0.7 },
        { transform: 'translate(' + (Math.cos(a) * d * 1.25).toFixed(0) + 'px,' + (Math.sin(a) * d * 1.25 + 60).toFixed(0) + 'px) scale(0) rotate(' + (300 + i * 40) + 'deg)', opacity: 0 }
      ], { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = function () { e.remove(); };
    })(i, leve() ? 9 : 16);
  }
  function mostraHeroi(n) {
    n = (n + herois.length) % herois.length;
    if (n === heroiN) return;
    var sai = herois[heroiN], entra = herois[n], fundo = entra.getAttribute('data-fundo'), cor = entra.getAttribute('data-estrela');
    heroiN = n;
    herois.forEach(function (h, i) { h.classList.add('pronto'); h.classList.toggle('ativo', i === n); h.setAttribute('aria-hidden', String(i !== n)); });
    frases.forEach(function (f, i) { f.classList.toggle('ativa', Math.min(i, herois.length - 1) === n); });
    css(cena, '--estrela', cor);
    if (!podeAnimar || reduz()) { historia.style.backgroundColor = fundo; return; }
    if (sai) sai.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.18) rotate(' + (n % 2 ? 7 : -7) + 'deg)' }], { duration: 200, easing: 'ease-in' });
    entra.animate([
      { opacity: 0, transform: 'translateY(35%) scale(.3) rotate(' + (n % 2 ? -22 : 22) + 'deg)' },
      { opacity: 1, transform: 'translateY(-2%) scale(1.07) rotate(' + (n % 2 ? 3 : -3) + 'deg)', offset: 0.5 },
      { opacity: 1, transform: 'translateY(1%) scale(.985) rotate(0deg)', offset: 0.75 },
      { opacity: 1, transform: 'none' }
    ], { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)' });
    // A onda nasce atrás da foto e cresce até cobrir a seção inteira.
    var s = historia.getBoundingClientRect(), c = cena.getBoundingClientRect();
    var x = c.left - s.left + c.width / 2, y = c.top - s.top + c.height * 0.55;
    var fim = Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y)) / 0.62;
    onda3.style.backgroundColor = fundo;
    onda3.style.visibility = 'visible';
    onda3.animate([{ clipPath: estrela(x, y, 20, 0) }, { clipPath: estrela(x, y, fim, 28) }], { duration: 650, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = function () {
      if (heroiN === n) { historia.style.backgroundColor = fundo; onda3.style.visibility = 'hidden'; }
    };
    estilhaca([cor, '#0a0a0b', '#ffffff']);
  }
  function compasso() { return tocando() ? Math.floor((audio.currentTime - FASE) / (BATIDA * 8)) : -1; }
  function comecaCena(ja) {
    if (ja || !podeAnimar) { mostraHeroi(0); cenaPronta = true; return; }
    [3, 2, 1].forEach(function (n, i) {
      setTimeout(function () {
        conta.textContent = n;
        conta.animate([{ transform: 'scale(2.2) rotate(-10deg)', opacity: 0 }, { transform: 'scale(1) rotate(-4deg)', opacity: 1, offset: 0.35 }, { transform: 'scale(.7) rotate(4deg)', opacity: 0 }], { duration: BATIDA * 1000, fill: 'both' });
      }, i * BATIDA * 1000);
    });
    setTimeout(function () { conta.textContent = ''; mostraHeroi(0); cenaPronta = true; cenaEspera = performance.now() + 3300; cenaCompasso = compasso(); }, 3 * BATIDA * 1000);
  }
  if (podeAnimar && !reduz()) herois.forEach(function (h) { h.classList.add('pronto'); });
  aoAparecer(cena, 25, comecaCena);
  $('.palco3-troca').addEventListener('click', function () { if (!cenaPronta) return; cenaEspera = performance.now() + 6000; mostraHeroi(heroiN + 1); });
  if (podeAnimar) {
    // As cinco fotos ficam decodificadas antes da cena, para nenhuma troca mostrar um campo vazio.
    var ioHist = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      ioHist.disconnect();
      herois.forEach(function (h) { var g = $('img', h); g.decoding = 'sync'; g.loading = 'eager'; if (g.decode) g.decode().catch(function () { /* carrega depois */ }); });
    }, { rootMargin: '150% 0px' });
    ioHist.observe(historia);
    new IntersectionObserver(function (es) { cenaVisivel = es[es.length - 1].isIntersecting; }, { threshold: 0.3 }).observe(cena);
    setInterval(function () {
      if (!cenaPronta || !cenaVisivel || document.hidden || movimentoParado || reduz()) return;
      var agora = performance.now(), c = compasso(), virou = c !== cenaCompasso;
      cenaCompasso = c;
      if (agora < cenaEspera - (c >= 0 ? 1500 : 0) || (c >= 0 && !virou)) return;
      cenaEspera = agora + 3300;
      mostraHeroi(heroiN + 1);
    }, 60);
  }

  // Retratos: clique, setas ou deslize para o lado trocam a foto; cada uma abre na anterior
  // pela janela em forma de explosão. A rolagem da página nunca fica presa aqui.
  var retratos = $$('.retrato');
  var posRet = 0, alvoRet = 0, quadroRet = 0;
  function pintaRetratos() {
    retratos.forEach(function (r, k) {
      if (k === 0) return;
      var v = limita(posRet - (k - 1), 0, 1);
      css(r, '--r', v.toFixed(3));
      r.classList.toggle('cheio', v >= 0.999);
      r.style.visibility = v <= 0.001 ? 'hidden' : '';
    });
  }
  function vaiRetrato(i) {
    var n = retratos.length;
    alvoRet = (i + n) % n;
    cancelAnimationFrame(quadroRet);
    css($('.retratos-cab'), '--tinta-r', retratos[alvoRet].getAttribute('data-tinta'));
    var de = posRet, ini = performance.now(), dur = reduz() ? 0 : 550;
    retratos.forEach(function (r, k) { r.setAttribute('aria-hidden', String(k !== alvoRet)); });
    (function passo(t) {
      var k = dur ? limita((t - ini) / dur, 0, 1) : 1;
      posRet = de + (alvoRet - de) * (k * k * (3 - 2 * k));
      pintaRetratos();
      if (k < 1) quadroRet = requestAnimationFrame(passo);
    })(ini);
  }
  if (retratos.length) {
    vaiRetrato(0);
    // Com a seção na tela as fotos trocam sozinhas; se a pessoa mexer, a troca espera 8 s.
    var retVisivel = false, retEspera = 0;
    var mexeu = function () { retEspera = performance.now() + 8000; };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        var v = es[es.length - 1].isIntersecting;
        if (v && !retVisivel) retEspera = Math.max(retEspera, performance.now() + 2200);
        retVisivel = v;
      }, { rootMargin: '-35% 0px -35% 0px' }).observe($('.retratos'));
      setInterval(function () {
        if (!retVisivel || document.hidden || movimentoParado || reduz() || performance.now() < retEspera) return;
        retEspera = performance.now() + 2900;
        vaiRetrato(alvoRet + 1);
      }, 200);
    }
    // As sete fotos carregam quando a seção se aproxima, para a troca nunca mostrar um campo vazio.
    var carregaRet = function () { retratos.forEach(function (r) { var g = $('img', r); g.decoding = 'sync'; g.loading = 'eager'; if (g.decode) g.decode().catch(function () { /* carrega depois */ }); }); };
    if ('IntersectionObserver' in window) {
      var ioRet = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { carregaRet(); ioRet.disconnect(); } }, { rootMargin: '150% 0px' });
      ioRet.observe($('.retratos'));
    } else carregaRet();
    var pilha = $('.retratos-pilha'), toque = null, deslizou = false;
    $('.retratos-ir--ant').addEventListener('click', function () { mexeu(); vaiRetrato(alvoRet - 1); });
    $('.retratos-ir--prox').addEventListener('click', function () { mexeu(); vaiRetrato(alvoRet + 1); });
    pilha.addEventListener('pointerdown', function (e) { toque = { x: e.clientX, y: e.clientY }; deslizou = false; });
    pilha.addEventListener('pointerup', function (e) {
      if (!toque) return;
      var dx = e.clientX - toque.x, dy = e.clientY - toque.y;
      toque = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { deslizou = true; mexeu(); vaiRetrato(alvoRet + (dx < 0 ? 1 : -1)); }
    });
    pilha.addEventListener('pointercancel', function () { toque = null; });
    pilha.addEventListener('dragstart', function (e) { e.preventDefault(); });
    pilha.addEventListener('click', function () { if (!deslizou) { mexeu(); vaiRetrato(alvoRet + 1); } deslizou = false; });
  }

  // A rolagem só muda o fundo do topo; mais nada na página depende dela.
  var topoSolido = null;
  function pintaTopo() { var v = scrollY > 40; if (v !== topoSolido) { topoSolido = v; topo.classList.toggle('topo--solido', v); } }
  addEventListener('scroll', pintaTopo, { passive: true });
  pintaTopo();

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
  // Limpa na hora do fechamento: o evento 'close' pode atrasar e apagaria um filme aberto logo em seguida.
  function limpaFilme() {
    if (!filmeAberto || player.open) return;
    palco.innerHTML = '';
    filmeAberto = false;
    revisaFundos();
    if (voltarSom) tocar();
    voltarSom = false;
    if (origemFilme) origemFilme.focus();
  }
  function fechaFilme() { player.close(); limpaFilme(); }
  player.addEventListener('close', limpaFilme);
  $('.player-fechar', player).addEventListener('click', fechaFilme);
  player.addEventListener('click', function (e) { if (e.target === player) fechaFilme(); });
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
      filmeAberto = true;
      fundos.forEach(desliga);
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
