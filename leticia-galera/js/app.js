// Site da Letícia Galera: links de contato, agendamento montado, respiração guiada e vídeo de fundo.
(function () {
  'use strict';
  var C = window.CONTATO || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var celular = window.matchMedia('(max-width: 700px)').matches;
  var waLink = function (msg) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg); };

  // Contatos
  $$('[data-whats]').forEach(function (a) { a.href = waLink(a.getAttribute('data-whats')); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-whats-texto]').forEach(function (el) { el.textContent = C.whatsappTexto || ''; });
  $$('[data-insta]').forEach(function (a) {
    if (!C.instagram) { a.hidden = true; return; }
    a.href = 'https://instagram.com/' + C.instagram;
  });
  $$('[data-insta-texto]').forEach(function (el) { el.textContent = C.instagram || ''; });
  var preco = $('#preco');
  if (preco && C.preco) { preco.textContent = C.preco; preco.hidden = false; }

  // Topo fica sólido depois da primeira tela; botão flutuante aparece fora do agendamento
  var topo = $('.topo'), flutua = $('.zap-flutua'), agendar = $('#agendar');
  var aoRolar = function () {
    var y = window.scrollY;
    topo.classList.toggle('solido', y > 40);
    var r = agendar.getBoundingClientRect();
    var noAgendar = r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.3;
    flutua.classList.toggle('visivel', y > window.innerHeight * 0.8 && !noAgendar);
  };
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  // Vídeo de fundo da primeira tela (arquivo menor no celular; nada com movimento reduzido)
  var vid = $('.hero-fundo video');
  if (vid && !reduz) {
    vid.src = vid.getAttribute(celular ? 'data-src-m' : 'data-src');
    vid.addEventListener('playing', function () { vid.classList.add('pronto'); });
    var p = vid.play();
    if (p && p.catch) p.catch(function () {});
  }

  // Respirar com a sala: 4 s inspirando, 4 s soltando, com som ambiente
  var bt = $('#respirar'), guia = $('#guia'), som = $('#ambiente'), timer = null, passo = 0;
  var frases = ['inspire devagar…', 'solte o ar…'];
  var parar = function () {
    clearInterval(timer); timer = null;
    bt.classList.remove('respirando'); bt.setAttribute('aria-pressed', 'false');
    $('.rotulo-respirar', bt).textContent = 'Respirar com a sala';
    guia.textContent = '';
    if (som) som.pause();
  };
  bt.addEventListener('click', function () {
    if (timer) { parar(); return; }
    bt.classList.add('respirando'); bt.setAttribute('aria-pressed', 'true');
    $('.rotulo-respirar', bt).textContent = 'Parar';
    passo = 0; guia.textContent = frases[0];
    timer = setInterval(function () { passo++; guia.textContent = frases[passo % 2]; }, 4000);
    if (som) { som.volume = 0.55; var pr = som.play(); if (pr && pr.catch) pr.catch(function () {}); }
  });

  // Agendamento: monta a mensagem e a prévia do WhatsApp
  var form = $('#form'), previa = $('#previa'), enviar = $('#enviar'), copiar = $('#copiar');
  var lista = function (arr) {
    if (arr.length < 2) return arr.join('');
    return arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];
  };
  var marcados = function (nome) { return $$('input[name="' + nome + '"]:checked', form).map(function (i) { return i.value; }); };
  var montar = function () {
    var nome = $('#nome').value.trim();
    var ritual = marcados('ritual')[0] || '';
    var pede = marcados('pede'), dias = marcados('dia'), per = marcados('periodo');
    var l = [];
    l.push('Oi, Letícia! ' + (nome ? 'Aqui é ' + nome + '. ' : '') + 'Vim pelo seu site 🤍');
    if (ritual === 'Quero uma indicação') l.push('Queria agendar uma sessão e gostaria que você me indicasse o melhor ritual.');
    else l.push('Queria agendar uma sessão de ' + ritual.toLowerCase() + '.');
    if (pede.length) l.push('Meu corpo está pedindo: ' + lista(pede) + '.');
    if (dias.length || per.length) {
      var q = 'Fica melhor pra mim';
      if (dias.length) q += ' ' + lista(dias);
      if (per.length) q += (dias.length ? ', de ' : ' de ') + lista(per);
      l.push(q + '.');
    }
    if ($('#primeira').checked) l.push('É minha primeira sessão com você.');
    l.push('Quais horários você tem?');
    return l.join('\n');
  };
  var atualizar = function () {
    var m = montar();
    previa.textContent = m;
    enviar.href = waLink(m);
  };
  form.addEventListener('input', atualizar);
  form.addEventListener('change', atualizar);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  atualizar();

  copiar.addEventListener('click', function () {
    var ok = function () { copiar.textContent = 'Mensagem copiada'; setTimeout(function () { copiar.textContent = 'Copiar mensagem'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(montar()).then(ok, function () {});
  });

  // Links "Agendar <ritual>" já escolhem o ritual
  $$('[data-ritual]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.getAttribute('data-ritual');
      $$('input[name="ritual"]', form).forEach(function (i) { i.checked = i.value === v; });
      atualizar();
    });
  });

  // Entrada suave dos blocos
  if (!reduz && 'IntersectionObserver' in window) {
    var alvos = $$('.cabeca, .ritual, .sala-texto, .sala-video, .passos li, .sobre-grade > *, .duvidas details, .fecho .caixa');
    alvos.forEach(function (el) { el.classList.add('surge'); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('dentro'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    alvos.forEach(function (el) { io.observe(el); });
  }
})();
