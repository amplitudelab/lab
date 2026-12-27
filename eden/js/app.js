// Éden · comportamento do site. Sem biblioteca, sem script inline (CSP script-src 'self').
// A música da página é o próprio Éden ao vivo. A primeira tela começa com o contorno do logotipo no
// escuro; o toque liga a gravação 16 batidas antes do drop, o logotipo se preenche inteiro e, no
// drop, a flor (js/flor.js, feita com o vídeo do mesmo instante) abre. Na jornada, a rolagem abre a
// flor e o filtro do som ao mesmo tempo.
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
  var suave = function (v) { return v * v * (3 - 2 * v); };
  var css = function (el, k, v) { el.style.setProperty(k, v); };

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

  /* ---------- Letras e palavras que sobem (o texto inteiro fica para o leitor de tela) ---------- */
  function parte(el, pedacos, classe, junta) {
    var texto = el.textContent, visual = document.createElement('span'), leitor = document.createElement('span');
    leitor.className = 'sr'; leitor.textContent = texto;
    visual.setAttribute('aria-hidden', 'true');
    pedacos(texto).forEach(function (p, i) {
      var fora = document.createElement('span'), dentro = document.createElement('span');
      fora.className = classe; dentro.textContent = p; css(dentro, '--i', String(i));
      fora.appendChild(dentro);
      if (i && junta) visual.appendChild(document.createTextNode(junta));
      visual.appendChild(fora);
    });
    el.textContent = ''; el.appendChild(leitor); el.appendChild(visual);
  }
  $$('[data-linhas]').forEach(function (el) { parte(el, function (t) { return t.split(' '); }, 'li', ' '); });
  $$('.lg').forEach(function (el, i) { css(el, '--i', String(i)); });
  $$('.nomes li').forEach(function (el, i) { css(el, '--i', String(i)); });
  var surge = $$('[data-linhas],[data-surge],.nomes,.retrato');
  if ('IntersectionObserver' in window) {
    var ioSurge = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); ioSurge.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    surge.forEach(function (el) { ioSurge.observe(el); });
  } else surge.forEach(function (el) { el.classList.add('visto'); });

  /* ================= Vídeos ================= */
  // Só endereço do próprio site entra no vídeo.
  function poeEndereco(v, endereco) {
    var u = new URL(endereco, location.href);
    if (u.origin === location.origin) v.setAttribute('src', u.pathname);
  }
  function poeFonte(v) {
    if (v.getAttribute('src')) return;
    poeEndereco(v, v.getAttribute(leve() && v.hasAttribute('data-src-m') ? 'data-src-m' : 'data-src'));
  }
  function podeVideo() { return !(reduz() || economia || movimentoParado || document.hidden); }
  function liga(v) {
    if (!podeVideo()) return;
    poeFonte(v);
    if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () { /* fica a capa */ }); }
  }
  function desliga(v) { if (!v.paused) v.pause(); }

  // O vídeo do festival alimenta a flor. Com som, ele segue o relógio da gravação (começa no
  // segundo 40 dela); sem som, repete sozinho o trecho do drop.
  var festival = $('#fonte');
  var J_INI = parseFloat(festival.getAttribute('data-inicio')) || 0;
  var J_A = parseFloat(festival.getAttribute('data-loop-ini')) - J_INI;
  var J_B = parseFloat(festival.getAttribute('data-loop-fim')) - J_INI;
  function sincroniza() {
    if (festival.paused) return;
    if (tocando()) {
      var alvo = audio.currentTime - J_INI;
      if (alvo < 0) alvo = J_A;
      if (Math.abs(festival.currentTime - alvo) > 0.25) festival.currentTime = alvo;
    } else if (festival.currentTime >= J_B) festival.currentTime = J_A;
  }
  festival.addEventListener('loadedmetadata', function () { if (!tocando()) festival.currentTime = J_A; });
  festival.addEventListener('ended', function () { festival.currentTime = J_A; liga(festival); });
  setInterval(sincroniza, 500);

  /* ================= A flor ================= */
  var flor = null;
  if (!params.has('semflor')) try { flor = window.EdenFlor && window.EdenFlor($('#flor')); } catch (e) { flor = null; }
  if (!flor) raiz.classList.add('sem-flor');
  function capa(src) { var i = new Image(); i.src = src; return i; }
  var fonteFestival = { video: festival, capa: capa(festival.getAttribute('data-capa')), corte: [0, 0.3] };
  var petalas = $$('.petala'), etapas = $$('.etapa');
  var fontes = petalas.map(function (e) {
    var v = $('video', e);
    return { video: v, capa: null, corte: e.getAttribute('data-corte').split(',').map(Number) };
  });
  // Onde a flor fica em cada parte: x, y, tamanho, abertura, cor, luz (em frações do menor lado da tela).
  var CHAVES = ['x', 'y', 'escala', 'abre', 'cor', 'luz'];
  var cenas = $$('[data-flor]').map(function (el) {
    var le = function (a) { var o = {}; el.getAttribute(a).split(',').forEach(function (v, i) { o[CHAVES[i]] = parseFloat(v); }); return o; };
    return { el: el, d: le('data-flor'), m: le('data-flor-m') };
  });
  var estado = { x: 0, y: 0.04, escala: 1, abre: raiz.classList.contains('fechado') ? 0 : 1, cor: 1, luz: 0.62, bumbo: 0, clarao: 0 };
  var alvoFlor = cenas[0].d, fonteAtual = null;
  // fase: 'fechado' (esperando o toque), 'abrindo' (até o drop), 'aberto'
  var fase = raiz.classList.contains('fechado') ? 'fechado' : 'aberto';
  var tAbertura = 0, durAbertura = 6.6;
  function usa(f) {
    if (f === fonteAtual) return;
    fonteAtual = f;
    if (f.video !== festival && !f.capa) f.capa = capa(f.video.getAttribute('poster'));
    if (flor) flor.fonte(f);
  }
  usa(fonteFestival);

  /* ---------- Rolagem: medidas primeiro, escritas depois ---------- */
  var topo = $('#topo');
  var jornada = $('.jornada');
  var claros = $$('[data-claro]');
  var paralaxe = $$('.retrato').map(function (e) { return { el: e, alvo: $('img', e) }; }).concat([{ el: $('.sobre-foto'), alvo: $('.sobre-img') }]);
  var HZ = petalas.map(function (e) { return parseFloat(e.getAttribute('data-hz')) || 20000; });
  var etapaAtual = null, coberta = false, pedido = false, naJornada = false;
  // O leque: giro é a etapa da frente (0 a 4, com fração no meio do giro). As pétalas dão a volta por
  // trás, então o lótus fica sempre simétrico; leque é o ângulo entre elas, de botão a flor aberta.
  var girando = 0, giroAlvo = 0, abertura = 0, aberturaAlvo = 0, giroFeito = '';
  function giraLotus(dt) {
    var vai = dt >= 1 ? 1 : 1 - Math.exp(-dt * 9);
    girando += (giroAlvo - girando) * vai;
    abertura += (aberturaAlvo - abertura) * vai;
    var chave = girando.toFixed(3) + '/' + abertura.toFixed(3);
    if (chave === giroFeito) return;
    giroFeito = chave;
    var N = petalas.length, leque = 11 + abertura * (leve() ? 17 : 19);
    petalas.forEach(function (el, i) {
      var d = ((i - girando + N / 2) % N + N) % N - N / 2, longe = Math.abs(d);
      css(el, '--r', (d * leque).toFixed(2));
      css(el, '--s', (1 - longe * 0.075).toFixed(3));
      css(el, '--z', String(10 - Math.round(longe * 2)));
      css(el, '--o', limita((N / 2 - longe) * 5, 0, 1).toFixed(2));
      css(el, '--sombra', limita(longe * 0.34, 0, 0.72).toFixed(2));
    });
  }
  function vaiParaEtapa(i) {
    var r = jornada.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i / (petalas.length - 1) * 0.92 + 0.04), behavior: reduz() ? 'auto' : 'smooth' });
  }
  $$('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { vaiParaEtapa(parseInt(b.getAttribute('data-ir'), 10)); }); });
  petalas.forEach(function (el, i) { el.addEventListener('click', function () { vaiParaEtapa(i); }); });
  function mostraEtapa(k, viva) {
    var chave = viva ? k : -1 - k;
    if (chave === etapaAtual) return;
    etapaAtual = chave;
    etapas.forEach(function (e, i) { e.classList.toggle('ativa', i === k); });
    fontes.forEach(function (f, i) {
      if (viva && i === k) liga(f.video);
      else { desliga(f.video); if (viva && i === k + 1 && podeVideo()) { poeFonte(f.video); f.video.preload = 'auto'; } }
    });
  }
  function rola() {
    pedido = false;
    var vh = innerHeight, meio = vh / 2, y = scrollY;
    var rj = jornada.getBoundingClientRect();
    var rc = cenas.map(function (c) { return c.el.getBoundingClientRect(); });
    var rcl = claros.map(function (c) { return c.getBoundingClientRect(); });
    var rp = paralaxe.map(function (p) { return p.el.getBoundingClientRect(); });
    var hz = hzDasSecoes();

    topo.classList.toggle('topo--solido', y > vh * 0.3);
    coberta = rcl.some(function (r) { return r.top <= 0 && r.bottom >= vh; });
    if (!reduz()) paralaxe.forEach(function (p, i) {
      if (rp[i].bottom < -200 || rp[i].top > vh + 200) return;
      css(p.alvo, '--e', limita((vh - rp[i].top) / (vh + rp[i].height), 0, 1).toFixed(3));
    });

    // A jornada: cinco noites. A flor e o filtro abrem com a rolagem.
    // cada noite descansa um pouco de frente e depois gira para a próxima
    var N = petalas.length, p = limita(-rj.top / (rj.height - vh), 0, 1);
    var bruto = limita((p - 0.04) / 0.92, 0, 1) * (N - 1), inteiro = Math.min(N - 2, Math.floor(bruto));
    var pos = inteiro + suave(limita((bruto - inteiro - 0.28) / 0.44, 0, 1)), k = Math.round(pos);
    giroAlvo = pos; aberturaAlvo = p;
    var viva = rj.top < vh && rj.bottom > 0;
    naJornada = rj.top < meio && rj.bottom > meio;
    if (viva && reduz()) giraLotus(1);
    mostraEtapa(k, viva);
    if (naJornada) {
      hzJornada = Math.exp(Math.log(HZ[inteiro]) + (Math.log(HZ[inteiro + 1]) - Math.log(HZ[inteiro])) * (pos - inteiro));
      alvoFlor = { x: leve() ? 0 : 0.16 * innerWidth / Math.min(innerWidth, vh), y: leve() ? 0.1 : -0.02, escala: 0.85 + p * 0.55, abre: 0.4 + p * 0.6, cor: 0.1 + p * 0.9, luz: 0.3 + p * 0.22 };
      usa(fontes[k]);
    } else {
      hzJornada = 0;
      var melhor = 0, dist = Infinity;
      rc.forEach(function (r, i) {
        var d = r.top <= meio && r.bottom >= meio ? 0 : Math.min(Math.abs(r.top - meio), Math.abs(r.bottom - meio));
        if (d < dist) { dist = d; melhor = i; }
      });
      alvoFlor = leve() ? cenas[melhor].m : cenas[melhor].d;
      usa(fonteFestival);
    }
    // o vídeo da flor só anda quando ela aparece
    if (fase === 'fechado' || coberta || naJornada) desliga(festival); else liga(festival);
    ajustaFiltro(hz);
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(rola); } }
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', pede, { passive: true });
  addEventListener('load', pede);
  audio.addEventListener('play', function () { sincroniza(); });

  /* ---------- Quadro a quadro: pulso e flor ---------- */
  // O bumbo cai na cabeça da batida e o baixo entre elas. Com som, a força vem dos graves medidos
  // agora; sem som, um pulso sintético a 145 BPM faz o mesmo, mais suave.
  var ultB = -1, ultX = -1, suaveB = 0, suaveX = 0, antes = performance.now(), relogio = 0;
  function pulso(dt) {
    var b = 0, x = 0;
    if (tocando() && analisador) {
      analisador.getByteFrequencyData(dadosFreq);
      var s = 0;
      for (var i = 1; i < 5; i++) s += dadosFreq[i];
      var forca = limita((s / 4 - 110) / 130, 0, 1);
      var pos = (((audio.currentTime - FASE) / BATIDA) % 1 + 1) % 1;
      if (pos < 0.24) b = forca; else x = forca * 0.8;
    } else if (fase === 'aberto') {
      var f = (relogio / BATIDA) % 1;
      b = Math.exp(-f * 5) * 0.4;
    }
    var passo = Math.min(3, dt * 60);
    suaveB += (b - suaveB) * Math.min(1, (b > suaveB ? 0.6 : 0.14) * passo);
    suaveX += (x - suaveX) * Math.min(1, (x > suaveX ? 0.5 : 0.18) * passo);
    if (Math.abs(suaveB - ultB) > 0.01) { ultB = suaveB; css(botaoSom, '--bumbo', suaveB.toFixed(2)); }
    if (Math.abs(suaveX - ultX) > 0.01) { ultX = suaveX; css(botaoSom, '--baixo', suaveX.toFixed(2)); }
  }
  // Resolução: começa no que o aparelho costuma aguentar e desce se os quadros atrasarem.
  var escala = Math.min(devicePixelRatio || 1, leve() ? 1.25 : 1.5), somaDt = 0, nDt = 0, pula = 1, conta = 0;
  if (flor) flor.escala(escala);
  function mede(dt) {
    if (!flor || dt > 0.25) return;
    somaDt += dt; nDt++;
    if (nDt < 45) return;
    var media = somaDt / nDt; somaDt = nDt = 0;
    if (media > 0.024) { if (escala > 0.45) { escala = Math.max(0.45, escala * 0.75); flor.escala(escala); } else pula = Math.min(4, pula + 1); }
  }
  var acumulado = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro);
    var dt = limita((agora - antes) / 1000, 0, 0.1); // o 1º quadro pode vir com hora anterior à do script
    if (document.hidden || movimentoParado) { antes = agora; return; }
    mede((agora - antes) / 1000);
    antes = agora; relogio += dt;
    pulso(dt);
    if (etapaAtual !== null && etapaAtual >= 0) giraLotus(dt);
    if (!flor || coberta) return;
    acumulado += dt;
    if (++conta % pula) return;
    dt = acumulado; acumulado = 0;
    var vai = 1 - Math.exp(-dt * (fase === 'aberto' ? 3.2 : 5));
    var a = alvoFlor.abre;
    if (fase === 'fechado') a = 0.07 + Math.sin(relogio * 0.9) * 0.012;
    else if (fase === 'abrindo') a = 0.07 + 0.3 * suave(limita((relogio - tAbertura) / durAbertura, 0, 1));
    CHAVES.forEach(function (c) { estado[c] += ((c === 'abre' ? a : alvoFlor[c]) - estado[c]) * vai; });
    estado.bumbo = limita(suaveB, 0, 1);
    estado.clarao *= Math.exp(-dt * 2.6);
    flor.desenha(estado, relogio, dt);
  }
  // Com menos movimento pedido: um quadro parado por cena, sem laço.
  function quadroParado() {
    if (!flor) return;
    CHAVES.forEach(function (c) { estado[c] = alvoFlor[c]; });
    estado.bumbo = estado.clarao = 0;
    flor.desenha(estado, 8, 2);
  }
  var lacoLigado = false;
  function comeca() {
    if (reduz()) { fonteFestival.capa.addEventListener('load', quadroParado); addEventListener('scroll', function () { requestAnimationFrame(quadroParado); }, { passive: true }); setTimeout(quadroParado, 400); return; }
    if (!lacoLigado) { lacoLigado = true; requestAnimationFrame(quadro); }
  }

  /* ================= Entrada ================= */
  var entrada = $('#entrada'), pular = $('.pular-abertura');
  var depoisDaPrimeira = $$('main > *:not(.inicio), .rodape, #topo');
  var relDrop = 0;
  function abre(comClarao) {
    if (fase === 'aberto') return;
    fase = 'aberto';
    clearInterval(relDrop);
    if (comClarao) estado.clarao = 0.9;
    raiz.classList.remove('fechado', 'abrindo');
    corpo.classList.remove('preso');
    pular.hidden = true;
    setTimeout(function () { entrada.hidden = true; }, 500);
    depoisDaPrimeira.forEach(function (e) { e.inert = false; });
    ['keydown', 'wheel', 'touchmove'].forEach(function (t) { removeEventListener(t, pulaAbertura); });
    pede();
  }
  // Pular corta também a gravação para o drop: a flor e o som continuam no mesmo instante.
  function pulaAbertura(e) {
    if (e && e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) return;
    if (tocando() && audio.currentTime < DROP) audio.currentTime = DROP;
    abre(true);
  }
  function entrar(comSom) {
    if (fase !== 'fechado') return;
    entrada.classList.add('saindo');
    if (reduz()) { if (comSom) tocar(DROP).catch(function () { /* sem som */ }); abre(false); return; }
    fase = 'abrindo'; tAbertura = relogio;
    var corre = function (dur, comAudio) {
      durAbertura = dur; tAbertura = relogio;
      css(raiz, '--dur', (dur - 0.05).toFixed(2) + 's');
      raiz.classList.add('abrindo');
      pular.hidden = false; pular.focus({ preventScroll: true });
      liga(festival);
      var ini = performance.now();
      relDrop = setInterval(function () {
        // com som, quem manda é o relógio da gravação; se ela travar, abre assim mesmo
        if (comAudio ? audio.currentTime >= DROP - 0.03 : performance.now() - ini >= dur * 1000) abre(true);
        else if (performance.now() - ini > dur * 1000 + 4000) abre(true);
      }, 30);
      setTimeout(function () { if (fase === 'abrindo') ['keydown', 'wheel', 'touchmove'].forEach(function (t) { addEventListener(t, pulaAbertura, { passive: true }); }); }, 400);
    };
    if (comSom) tocar(ENTRADA).then(function () { corre(DROP - ENTRADA, true); }, function () { corre(2.8, false); });
    else corre(2.8, false);
  }
  pular.addEventListener('click', function () { pulaAbertura(); });
  if (fase === 'fechado') {
    corpo.classList.add('preso');
    entrada.hidden = false;
    scrollTo(0, 0);
    depoisDaPrimeira.forEach(function (e) { e.inert = true; });
    $('[data-entrar="som"]', entrada).addEventListener('click', function () { entrar(true); });
    $('[data-entrar="mudo"]', entrada).addEventListener('click', function () { entrar(false); });
    var adianta = function () { carregaFonte(); if (!reduz() && !economia) { poeFonte(festival); festival.preload = 'auto'; } };
    if (document.readyState === 'complete') adianta(); else addEventListener('load', adianta, { once: true });
  }
  giraLotus(1);
  comeca();
  pede();

  /* ---------- Parar o movimento: congela a flor e os vídeos ---------- */
  var botaoMov = $('.mov');
  function tudoPara() { desliga(festival); fontes.forEach(function (f) { desliga(f.video); }); $$('.filme-previa').forEach(desliga); }
  botaoMov.addEventListener('click', function () {
    movimentoParado = !movimentoParado;
    botaoMov.setAttribute('aria-pressed', String(movimentoParado));
    $('.sr', botaoMov).textContent = botaoMov.getAttribute(movimentoParado ? 'data-seguir' : 'data-pausar');
    raiz.classList.toggle('parado', movimentoParado);
    if (movimentoParado) tudoPara(); else { etapaAtual = null; pede(); }
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) tudoPara(); else { etapaAtual = null; pede(); } });

  /* ================= Topo, menu e seção atual ================= */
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

  /* ================= Retratos em tela cheia ================= */
  var lente = $('#lente'), lenteImg = $('.lente-img', lente), legenda = $('.lente-legenda', lente);
  var pecas = $$('.peca-botao'), atualPeca = 0, origemLente = null;
  function mostra(i) {
    atualPeca = (i + pecas.length) % pecas.length;
    var b = pecas[atualPeca];
    lenteImg.src = b.getAttribute('data-cheia');
    lenteImg.alt = b.getAttribute('aria-label');
    lenteImg.width = parseInt(b.getAttribute('data-w'), 10);
    lenteImg.height = parseInt(b.getAttribute('data-h'), 10);
    legenda.textContent = b.getAttribute('aria-label');
  }
  pecas.forEach(function (b, i) { b.addEventListener('click', function () { origemLente = b; mostra(i); lente.showModal(); }); });
  $('.lente-fechar', lente).addEventListener('click', function () { lente.close(); });
  $('.lente-ir--ant', lente).addEventListener('click', function () { mostra(atualPeca - 1); });
  $('.lente-ir--prox', lente).addEventListener('click', function () { mostra(atualPeca + 1); });
  lente.addEventListener('click', function (e) { if (e.target === lente) lente.close(); });
  lente.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostra(atualPeca - 1); if (e.key === 'ArrowRight') mostra(atualPeca + 1); });
  lente.addEventListener('close', function () { if (origemLente) origemLente.focus(); });

  /* ================= Ao vivo: a noite apontada se abre e começa a passar ================= */
  var listaFilmes = $$('.filme');
  function abreFilme(li) {
    listaFilmes.forEach(function (o) {
      var v = $('.filme-previa', o), eu = o === li;
      o.classList.toggle('aberto', eu);
      if (!eu) { desliga(v); return; }
      if (!podeVideo()) return;
      if (!v.getAttribute('src')) { poeEndereco(v, v.getAttribute('data-previa')); v.addEventListener('playing', function () { v.classList.add('tocando'); }, { once: true }); }
      var p = v.play(); if (p && p.catch) p.catch(function () { /* fica a capa */ });
    });
  }
  listaFilmes.forEach(function (li) {
    li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') abreFilme(li); });
    $('button', li).addEventListener('focus', function () { abreFilme(li); });
  });
  // No celular a lista desliza: passa a prévia da que está no centro.
  if ('IntersectionObserver' in window) {
    var ioFilme = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { if (leve() || e.target.classList.contains('aberto')) abreFilme(e.target); }
        else desliga($('.filme-previa', e.target));
      });
    }, { threshold: 0.6 });
    listaFilmes.forEach(function (li) { ioFilme.observe(li); });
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
