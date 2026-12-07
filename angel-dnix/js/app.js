// Angel D-Nix · comportamento do site. Sem biblioteca, sem script inline (CSP script-src 'self').
// O toque no triângulo liga "Sayná" 16 batidas antes do primeiro drop e a abertura explode junto com
// ele. A primeira tela é o símbolo virando janela: dentro dele, o vídeo do Ted anda no mesmo segundo
// da música, e a rolagem abre o triângulo até a pista tomar a tela inteira.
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
  var grava = function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* sem armazenamento */ } };
  var mmss = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  var limita = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var css = function (el, k, v) { el.style.setProperty(k, v); };
  var suave = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  /* ---------- Variáveis que vêm do HTML (a CSP não deixa style="" no HTML) ---------- */
  $$('.god-letra').forEach(function (el, i) { css(el, '--i', String(i)); });
  $$('.faixa-onda').forEach(function (el) { css(el, '--drop', el.getAttribute('data-drop') + '%'); });

  /* ---------- Idioma: a escolha manual fica guardada ---------- */
  $$('[data-idioma-para]').forEach(function (a) {
    a.addEventListener('click', function () {
      grava('angel-dnix:idioma', a.getAttribute('data-idioma-para') === 'en' ? 'en' : 'pt');
      if (location.hash) a.setAttribute('href', a.getAttribute('href').split('#')[0] + location.hash);
    });
  });

  /* ================= Som ================= */
  var audio = $('#audio');
  var previa = $('#previa');
  var BPM = parseFloat(audio.getAttribute('data-bpm')) || 143;
  var BATIDA = 60 / BPM;
  var FASE = parseFloat(audio.getAttribute('data-fase')) || 0;
  var ENTRADA = parseFloat(audio.getAttribute('data-entrada')) || 0;
  var DROP = parseFloat(audio.getAttribute('data-drop')) || 0;
  var ctx = null, analisador = null, dadosFreq = null;
  var botaoSom = $('.som');
  var hud = $('.hud');
  var hudFaixa = $('.hud-faixa'), hudTempo = $('.hud-tempo'), hudBpm = $('.hud-bpm b');
  var NOME_PRINCIPAL = hudFaixa.textContent;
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
      analisador = ctx.createAnalyser();
      analisador.fftSize = 1024;
      analisador.smoothingTimeConstant = 0.35;
      [audio, previa].forEach(function (el) { ctx.createMediaElementSource(el).connect(analisador); });
      analisador.connect(ctx.destination);
      dadosFreq = new Uint8Array(analisador.frequencyBinCount);
    } catch (e) { ctx = null; analisador = null; }
  }
  function vaiPara(el, t) {
    if (el.readyState >= 1) el.currentTime = t;
    else el.addEventListener('loadedmetadata', function () { el.currentTime = t; }, { once: true });
  }
  var gesto = false, desligou = false;
  function tocar(desde) {
    paraPrevia();
    carregaFonte(true);
    // o Web Audio (que lê os graves) só entra depois de um toque: antes disso ele nasce suspenso e emudeceria a música
    if (gesto) { preparaAudio(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
    if (typeof desde === 'number') vaiPara(audio, desde);
    var p = audio.play();
    return p && p.then ? p : Promise.resolve();
  }
  function tocando() { return !audio.paused && !audio.ended; }
  function previaTocando() { return !previa.paused && !previa.ended && !!previa.getAttribute('src'); }
  function algumSom() { return tocando() || previaTocando(); }
  function estadoSom() {
    var t = algumSom();
    botaoSom.setAttribute('aria-pressed', String(t));
    $('.som-texto', botaoSom).textContent = botaoSom.getAttribute(t ? 'data-desligar' : 'data-ligar');
    botaoSom.setAttribute('aria-label', botaoSom.getAttribute(t ? 'data-desligar' : 'data-ligar'));
    raiz.classList.toggle('com-som', t);
    marcaFaixas();
  }
  botaoSom.addEventListener('click', function () {
    if (algumSom()) { audio.pause(); paraPrevia(); desligou = true; }
    else { desligou = false; botaoSom.classList.remove('som--chama'); tocar(audio.currentTime > 1 ? undefined : DROP - 8 * BATIDA); }
  });
  ['play', 'pause', 'ended'].forEach(function (ev) { audio.addEventListener(ev, estadoSom); previa.addEventListener(ev, estadoSom); });
  // No fim, Sayná volta para o primeiro drop.
  audio.addEventListener('ended', function () { tocar(DROP); });

  /* ---------- Faixas: Sayná inteira e as prévias de 40 s ---------- */
  var linhas = $$('.faixa');
  var linhaPrevia = null;
  function paraPrevia() {
    if (!previa.getAttribute('src')) return;
    previa.pause();
    previa.removeAttribute('src'); previa.load();
    linhaPrevia = null;
    hudFaixa.textContent = NOME_PRINCIPAL;
    hudBpm.textContent = BPM;
    marcaFaixas();
  }
  function marcaFaixas() {
    linhas.forEach(function (li) {
      var principal = li.classList.contains('faixa--principal');
      var ativa = principal ? tocando() : (li === linhaPrevia && previaTocando());
      li.classList.toggle('tocando', ativa);
      var b = $('.faixa-tocar', li);
      b.setAttribute('aria-pressed', String(ativa));
      b.setAttribute('aria-label', b.getAttribute(ativa ? 'data-pausar' : 'data-ouvir'));
    });
  }
  function tocaLinha(li) {
    if (li.classList.contains('faixa--principal')) {
      if (tocando()) audio.pause(); else tocar(audio.currentTime > 1 ? undefined : DROP - 8 * BATIDA);
      return;
    }
    if (li === linhaPrevia && previaTocando()) { previa.pause(); return; }
    if (li === linhaPrevia && previa.getAttribute('src')) { previa.play(); return; }
    audio.pause();
    paraPrevia();
    preparaAudio();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    linhaPrevia = li;
    previa.src = li.getAttribute('data-audio');
    hudFaixa.textContent = $('.faixa-titulo', li).textContent;
    hudBpm.textContent = li.getAttribute('data-bpm') || BPM;
    var p = previa.play();
    if (p && p.catch) p.catch(function () { /* fica parado */ });
  }
  linhas.forEach(function (li) { $('.faixa-tocar', li).addEventListener('click', function () { tocaLinha(li); }); });
  previa.addEventListener('ended', function () { var li = linhaPrevia; paraPrevia(); if (li) { css(li, '--prog', '0%'); $('.faixa-tempo', li).textContent = '0:00'; } });
  $$('[data-tocar-faixa]').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = $('.faixa[data-faixa="' + b.getAttribute('data-tocar-faixa') + '"]');
      if (li) tocaLinha(li);
    });
  });
  var linhaPrincipal = $('.faixa--principal');
  var ultProg = '';
  function progressoFaixas() {
    var li = previaTocando() ? linhaPrevia : linhaPrincipal;
    var el = previaTocando() ? previa : audio;
    if (!li) return;
    var t = el.currentTime || 0, dur = parseFloat(li.getAttribute('data-dur')) || 1;
    var chave = li.getAttribute('data-faixa') + Math.round(t * 10);
    hudTempo.textContent = mmss(t);
    if (chave === ultProg) return;
    ultProg = chave;
    css(li, '--prog', limita((t / dur) * 100, 0, 100).toFixed(2) + '%');
    $('.faixa-tempo', li).textContent = mmss(t);
  }

  /* ---------- Pulso: --bumbo e --baixo, só nos blocos [data-pulso] que estão na tela ---------- */
  var pulsantes = new Set();
  if ('IntersectionObserver' in window) {
    var ioPulso = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) pulsantes.add(e.target); else { pulsantes.delete(e.target); css(e.target, '--bumbo', '0'); } });
    });
    $$('[data-pulso]').forEach(function (el) { ioPulso.observe(el); });
  }
  var ultB = -1, suaveB = 0, t0 = performance.now(), ultimoSintetico = 0;
  function escrevePulso(v) {
    if (Math.abs(v - ultB) < 0.01) return;
    ultB = v;
    var s = v.toFixed(3);
    pulsantes.forEach(function (el) { css(el, '--bumbo', s); });
  }
  function pulso(agora) {
    requestAnimationFrame(pulso);
    progressoFaixas();
    if (movimentoParado || reduz() || (leve() && !algumSom())) { if (ultB !== 0) escrevePulso(0); return; }
    var b = 0;
    if (algumSom() && analisador) {
      analisador.getByteFrequencyData(dadosFreq);
      var s = 0;
      for (var i = 1; i < 5; i++) s += dadosFreq[i];
      var forca = limita((s / 4 - 130) / 110, 0, 1);
      var el = previaTocando() ? previa : audio;
      var bpm = previaTocando() && linhaPrevia ? (parseFloat(linhaPrevia.getAttribute('data-bpm')) || BPM) : BPM;
      var fase = previaTocando() ? 0 : FASE;
      var pos = (((el.currentTime - fase) / (60 / bpm)) % 1 + 1) % 1;
      b = pos < 0.35 ? forca : forca * 0.25;
    } else {
      // sem som, 30 quadros por segundo bastam
      if (agora - ultimoSintetico < 32) return;
      ultimoSintetico = agora;
      var f = (((agora - t0) / 1000) / BATIDA) % 1;
      b = Math.exp(-f * 4.5) * 0.5;
    }
    suaveB += (b - suaveB) * (b > suaveB ? 0.7 : 0.18);
    escrevePulso(suaveB);
  }
  requestAnimationFrame(pulso);

  var botaoMov = $('.hud-movimento');
  botaoMov.addEventListener('click', function () {
    movimentoParado = !movimentoParado;
    botaoMov.setAttribute('aria-pressed', String(movimentoParado));
    $('.sr', botaoMov).textContent = botaoMov.getAttribute(movimentoParado ? 'data-seguir' : 'data-pausar');
    raiz.classList.toggle('parado', movimentoParado);
    if (movimentoParado) { fundos.forEach(desliga); desliga(videoHeroi); }
    else { revisaFundos(); if (heroiVisivel) ligaHeroi(); }
  });

  /* ================= Vídeo da primeira tela, preso ao relógio de Sayná ================= */
  var videoHeroi = $('.inicio-video');
  var H_ENTRADA = parseFloat(videoHeroi.getAttribute('data-entrada')) || ENTRADA;
  var H_LACO = parseFloat(videoHeroi.getAttribute('data-laco-ini')) || 0;
  var H_DUR = parseFloat(videoHeroi.getAttribute('data-laco-dur')) || 10;
  var heroiVisivel = true;
  function tempoDoHeroi(t) {
    var rel = t - H_ENTRADA;
    if (rel < 0) return null;
    if (rel < H_LACO + H_DUR) return rel;
    return H_LACO + ((rel - H_LACO) % H_DUR);
  }
  function carregaHeroi() {
    if (videoHeroi.getAttribute('src') || reduz() || economia) return;
    videoHeroi.preload = 'auto';
    videoHeroi.src = videoHeroi.getAttribute(leve() ? 'data-src-m' : 'data-src');
    videoHeroi.addEventListener('playing', function () { videoHeroi.classList.add('tocando'); }, { once: true });
  }
  function ligaHeroi() {
    if (reduz() || economia || movimentoParado || document.hidden) return;
    carregaHeroi();
    var alvo = tocando() ? tempoDoHeroi(audio.currentTime) : null;
    if (alvo !== null) vaiPara(videoHeroi, alvo);
    var p = videoHeroi.play();
    if (p && p.catch) p.catch(function () { /* fica a capa */ });
  }
  // Sem som, o vídeo repete as 32 batidas do drop; com som, segue a faixa.
  videoHeroi.addEventListener('timeupdate', function () {
    if (!tocando() && videoHeroi.currentTime >= H_LACO + H_DUR - 0.12) videoHeroi.currentTime = H_LACO;
  });
  videoHeroi.addEventListener('ended', function () { videoHeroi.currentTime = H_LACO; ligaHeroi(); });
  // Segue o relógio da música sem pulos: diferença pequena se corrige mudando um pouco a velocidade
  // do vídeo; só diferença grande (ou a emenda do laço) vira busca.
  var ultimaBuscaH = 0;
  // Depois de uma busca o vídeo precisa decodificar até o ponto: enquanto não estiver pronto
  // (readyState < 3) ou faz menos de 1,5 s da última, não busca de novo, senão entra num ciclo de pulos.
  function acerta(video, alvo, ultima, limite) {
    var erro = video.currentTime - alvo, agora = performance.now();
    if (video.readyState < 3 && agora - ultima < 4000) return ultima;
    if (Math.abs(erro) > limite) {
      if (agora - ultima > 1500 || (Math.abs(erro) > 2 && agora - ultima > 700)) { video.playbackRate = 1; video.currentTime = alvo; return agora; }
    } else if (Math.abs(erro) > 0.03) video.playbackRate = erro > 0 ? 0.93 : 1.07;
    else if (video.playbackRate !== 1) video.playbackRate = 1;
    return ultima;
  }
  setInterval(function () {
    if (!tocando() || videoHeroi.paused || videoHeroi.seeking || !videoHeroi.duration) { if (videoHeroi.playbackRate !== 1) videoHeroi.playbackRate = 1; return; }
    var alvo = tempoDoHeroi(audio.currentTime);
    if (alvo === null) return;
    ultimaBuscaH = acerta(videoHeroi, alvo, ultimaBuscaH, 0.4);
  }, 200);
  audio.addEventListener('play', function () { if (heroiVisivel) ligaHeroi(); });

  /* ================= Abertura: começa sozinha, já com a música ================= */
  // O site abre direto na abertura e tenta ligar Sayná 16 batidas antes do drop. Quase todo navegador
  // só deixa tocar som depois do primeiro toque: nesse caso a abertura segue muda, aparece "Toque para
  // ligar o som", e o primeiro toque em qualquer lugar recomeça a abertura do zero junto com a música,
  // para o logo se desenhar com som e o clarão cair no drop. Se nem o vídeo mudo puder tocar sozinho
  // (modo de economia do iPhone), a abertura espera o toque no primeiro quadro.
  var abertura = $('#abertura');
  var avisoSom = $('.abertura-som', abertura);
  var depoisDaAbertura = [];
  var aberturaAtiva = false;
  var videoAbertura = null;
  function liberaSite() {
    corpo.classList.remove('preso');
    hud.classList.add('visivel');
    aberturaAtiva = false;
    if (!algumSom() && !desligou) botaoSom.classList.add('som--chama');
    depoisDaAbertura.splice(0).forEach(function (f) { f(); });
  }
  function preparaAbertura() {
    if (videoAbertura) return videoAbertura;
    videoAbertura = $('video', abertura);
    videoAbertura.preload = 'auto';
    videoAbertura.src = abertura.getAttribute(innerHeight > innerWidth ? 'data-src-v' : 'data-src');
    return videoAbertura;
  }
  function rodaAbertura() {
    if (reduz() || economia) { liberaSite(); return; }
    aberturaAtiva = true;
    var video = preparaAbertura();
    abertura.hidden = false;
    var fechado = false, limite, prende, y0 = null;
    function teclaFecha(e) { if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === 'PageDown') fechar(); }
    // no celular só um deslize de verdade fecha: o tremor do dedo num toque não conta
    function toqueIni(e) { y0 = e.touches && e.touches[0] ? e.touches[0].clientY : null; }
    function toqueMove(e) { if (y0 !== null && e.touches && e.touches[0] && Math.abs(e.touches[0].clientY - y0) > 50) fechar(); }
    function prazo(ms) { clearTimeout(limite); limite = setTimeout(fechar, ms); }
    function fechar() {
      if (fechado) return;
      fechado = true;
      clearTimeout(limite); clearInterval(prende);
      recomecaAbertura = null; iniciaAbertura = null;
      avisoSom.hidden = true;
      abertura.classList.add('saindo');
      carregaHeroi();
      liberaSite();
      setTimeout(function () { abertura.hidden = true; abertura.classList.remove('saindo'); video.removeAttribute('src'); video.load(); }, 900);
      removeEventListener('wheel', fechar);
      removeEventListener('touchstart', toqueIni);
      removeEventListener('touchmove', toqueMove);
      removeEventListener('keydown', teclaFecha);
    }
    // toque que ligou o som: a abertura volta ao começo e anda junto com a música
    recomecaAbertura = function () {
      if (fechado) return;
      avisoSom.hidden = true;
      if (video.readyState >= 1) video.currentTime = 0;
      comecou = true;
      var p = video.play();
      if (p && p.catch) p.catch(fechar);
      prazo(13000);
    };
    video.addEventListener('ended', fechar);
    video.addEventListener('error', fechar);
    $('.abertura-pular', abertura).addEventListener('click', function (e) { e.stopPropagation(); fechar(); });
    addEventListener('wheel', fechar, { passive: true });
    addEventListener('touchstart', toqueIni, { passive: true });
    addEventListener('touchmove', toqueMove, { passive: true });
    addEventListener('keydown', teclaFecha);
    // o vídeo da primeira tela só começa a baixar quando a abertura já tem o bastante para ir até o fim
    video.addEventListener('canplaythrough', carregaHeroi, { once: true });
    prazo(14000);
    // O vídeo segue o relógio da faixa sempre que ela estiver tocando: o clarão cai junto com o drop.
    var ultimaBusca = 0;
    prende = setInterval(function () {
      if (video.paused || !tocando() || video.seeking || !video.duration) return;
      var alvo = audio.currentTime - ENTRADA;
      if (alvo > 0 && alvo < video.duration - 0.3) ultimaBusca = acerta(video, alvo, ultimaBusca, 0.12);
    }, 150);
    // o prazo conta do vídeo andando de verdade: rede lenta não corta a abertura antes do drop
    video.addEventListener('playing', function () {
      if (video.duration) prazo((video.duration - video.currentTime) * 1000 + 4000);
    });
    // A abertura espera a música (até 2,5 s) para os dois saírem juntos; som bloqueado, ela anda muda.
    var comecou = false;
    iniciaAbertura = function () {
      if (comecou || fechado) return;
      comecou = true;
      if (tocando() && audio.currentTime > ENTRADA) vaiPara(video, audio.currentTime - ENTRADA);
      var p = video.play();
      // vídeo mudo bloqueado: fica no primeiro quadro com o aviso, à espera do toque
      if (p && p.catch) p.catch(function () { if (!fechado && !algumSom()) { avisoSom.hidden = false; prazo(20000); } });
    };
    setTimeout(function () { if (iniciaAbertura) iniciaAbertura(); }, 2500);
  }
  var recomecaAbertura = null, iniciaAbertura = null;
  // Resultado de uma tentativa de ligar o som: some o aviso, ou ele aparece (abertura) / o botão chama (depois).
  var tentando = false;
  function tentaSom(desde) {
    if (tentando || algumSom()) return;
    tentando = true;
    tocar(desde).then(function () {
      tentando = false;
      avisoSom.hidden = true;
      botaoSom.classList.remove('som--chama');
      if (iniciaAbertura) iniciaAbertura();
    }, function () {
      tentando = false;
      if (aberturaAtiva) avisoSom.hidden = false;
      else botaoSom.classList.add('som--chama');
      if (iniciaAbertura) iniciaAbertura();
    });
  }
  // Dentro da abertura, recomeça a abertura com a música desde a entrada; depois, 8 batidas antes do drop.
  function ligaSomAgora() {
    if (aberturaAtiva && recomecaAbertura) {
      recomecaAbertura();
      tentaSom(ENTRADA);
    } else tentaSom(audio.currentTime > 1 ? undefined : DROP - 8 * BATIDA);
  }
  // Primeiro toque (ou tecla) em qualquer lugar: liga a música, a não ser que a pessoa tenha desligado.
  function primeiroToque(e) {
    if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab' || e.key === 'Shift' || e.altKey || e.ctrlKey || e.metaKey)) return;
    gesto = true;
    if (ctx && ctx.state === 'suspended') ctx.resume();
    else if (!ctx && tocando()) preparaAudio();
    if (desligou || algumSom()) return;
    var alvo = e.target;
    if (alvo && alvo.closest && alvo.closest('.som,.faixa-tocar,[data-tocar-faixa],[data-filme],.hud-movimento,.abertura-pular,dialog,.idioma')) return;
    ligaSomAgora();
  }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (t) { addEventListener(t, primeiroToque, true); });
  (function () {
    var pular = params.has('semabertura') || (location.hash && location.hash !== '#inicio');
    if (!pular) { corpo.classList.add('preso'); rodaAbertura(); }
    else { carregaHeroi(); liberaSite(); }
    // tenta já com som; se o navegador bloquear, fica o aviso
    if (!economia) tentaSom(pular ? DROP - 8 * BATIDA : ENTRADA);
  })();

  /* ================= Topo, menu e seção atual ================= */
  var topo = $('#topo');
  var menuBotao = $('.menu-botao');
  var menu = $('#menu');
  function abreMenu(abrir) {
    menuBotao.setAttribute('aria-expanded', String(abrir));
    $('.sr', menuBotao).textContent = menuBotao.getAttribute(abrir ? 'data-fechar' : 'data-abrir');
    corpo.classList.toggle('menu-aberto', abrir);
    pede();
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

  /* ================= Vídeos das seções: carregam perto da tela, pausam fora ================= */
  var fundos = $$('video[data-src]').filter(function (v) { return v !== videoHeroi; });
  var visiveis = new Set();
  function liga(v) {
    if (reduz() || economia || movimentoParado) return;
    if (!v.getAttribute('src')) v.setAttribute('src', leve() && v.getAttribute('data-src-m') ? v.getAttribute('data-src-m') : v.getAttribute('data-src'));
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
    }, { rootMargin: '15% 10% 15% 10%' });
    var ioHeroi = new IntersectionObserver(function (es) {
      heroiVisivel = es[0].isIntersecting;
      if (heroiVisivel) ligaHeroi(); else desliga(videoHeroi);
    });
    var observa = function () {
      if (aberturaAtiva || corpo.classList.contains('preso')) { depoisDaAbertura.push(observa); return; }
      fundos.forEach(function (v) { ioVideo.observe(v); });
      ioHeroi.observe($('.inicio'));
    };
    if (document.readyState === 'complete') setTimeout(observa, 150);
    else addEventListener('load', function () { setTimeout(observa, 150); });
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { fundos.forEach(desliga); desliga(videoHeroi); }
    else { revisaFundos(); if (heroiVisivel) ligaHeroi(); }
  });

  /* ================= O triângulo que vira janela ================= */
  var inicio = $('.inicio'), palco = $('.inicio-palco'), janela = $('.inicio-janela');
  var contorno = $('.inicio-contorno polygon');
  var geo = null;
  function medeTriangulo() {
    var W = palco.clientWidth, H = palco.clientHeight, m = parseFloat(getComputedStyle(raiz).getPropertyValue('--margem')) || 40;
    var cx, topoY, h;
    if (leve()) {
      // no celular o triângulo ocupa o espaço entre o topo e o texto
      var corpoTopo = $('.inicio-corpo', palco).offsetTop, cimo = (topo.offsetHeight || 60) + 12;
      var livre = Math.max(160, corpoTopo - 22 - cimo);
      cx = W / 2;
      h = Math.min((W * 0.9) / 1.155, livre * 0.94);
      topoY = cimo + (livre - h) / 2;
    } else {
      cx = W * 0.69;
      h = Math.min(H * 0.74, (2 * (W - cx - m)) / 1.155);
      topoY = H * 0.53 - h * 0.55;
    }
    geo = { W: W, H: H, cx: cx, ty: topoY, by: topoY + h, mb: (h * 1.155) / 2 };
    css(palco, '--lx', ((cx / W) * 100).toFixed(1) + '%');
    css(palco, '--ly', (((topoY + h * 0.64) / H) * 100).toFixed(1) + '%');
  }
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ultimoP = -1;
  function cenaInicio(prog) {
    if (!geo) medeTriangulo();
    var p = reduz() ? 0 : suave(limita(prog / 0.72, 0, 1));
    if (Math.abs(p - ultimoP) < 0.0005 && ultimoP >= 0) return;
    ultimoP = p;
    var g = geo;
    var pts = [
      [lerp(g.cx, 0, p), lerp(g.ty, 0, p)],
      [lerp(g.cx, g.W, p), lerp(g.ty, 0, p)],
      [lerp(g.cx + g.mb, g.W, p), lerp(g.by, g.H, p)],
      [lerp(g.cx - g.mb, 0, p), lerp(g.by, g.H, p)],
    ];
    janela.style.clipPath = 'polygon(' + pts.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join(',') + ')';
    contorno.setAttribute('points', pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '));
    css(palco, '--o', limita(1 - p * 2.6, 0, 1).toFixed(3));
    css(palco, '--p2', p.toFixed(3));
    css(palco, '--p3', limita((prog - 0.74) / 0.2, 0, 1).toFixed(3));
    contorno.style.opacity = limita(1 - p * 1.6, 0, 1).toFixed(3);
  }

  /* ================= Cenas da rolagem ================= */
  var destaque = $('.destaque'), palavras = $$('.destaque .palavra'), acesas = -1;
  function cenaDestaque() {
    if (!destaque) return;
    var r = destaque.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    var p = limita((innerHeight * 0.88 - r.top) / (innerHeight * 0.6), 0, 1);
    var n = reduz() ? palavras.length : Math.round(p * palavras.length);
    if (n !== acesas) { palavras.forEach(function (w, i) { w.classList.toggle('acesa', i < n); }); acesas = n; }
  }
  var noiteIni = $('.faixas'), noiteFim = $('.pista');
  var pedido = false;
  function quadro() {
    pedido = false;
    topo.classList.toggle('topo--solido', scrollY > 40);
    var hT = topo.offsetHeight, ini = noiteIni.getBoundingClientRect().top, fim = noiteFim.getBoundingClientRect().bottom;
    topo.classList.toggle('topo--noite', ini < hT * 0.6 && fim > hT * 0.4 && !corpo.classList.contains('menu-aberto'));
    var r = inicio.getBoundingClientRect();
    if (r.bottom > 0) {
      var total = r.height - innerHeight;
      cenaInicio(total > 0 ? limita(-r.top / total, 0, 1) : 0);
    }
    cenaDestaque();
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', function () { geo = null; ultimoP = -1; pede(); }, { passive: true });
  mqReduz.addEventListener('change', function () { ultimoP = -1; pede(); });
  pede();

  // God is a Woman: as letras sobem quando a seção aparece.
  var god = $('.god');
  if (god) {
    if (!('IntersectionObserver' in window) || reduz()) god.classList.add('vista');
    else new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { god.classList.add('vista'); io.disconnect(); } }, { threshold: 0.25 }).observe(god);
  }

  /* ================= Aftermovies, com som ================= */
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
      audio.pause(); paraPrevia();
      $('#player-t').textContent = b.getAttribute('data-titulo');
      var v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'auto';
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

  /* ================= Retratos em tamanho grande ================= */
  var lupa = $('#lupa'), lupaImg = $('.lupa-img', lupa), lupaLegenda = $('.lupa-legenda', lupa);
  var botoesFoto = $$('.retrato-botao'), atual = 0, origemFoto = null;
  function mostraFoto(i) {
    atual = (i + botoesFoto.length) % botoesFoto.length;
    var b = botoesFoto[atual];
    lupaImg.src = b.getAttribute('data-grande');
    lupaImg.alt = b.getAttribute('data-alt');
    lupaLegenda.textContent = b.getAttribute('data-alt');
    // já pede a próxima
    var prox = new Image(); prox.src = botoesFoto[(atual + 1) % botoesFoto.length].getAttribute('data-grande');
  }
  botoesFoto.forEach(function (b, i) { b.addEventListener('click', function () { origemFoto = b; mostraFoto(i); lupa.showModal(); }); });
  $('.lupa-fechar', lupa).addEventListener('click', function () { lupa.close(); });
  $('.lupa-antes', lupa).addEventListener('click', function () { mostraFoto(atual - 1); });
  $('.lupa-depois', lupa).addEventListener('click', function () { mostraFoto(atual + 1); });
  lupa.addEventListener('close', function () { lupaImg.removeAttribute('src'); if (origemFoto) origemFoto.focus(); });
  lupa.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostraFoto(atual - 1); else if (e.key === 'ArrowRight') mostraFoto(atual + 1); });
  lupa.addEventListener('click', function (e) { if (e.target === lupa || e.target.classList.contains('lupa-quadro')) lupa.close(); });
  var x0 = null;
  lupa.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  lupa.addEventListener('pointerup', function (e) { if (x0 === null) return; var d = e.clientX - x0; x0 = null; if (Math.abs(d) > 50) mostraFoto(atual + (d < 0 ? 1 : -1)); });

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
      var linhasPedido = [form.getAttribute('data-ola')];
      $$('.campo', form).forEach(function (c) {
        var campo = $('input, textarea', c), v = campo.value.trim();
        if (!v) return;
        if (campo.type === 'date') { var d = new Date(v + 'T12:00:00'); if (!isNaN(d)) v = d.toLocaleDateString(raiz.lang, { day: '2-digit', month: 'long', year: 'numeric' }); }
        linhasPedido.push($('span', c).textContent + ': ' + v);
      });
      var texto = linhasPedido.join('\n');
      var canal = form.getAttribute('data-canal');
      var status = $('.pedido-status', form), pre = $('.pedido-texto', form);
      pre.textContent = texto; pre.hidden = false;
      if (/^mailto:/.test(canal)) location.href = canal + '?subject=' + encodeURIComponent(form.getAttribute('data-assunto')) + '&body=' + encodeURIComponent(texto);
      else if (/^https:\/\/wa\.me\//.test(canal)) window.open(canal + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      else if (canal) window.open(canal, '_blank', 'noopener');
      copia(texto).then(function () { status.textContent = form.getAttribute('data-ok'); }, function () { status.textContent = form.getAttribute('data-ok-sem-copia'); });
    });
  }
})();
