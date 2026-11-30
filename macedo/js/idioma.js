// Escolhe a versão do site antes de desenhar a página: português (raiz), en/ ou es/.
// 1. Escolha manual guardada (PT/EN/ES no topo) vale sempre.
// 2. Sem escolha, só a raiz em português redireciona: o primeiro idioma do navegador que for
//    pt, en ou es decide. Se nenhum for, o fuso desempata (Brasil e Portugal ficam em português,
//    México e o resto da América hispânica vão para o espanhol, o resto para o inglês).
// 3. Robôs de busca e testes (?idioma=fixo) não são redirecionados.
(function () {
  'use strict';
  var CHAVE = 'macedo:idioma';
  var raiz = document.documentElement;
  if (location.hash.length > 1) raiz.classList.add('tudo-visivel');
  var atual = raiz.getAttribute('data-idioma');
  atual = atual === 'en' ? 'en' : atual === 'es' ? 'es' : 'pt';
  var params = new URLSearchParams(location.search);
  if (params.get('idioma') === 'fixo') return;
  if (/bot|crawl|spider|slurp|lighthouse|facebookexternalhit|embedly|preview/i.test(navigator.userAgent)) return;

  var guardado = null;
  try { guardado = localStorage.getItem(CHAVE); } catch (e) { /* modo privado */ }

  function detectar() {
    var lista = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < lista.length; i++) {
      var l = String(lista[i] || '').toLowerCase().slice(0, 2);
      if (l === 'pt' || l === 'en' || l === 'es') return l;
    }
    if (!lista[0]) return 'pt';
    var fuso = '';
    try { fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* sem Intl */ }
    if (/^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Santarem|Noronha|Eirunepe)$/.test(fuso) || /^(Europe\/Lisbon|Atlantic\/(Azores|Madeira))$/.test(fuso)) return 'pt';
    if (/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana|Bogota|Lima|Santiago|Buenos_Aires|Argentina\/.+|Montevideo|Asuncion|La_Paz|Caracas|Guayaquil|Panama|Costa_Rica|Guatemala|El_Salvador|Tegucigalpa|Managua|Havana|Santo_Domingo|Puerto_Rico)$/.test(fuso) || /^(Europe\/Madrid|Atlantic\/Canary)$/.test(fuso)) return 'es';
    return 'en';
  }

  var alvo = guardado === 'pt' || guardado === 'en' || guardado === 'es' ? guardado : (atual === 'pt' ? detectar() : atual);
  if (alvo === atual) return;
  var base = location.pathname.replace(/index\.html$/, '').replace(/(en|es)\/$/, '');
  location.replace(base + (alvo === 'pt' ? '' : alvo + '/') + location.search + location.hash);
})();
