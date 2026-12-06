/* Agenda do Oak: lê as datas (banco ou agenda.json) e desenha só tipografia sobre a foto dele.
   Mostra só datas de hoje em diante. Muda de idioma junto com a página. */
(function () {
  'use strict';
  var lista = document.getElementById('agenda-lista');
  if (!lista) return;

  var MES = {
    pt: ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'],
    en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  };
  var VAZIO = { pt: 'Novas datas em breve.', en: 'New dates coming soon.' };
  var dados = null;

  function lingua() { return (document.documentElement.lang || 'pt').toLowerCase().indexOf('en') === 0 ? 'en' : 'pt'; }
  function hoje() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function desenha() {
    if (!dados) return;
    var l = lingua(), h = hoje();
    var futuras = dados.filter(function (x) { return x && /^\d{4}-\d{2}-\d{2}$/.test(x.data) && x.data >= h; })
      .sort(function (a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : 0; });
    lista.textContent = '';
    if (!futuras.length) { var v = el('li', 'agenda-vazio', VAZIO[l]); v.setAttribute('data-i', 'ag_vazio'); lista.appendChild(v); return; }
    futuras.forEach(function (x) {
      var p = x.data.split('-'), li = el('li', 'data');
      var t = el('time', 'data-dia'); t.setAttribute('datetime', x.data);
      t.appendChild(el('b', null, String(parseInt(p[2], 10))));
      t.appendChild(el('span', null, MES[l][parseInt(p[1], 10) - 1] + ' · ' + p[0]));
      var info = el('div', 'data-info');
      var nome = el('h3', 'notranslate', x.evento || ''); nome.setAttribute('translate', 'no');
      info.appendChild(nome);
      var lugar = [x.cidade, x.uf ? '(' + x.uf + ')' : ''].filter(Boolean).join(' ');
      if (x.local) lugar = x.local + (lugar ? ' · ' + lugar : '');
      if (lugar) { var pl = el('p', 'notranslate', lugar); pl.setAttribute('translate', 'no'); info.appendChild(pl); }
      li.appendChild(t); li.appendChild(info);
      if (x.link && /^https:\/\//i.test(x.link)) {
        var a = el('a', 'data-link', '↗'); a.href = x.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', (l === 'en' ? 'Event page: ' : 'Página do evento: ') + (x.evento || ''));
        li.appendChild(a);
      }
      lista.appendChild(li);
    });
  }

  function carrega() {
    var C = window.OAK_AGENDA || {};
    var reserva = function () {
      return fetch('agenda.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { return j.datas || []; });
    };
    var p = C.url
      ? fetch(C.url + '/rest/v1/oak_agenda?select=id,data,evento,cidade,uf,local,link&order=data.asc', { headers: { apikey: C.anon, Authorization: 'Bearer ' + C.anon }, cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).catch(reserva)
      : reserva();
    p.then(function (d) { dados = d; desenha(); }).catch(function () { dados = []; desenha(); });
  }

  new MutationObserver(desenha).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  carrega();
})();
