// Éden · comportamento do site. Sem biblioteca, sem script inline (CSP script-src 'self').
// A música da página é o próprio Éden ao vivo: o vídeo do festival que abre o site. O toque da
// entrada liga o som 16 batidas antes do drop, a abertura floresce até ele e, daí em diante, tudo
// respira no bumbo e no baixo. Na jornada, a rolagem abre o filtro: da introspecção ao ápice.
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
  var limita = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var css = function (el, k, v) { el.style.setProperty(k, v); };

  /* ---------- Variáveis que vêm do HTML (a CSP não deixa style="" no HTML) ---------- */
  $$('.retrato').forEach(function (el) { css(el, '--luz', el.getAttribute('data-luz')); });
  $$('.peca').forEach(function (el, i) { css(el, '--d', (Math.min(i, 30) * 0.035).toFixed(3) + 's'); });
  $$('.nome').forEach(function (el, i) { css(el, '--k', String(i)); });

  /* ---------- Idioma: a escolha manual fica guardada ---------- */
  $$('[data-idioma-para]').forEach(function (a) {
    a.addEventListener('click', function () {
      guarda.grava('eden:idioma', a.getAttribute('data-idioma-para') === 'en' ? 'en' : 'pt');
      guarda.grava('eden:entrou', '1', true);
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
  var LOOP_INI = parseFloat(audio.getAttribute('data-loop-ini')) || DROP;
  var LOOP_FIM = parseFloat(audio.getAttribute('data-loop-fim')) || 0;
  var ctx = null, analisador = null, filtro = null, dadosFreq = null;
  var botaoSom = $('.som');
  var hud = $('.hud');
  var movimentoParado = false;

  // Na entrada só os metadados; o resto carrega quando a pessoa toca.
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
      filtro.Q.value = 0.7;
      analisador = ctx.createAnalyser();
      analisador.fftSize = 1024;
      analisador.smoothingTimeConstant = 0.35;
      // O analisador lê antes do filtro: o pulso continua inteiro mesmo com o som abafado.
      // (o analisador fica ligado à saída por um ganho zero: alguns navegadores só o leem assim)
      var mudo = ctx.createGain();
      mudo.gain.value = 0;
      fonte.connect(analisador);
      analisador.connect(mudo);
      mudo.connect(ctx.destination);
      fonte.connect(filtro);
      filtro.connect(ctx.destination);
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
    botaoSom.setAttribute('aria-label', botaoSom.getAttribute(t ? 'data-desligar' : 'data-ligar'));
    raiz.classList.toggle('com-som', t);
  }
  botaoSom.addEventListener('click', function () {
    if (tocando()) { audio.pause(); guarda.grava('eden:mudo', '1'); }
    else { tocar(audio.currentTime > 1 ? undefined : DROP - 8 * BATIDA); guarda.grava('eden:mudo', ''); }
  });
  audio.addEventListener('play', estadoSom);
  audio.addEventListener('pause', estadoSom);
  // A gravação volta para o drop num compasso inteiro: a pista não para.
  audio.addEventListener('timeupdate', function () { if (LOOP_FIM && audio.currentTime >= LOOP_FIM) audio.currentTime = LOOP_INI + (audio.currentTime - LOOP_FIM); });
  audio.addEventListener('ended', function () { tocar(LOOP_INI); });

  /* ---------- Filtro: as partes calmas abafam o som; a jornada abre aos poucos ---------- */
  var hzAtual = 20000, hzJornada = 0;
  var hzSecoes = $$('[data-filtro]');
  var barraFiltro = $('.hud-filtro');
  function hzDasSecoes() {
    var meio = innerHeight / 2, hz = 20000;
    hzSecoes.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top < meio && r.bottom > meio) hz = Math.min(hz, parseFloat(s.getAttribute('data-filtro')));
    });
    return hz;
  }
  function ajustaFiltro(hzLido) {
    var hz = hzJornada || hzLido;
    if (Math.abs(hz - hzAtual) < 1) return;
    hzAtual = hz;
    // 0 (fechado, 400 Hz) a 1 (aberto, 20 kHz), em escala de oitavas
    var aberto = limita(Math.log(hz / 400) / Math.log(20000 / 400), 0, 1);
    css(raiz, '--filtro', aberto.toFixed(3));
    if (!filtro || !ctx) return;
    try { filtro.frequency.setTargetAtTime(hz, ctx.currentTime, 0.25); } catch (e) { filtro.frequency.value = hz; }
  }

  /* ---------- Pulso: --bumbo e --baixo ---------- */
  // No progressive o bumbo cai na cabeça da batida e o baixo entre elas. Com som, a força vem
  // dos graves medidos agora; a posição na grade da gravação diz se é bumbo ou baixo.
  // Sem som, um pulso sintético a 145 BPM faz o mesmo, mais suave.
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
      var forca = limita((s / 4 - 110) / 130, 0, 1);
      var pos = (((audio.currentTime - FASE) / BATIDA) % 1 + 1) % 1;
      if (pos < 0.24) b = forca; else x = forca * 0.8;
    } else {
      var fase = (((agora - t0) / 1000) / BATIDA) % 1;
      b = Math.exp(-fase * 5) * 0.5;
      x = fase > 0.4 ? Math.exp(-((fase - 0.5) * 2 % 1) * 4) * 0.25 : 0;
    }
    suaveB += (b - suaveB) * (b > suaveB ? 0.6 : 0.14);
    suaveX += (x - suaveX) * (x > suaveX ? 0.5 : 0.18);
    if (Math.abs(suaveB - ultB) > 0.01) { ultB = suaveB; css(raiz, '--bumbo', suaveB.toFixed(3)); }
    if (Math.abs(suaveX - ultX) > 0.01) { ultX = suaveX; css(raiz, '--baixo', suaveX.toFixed(3)); }
  }
  requestAnimationFrame(pulso);

  // Parar o movimento (HUD): congela o pulso, as animações e os vídeos de fundo.
  var botaoMov = $('.hud-movimento');
  botaoMov.addEventListener('click', function () {
    movimentoParado = !movimentoParado;
    botaoMov.setAttribute('aria-pressed', String(movimentoParado));
    $('.sr', botaoMov).textContent = botaoMov.getAttribute(movimentoParado ? 'data-seguir' : 'data-pausar');
    raiz.classList.toggle('parado', movimentoParado);
    if (movimentoParado) { fundos.forEach(desliga); etapaVideos.forEach(desliga); desliga(janela); }
    else { revisaFundos(); etapaAtual = null; pede(); revisaJanela(); }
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
      setTimeout(function () { abertura.hidden = true; abertura.classList.remove('saindo'); video.removeAttribute('src'); video.load(); }, 700);
      ['keydown', 'wheel', 'touchmove'].forEach(function (t) { removeEventListener(t, fechar); });
    }
    video.addEventListener('ended', fechar);
    video.addEventListener('error', fechar);
    abertura.addEventListener('click', fechar);
    ['keydown', 'wheel', 'touchmove'].forEach(function (t) { addEventListener(t, fechar, { passive: true }); });
    // Se não começar em 4 s, entra no site; nunca passa de 11 s.
    espera = setTimeout(function () { if (video.paused) fechar(); }, 4000);
    limite = setTimeout(fechar, 11000);
    // Com som, o vídeo segue o relógio da gravação: a flor abre junto com o drop.
    if (comSom) prende = setInterval(function () {
      if (video.paused || !tocando()) return;
      var alvo = audio.currentTime - ENTRADA;
      if (alvo > 0 && alvo < video.duration - 0.2 && Math.abs(video.currentTime - alvo) > 0.12) video.currentTime = alvo;
    }, 200);
    var p = video.play();
    if (p && p.catch) p.catch(fechar);
  }
  function entrar(comSom) {
    guarda.grava('eden:entrou', '1', true);
    entrada.classList.add('saindo');
    setTimeout(function () { entrada.hidden = true; entrada.classList.remove('saindo'); }, 500);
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
    // A gravação e a abertura carregam depois da página: não disputam banda com a primeira tela.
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
  var fundos = $$('video[data-src]').filter(function (v) { return !v.classList.contains('etapa-video') && !v.classList.contains('janela-video'); });
  var visiveis = new Set();
  function poeFonte(v) {
    if (v.getAttribute('src')) return;
    var src = leve() && v.getAttribute('data-src-m') ? v.getAttribute('data-src-m') : v.getAttribute('data-src');
    v.setAttribute('src', src);
    v.addEventListener('playing', function () { v.classList.add('tocando'); }, { once: true });
  }
  function liga(v) {
    if (reduz() || economia || movimentoParado) return;
    poeFonte(v);
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* fica a capa */ });
  }
  function desliga(v) { if (v && !v.paused) v.pause(); }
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
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { fundos.forEach(desliga); etapaVideos.forEach(desliga); desliga(janela); }
    else { revisaFundos(); etapaAtual = null; pede(); revisaJanela(); }
  });

  /* ---------- A janela da primeira tela: o vídeo que é o som da página ---------- */
  // Com som, o vídeo segue o relógio da gravação (ele começa no segundo 40 dela). Sem som, ele
  // repete sozinho o trecho do drop.
  var janela = $('.janela-video');
  var J_INI = parseFloat(janela.getAttribute('data-inicio')) || 0;
  var J_LOOP_A = (parseFloat(janela.getAttribute('data-loop-ini')) || J_INI) - J_INI;
  var J_LOOP_B = (parseFloat(janela.getAttribute('data-loop-fim')) || 0) - J_INI;
  var janelaVisivel = true;
  function revisaJanela() {
    if (reduz() || economia || movimentoParado || document.hidden || aberturaAtiva || corpo.classList.contains('preso') || !janelaVisivel) { desliga(janela); return; }
    poeFonte(janela);
    if (janela.paused) { var p = janela.play(); if (p && p.catch) p.catch(function () { /* fica a capa */ }); }
  }
  function sincronizaJanela() {
    if (janela.paused) return;
    if (tocando()) {
      var alvo = audio.currentTime - J_INI;
      if (alvo < 0) alvo = J_LOOP_A;
      if (Math.abs(janela.currentTime - alvo) > 0.15) janela.currentTime = alvo;
    } else if (J_LOOP_B && janela.currentTime >= J_LOOP_B) janela.currentTime = J_LOOP_A;
  }
  janela.addEventListener('loadedmetadata', function () { if (!tocando()) janela.currentTime = J_LOOP_A; });
  janela.addEventListener('timeupdate', sincronizaJanela);
  janela.addEventListener('ended', function () { janela.currentTime = J_LOOP_A; revisaJanela(); });
  setInterval(sincronizaJanela, 1000);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { janelaVisivel = es[0].isIntersecting; revisaJanela(); }, { rootMargin: '10% 0px' }).observe($('.inicio'));
  }
  // Só começa depois da entrada: não disputa banda com a gravação e a abertura.
  var depoisJanela = function () { if (aberturaAtiva || corpo.classList.contains('preso')) { depoisDaAbertura.push(depoisJanela); return; } revisaJanela(); };
  if (document.readyState === 'complete') setTimeout(depoisJanela, 150); else addEventListener('load', function () { setTimeout(depoisJanela, 150); });

  /* ================= Cenas presas: a rolagem vira tempo ================= */
  var cenas = $$('[data-cena]').map(function (el) { return { el: el, tipo: el.getAttribute('data-cena'), p: -1 }; });
  function progresso(el) {
    var r = el.getBoundingClientRect();
    var total = r.height - innerHeight;
    if (total <= 0) return { p: r.top < 0 ? 1 : 0, viva: r.bottom > 0 && r.top < innerHeight };
    return { p: limita(-r.top / total, 0, 1), viva: r.bottom > 0 && r.top < innerHeight };
  }

  // Quem é: a foto sobe do fundo e as palavras acendem uma a uma.
  var sobre = $('.sobre');
  var palavras = $$('.sobre .palavra');
  var acesas = -1;
  function cenaSobre(p) {
    css(sobre, '--p', p.toFixed(4));
    var n = Math.floor(limita((p - 0.06) / 0.78, 0, 1) * palavras.length);
    if (n !== acesas) {
      palavras.forEach(function (w, i) { w.classList.toggle('acesa', i < n); });
      acesas = n;
    }
    sobre.classList.toggle('fim', p > 0.86);
  }

  // A jornada: cinco noites, da introspecção ao ápice. Cada uma abre mais o filtro.
  var jornada = $('.jornada');
  var etapas = $$('.etapa');
  var etapaVideos = etapas.map(function (e) { return $('video', e); });
  var nos = $$('.no');
  var etapaAtual = null;
  var HZ = etapas.map(function (e) { return parseFloat(e.getAttribute('data-hz')) || 20000; });
  function cenaJornada(p, viva) {
    css(jornada, '--p', p.toFixed(4));
    var N = etapas.length;
    var pos = limita(p * N, 0, N - 0.001);
    var k = Math.floor(pos);
    // filtro: desliza entre a etapa atual e a próxima (em oitavas), só enquanto a cena está na tela
    if (viva) {
      var f = pos - k, a = HZ[k], b = HZ[Math.min(N - 1, k + 1)];
      var m = f < 0.7 ? 0 : (f - 0.7) / 0.3;
      hzJornada = Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * m);
    } else hzJornada = 0;
    // fora da tela a cena só guarda a etapa; vídeo nenhum carrega
    var chave = viva ? k : -1 - k;
    if (chave !== etapaAtual) {
      etapaAtual = chave;
      jornada.setAttribute('data-etapa', String(k));
      etapas.forEach(function (e, i) { e.classList.toggle('ativa', i === k); e.classList.toggle('passada', i < k); });
      nos.forEach(function (n, i) { n.classList.toggle('ativo', i === k); n.classList.toggle('passado', i < k); });
      etapaVideos.forEach(function (v, i) {
        if (i === k && viva) liga(v);
        else if (i === k + 1 && viva) { if (!v.getAttribute('src') && !reduz() && !economia) { poeFonte(v); v.preload = 'auto'; } desliga(v); }
        else desliga(v);
      });
    }
    if (!viva) etapaVideos.forEach(desliga);
    else if (etapaVideos[k] && etapaVideos[k].paused) liga(etapaVideos[k]);
  }

  // Retratos: cada um abre no anterior por uma pétala que cresce.
  var retratos = $$('.retrato');
  function cenaRetratos(p) {
    var n = retratos.length;
    var pos = p * (n - 1) * 1.1;
    retratos.forEach(function (r, k) {
      if (k === 0) return;
      var v = limita(pos - (k - 1), 0, 1);
      v = v * v * (3 - 2 * v);
      css(r, '--r', v.toFixed(3));
      r.classList.toggle('cheio', v >= 0.999);
      r.style.visibility = v <= 0.001 ? 'hidden' : '';
    });
  }

  var pedido = false;
  var jornadaViva = false;
  function quadro() {
    pedido = false;
    // primeiro todas as leituras de layout, depois as escritas (sem reflow forçado)
    var medidas = cenas.map(function (c) { return progresso(c.el); });
    var hzLido = hzDasSecoes();
    topo.classList.toggle('topo--solido', scrollY > 40);
    jornadaViva = false;
    cenas.forEach(function (c, i) {
      var g = medidas[i];
      if (c.tipo === 'jornada') {
        jornadaViva = g.viva;
        if (g.viva || c.p !== -2) { cenaJornada(reduz() ? limita(g.p, 0, 1) : g.p, g.viva); c.p = g.viva ? g.p : -2; }
        return;
      }
      if (reduz() || !g.viva) return;
      if (Math.abs(g.p - c.p) < 0.0005) return;
      c.p = g.p;
      if (c.tipo === 'sobre') cenaSobre(g.p);
      else if (c.tipo === 'retratos') cenaRetratos(g.p);
    });
    ajustaFiltro(hzLido);
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', function () { cenas.forEach(function (c) { c.p = -1; }); etapaAtual = null; pede(); }, { passive: true });
  addEventListener('load', pede);
  pede();
  mqReduz.addEventListener('change', function () { etapaAtual = null; pede(); });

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

  /* ================= Galeria: as peças florescem ao entrar na tela ================= */
  var grade = $('.galeria-grade');
  var nomes = $('.nomes');
  [grade, nomes].forEach(function (el) {
    if (!el) return;
    if (!('IntersectionObserver' in window) || reduz()) { el.classList.add('aberta'); return; }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { el.classList.add('aberta'); io.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(el);
  });
  if (grade) {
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

  /* ================= Pedido de booking: monta o texto, copia e abre o canal (se houver) ================= */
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
      if (/^mailto:/.test(canal)) location.href = canal + '?subject=' + encodeURIComponent('Booking · Éden') + '&body=' + encodeURIComponent(texto);
      else if (/^https:\/\/wa\.me\//.test(canal)) window.open(canal + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      else if (canal) window.open(canal, '_blank', 'noopener');
      copia(texto).then(function () { status.textContent = form.getAttribute('data-ok'); }, function () { status.textContent = form.getAttribute('data-ok-sem-copia'); });
    });
  }
})();
