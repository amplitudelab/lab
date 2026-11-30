// Moriá Pisos · interações da página: menu, entradas suaves, vídeo da primeira tela e galeria.
(function () {
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu
  var topo = document.getElementById('topo');
  var abre = topo && topo.querySelector('.abre-menu');
  if (abre) {
    abre.addEventListener('click', function () {
      var aberto = topo.classList.toggle('aberto');
      abre.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      abre.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    });
    topo.querySelectorAll('.menu a').forEach(function (a) {
      a.addEventListener('click', function () {
        topo.classList.remove('aberto');
        abre.setAttribute('aria-expanded', 'false');
      });
    });
  }
  var marcaRolagem = function () { if (topo) topo.classList.toggle('rolou', window.scrollY > 8); };
  window.addEventListener('scroll', marcaRolagem, { passive: true });
  marcaRolagem();

  // entradas suaves
  var surgem = document.querySelectorAll('.surge');
  if (calmo || !('IntersectionObserver' in window)) {
    surgem.forEach(function (el) { el.classList.add('visto'); });
  } else {
    var obs = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    surgem.forEach(function (el) { obs.observe(el); });
  }

  // vídeo da janela: só carrega depois da página, toca quando aparece, nunca com movimento reduzido
  var janela = document.getElementById('janela');
  var video = janela && janela.querySelector('video');
  if (video && !calmo) {
    var pequeno = window.matchMedia('(max-width: 760px)').matches;
    var conexao = navigator.connection || {};
    if (!conexao.saveData) {
      window.addEventListener('load', function () {
        video.src = pequeno ? video.getAttribute('data-src-m') : video.getAttribute('data-src');
        video.addEventListener('playing', function () { janela.classList.add('tocando'); video.classList.add('pronto'); }, { once: true });
        var tenta = function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); };
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (ents) {
            ents.forEach(function (e) { if (e.isIntersecting) tenta(); else video.pause(); });
          }).observe(janela);
        } else tenta();
      });
    }
  }

  // galeria: filtros e visor
  var galeria = document.getElementById('galeria');
  if (!galeria) return;
  var figuras = Array.prototype.slice.call(galeria.querySelectorAll('figure'));
  document.querySelectorAll('.filtros button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filtro');
      document.querySelectorAll('.filtros button').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      figuras.forEach(function (fig) { fig.hidden = !(f === 'todas' || fig.getAttribute('data-tipo') === f); });
    });
  });

  var visor = document.getElementById('visor');
  var vImg = visor.querySelector('img');
  var vTxt = visor.querySelector('p');
  var atual = 0;
  var volta = null;
  var visiveis = function () { return figuras.filter(function (f) { return !f.hidden; }); };
  var mostra = function (i) {
    var lista = visiveis();
    atual = (i + lista.length) % lista.length;
    var fig = lista[atual];
    var img = fig.querySelector('img');
    vImg.src = img.getAttribute('data-grande');
    vImg.alt = img.alt;
    vTxt.textContent = fig.querySelector('figcaption').textContent.replace(/\s+/g, ' ').trim();
  };
  var fecha = function () {
    visor.classList.remove('aberto');
    document.body.style.overflow = '';
    if (volta) volta.focus();
  };
  figuras.forEach(function (fig) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'abrir';
    b.setAttribute('aria-label', 'Ampliar: ' + fig.querySelector('img').alt);
    fig.appendChild(b);
    b.addEventListener('click', function () {
      volta = b;
      mostra(visiveis().indexOf(fig));
      visor.classList.add('aberto');
      document.body.style.overflow = 'hidden';
      visor.querySelector('.fecha').focus();
    });
  });
  visor.querySelector('.fecha').addEventListener('click', fecha);
  visor.querySelector('.ant').addEventListener('click', function () { mostra(atual - 1); });
  visor.querySelector('.prox').addEventListener('click', function () { mostra(atual + 1); });
  visor.addEventListener('click', function (e) { if (e.target === visor) fecha(); });
  document.addEventListener('keydown', function (e) {
    if (!visor.classList.contains('aberto')) return;
    if (e.key === 'Escape') fecha();
    if (e.key === 'ArrowLeft') mostra(atual - 1);
    if (e.key === 'ArrowRight') mostra(atual + 1);
  });
})();
