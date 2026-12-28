// Escolhe a língua antes de desenhar a página. Escolha manual guardada vence; sem ela, só a raiz (polonês)
// redireciona, pela ordem de idiomas do navegador. Quem não lê polonês nem português vai para o inglês.
(function () {
  'use strict';
  var r = document.documentElement, atual = r.getAttribute('data-idioma');
  r.classList.add('js');
  if (/[?&]idioma=fixo/.test(location.search) || /bot|crawl|spider|slurp|lighthouse|facebookexternalhit|embedly|preview/i.test(navigator.userAgent)) return;
  var g = null;
  try { g = localStorage.getItem('mhavck:idioma'); } catch (e) { /* modo privado */ }
  if (!g) {
    if (atual !== 'pl') return;
    var l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'pl'];
    g = 'en';
    for (var i = 0; i < l.length; i++) { var c = String(l[i]).slice(0, 2).toLowerCase(); if (c === 'pl' || c === 'pt' || c === 'en') { g = c; break; } }
  }
  if (g === atual || !/^(pl|pt|en)$/.test(g)) return;
  var base = location.pathname.replace(/index\.html$/, '').replace(/(en|pt)\/$/, '');
  location.replace(base + (g === 'pl' ? '' : g + '/') + location.search + location.hash);
})();
