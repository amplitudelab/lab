/* Painel da agenda do Oak.
   A chave vem no link, depois do # (o navegador não manda essa parte para o servidor). Ela é guardada só
   nesta aba (sessionStorage) e tirada do endereço. O banco só guarda o hash dela e só aceita gravar
   pela função oak_agenda_salvar, que confere a chave. */
(function () {
  'use strict';
  var C = window.OAK_AGENDA || {};
  var $ = function (id) { return document.getElementById(id); };
  var UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
  var chave = '', itens = [], sujo = false;

  function hoje() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function estado(txt, tipo) { var e = $('p-estado'); e.textContent = txt || ''; e.className = 'p-estado' + (tipo ? ' ' + tipo : ''); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function cab() { return { apikey: C.anon, Authorization: 'Bearer ' + C.anon, 'Content-Type': 'application/json' }; }
  function rpc(nome, corpo) {
    return fetch(C.url + '/rest/v1/rpc/' + nome, { method: 'POST', headers: cab(), body: JSON.stringify(corpo), cache: 'no-store' })
      .then(function (r) { return r.text().then(function (t) { var j; try { j = JSON.parse(t); } catch (e) { j = t; } if (!r.ok) throw new Error((j && j.message) || 'erro ' + r.status); return j; }); });
  }

  /* ---------- lista na tela ---------- */
  function campo(rotulo, tipo, valor, nome, extra) {
    var l = el('label'); l.appendChild(el('span', null, rotulo));
    var i = el('input'); i.type = tipo; i.value = valor || ''; i.setAttribute('data-c', nome);
    if (extra) Object.keys(extra).forEach(function (k) { i.setAttribute(k, extra[k]); });
    l.appendChild(i); return l;
  }
  function desenha() {
    var ol = $('p-lista'); ol.textContent = '';
    if (!itens.length) { ol.appendChild(el('li', 'p-vazio', 'Nenhuma data ainda. Toque em “Adicionar data”.')); }
    var h = hoje(), temPassada = false;
    itens.forEach(function (x, k) {
      var li = el('li', 'p-item' + (x.data && x.data < h ? ' passou' : '')); if (x.data && x.data < h) temPassada = true;
      var a = el('div', 'p-linha');
      a.appendChild(campo('Data', 'date', x.data, 'data', { required: '' }));
      a.appendChild(campo('Nome do evento', 'text', x.evento, 'evento', { required: '', maxlength: '80', placeholder: 'Ex.: Dream On' }));
      var b = el('div', 'p-linha tres');
      b.appendChild(campo('Cidade', 'text', x.cidade, 'cidade', { maxlength: '60' }));
      var ul = el('label'); ul.appendChild(el('span', null, 'Estado'));
      var s = el('select'); s.setAttribute('data-c', 'uf'); s.appendChild(new Option('—', ''));
      UFS.forEach(function (u) { s.appendChild(new Option(u, u)); }); s.value = x.uf || ''; ul.appendChild(s); b.appendChild(ul);
      var c = el('div', 'p-linha');
      c.appendChild(campo('Local (opcional)', 'text', x.local, 'local', { maxlength: '80' }));
      c.appendChild(campo('Link do evento (opcional)', 'url', x.link, 'link', { maxlength: '300', placeholder: 'https://' }));
      var t = el('button', 'p-tira', '×'); t.type = 'button'; t.setAttribute('aria-label', 'Remover esta data'); t.setAttribute('data-k', k);
      [a, b, c, t].forEach(function (n) { li.appendChild(n); });
      li.setAttribute('data-k', k); ol.appendChild(li);
    });
    $('p-limpa').hidden = !temPassada;
  }
  function lerTela() {
    var ols = $('p-lista').querySelectorAll('.p-item');
    itens = Array.prototype.map.call(ols, function (li) {
      var o = {}; li.querySelectorAll('[data-c]').forEach(function (i) { o[i.getAttribute('data-c')] = (i.value || '').trim(); }); return o;
    });
  }
  function valida() {
    var ok = true, h = $('p-lista').querySelectorAll('.p-item');
    h.forEach(function (li, k) {
      var x = itens[k];
      var campos = { data: /^\d{4}-\d{2}-\d{2}$/.test(x.data), evento: x.evento.length > 0, link: !x.link || /^https:\/\//i.test(x.link) };
      Object.keys(campos).forEach(function (n) { var i = li.querySelector('[data-c=' + n + ']'); i.setAttribute('aria-invalid', String(!campos[n])); if (!campos[n]) ok = false; });
    });
    return ok;
  }

  /* ---------- ações ---------- */
  function liga() {
    $('p-add').addEventListener('click', function () { lerTela(); itens.push({ data: '', evento: '', cidade: '', uf: '', local: '', link: '' }); sujo = true; desenha(); var ult = $('p-lista').lastElementChild; if (ult) { var i = ult.querySelector('input'); if (i) i.focus(); } });
    $('p-limpa').addEventListener('click', function () { lerTela(); var h = hoje(); itens = itens.filter(function (x) { return !x.data || x.data >= h; }); sujo = true; desenha(); estado('Datas passadas tiradas da lista. Toque em “Salvar e publicar” para valer no site.'); });
    $('p-lista').addEventListener('click', function (e) { var b = e.target.closest('.p-tira'); if (!b) return; lerTela(); itens.splice(+b.getAttribute('data-k'), 1); sujo = true; desenha(); });
    $('p-lista').addEventListener('input', function () { sujo = true; });
    $('p-salva').addEventListener('click', salva);
    window.addEventListener('beforeunload', function (e) { if (sujo) { e.preventDefault(); e.returnValue = ''; } });
  }
  function salva() {
    lerTela();
    if (!valida()) { estado('Falta preencher a data e o nome do evento (ou o link precisa começar com https://).', 'erro'); return; }
    var b = $('p-salva'); b.disabled = true; estado('Salvando…');
    rpc('oak_agenda_salvar', { p_chave: chave, p_itens: itens.map(function (x) { return { data: x.data, evento: x.evento, cidade: x.cidade || null, uf: x.uf || null, local: x.local || null, link: x.link || null }; }) })
      .then(function () { sujo = false; estado('Publicado! O site já mostra as datas novas.', 'ok'); return carregar(); })
      .catch(function (e) { estado('Não consegui salvar: ' + e.message, 'erro'); })
      .then(function () { b.disabled = false; });
  }
  function carregar() {
    return fetch(C.url + '/rest/v1/oak_agenda?select=data,evento,cidade,uf,local,link&order=data.asc', { headers: cab(), cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('erro ' + r.status); return r.json(); })
      .then(function (d) { itens = d.map(function (x) { return { data: x.data, evento: x.evento || '', cidade: x.cidade || '', uf: x.uf || '', local: x.local || '', link: x.link || '' }; }); desenha(); });
  }

  /* ---------- início ---------- */
  function inicia() {
    var h = (location.hash || '').replace(/^#/, '');
    try { if (h) { sessionStorage.setItem('oak:chave', h); history.replaceState(null, '', location.pathname + location.search); } chave = sessionStorage.getItem('oak:chave') || ''; } catch (e) { chave = h; }
    if (!chave) { $('p-sem-chave').hidden = false; return; }
    $('p-app').hidden = false; liga();
    if (!C.url) { estado('O painel ainda não está ligado ao banco de dados. Avise a Amplitude Lab.', 'erro'); $('p-salva').disabled = true; $('p-add').disabled = true; return; }
    estado('Conferindo a chave…');
    rpc('oak_agenda_checar', { p_chave: chave }).then(function (ok) {
      if (!ok) { estado('Esta chave não vale (ou foi trocada). Peça um link novo à Amplitude Lab.', 'erro'); $('p-salva').disabled = true; $('p-add').disabled = true; try { sessionStorage.removeItem('oak:chave'); } catch (e) {} return; }
      estado(''); return carregar();
    }).catch(function (e) { estado('Não consegui falar com o banco: ' + e.message, 'erro'); });
  }
  inicia();
})();
