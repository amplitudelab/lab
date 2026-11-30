// Moriá Pisos · aba de pedido. Soma os ambientes, monta o resumo e abre o WhatsApp da loja com o
// pedido escrito. O rascunho fica só no aparelho (localStorage), nunca num servidor.
(function () {
  var CHAVE = 'moria-pedido:v1';
  var form = document.getElementById('pedido');
  if (!form) return;
  var lista = document.getElementById('ambientes');
  var tpl = document.getElementById('tpl-amb');
  var aviso = document.getElementById('aviso');

  // ---- números ----
  var num = function (v) {
    var s = String(v || '').trim().replace(/\s/g, '').replace(/m²?$/i, '');
    if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) && n > 0 ? n : 0;
  };
  var fmt = function (n, casas) {
    return n.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas == null ? 2 : casas });
  };
  var perda = function () {
    var p = (form.querySelector('[name=paginacao]:checked') || {}).value;
    return p === 'réguas retas' ? 0.1 : 0.15;
  };

  // ---- ambientes ----
  var novoAmb = function (dados) {
    var el = tpl.content.firstElementChild.cloneNode(true);
    var sel = el.querySelector('.nome-amb');
    if (dados && dados.escada) {
      el.classList.add('escada');
      sel.innerHTML = '<option>Escada</option>';
    }
    if (dados) {
      if (dados.nome && !dados.escada) sel.value = dados.nome;
      el.querySelector('.larg').value = dados.larg || '';
      el.querySelector('.comp').value = dados.comp || '';
      el.querySelector('.m2').value = dados.m2 || '';
      el.querySelector('.degraus').value = dados.degraus || '';
    }
    var modo = function () { el.classList.toggle('direta', sel.value === '__direta'); };
    sel.addEventListener('change', function () { modo(); atualiza(); });
    el.querySelector('.tira').addEventListener('click', function () {
      el.remove();
      if (!lista.children.length) novoAmb();
      atualiza();
    });
    modo();
    lista.appendChild(el);
    return el;
  };
  var lerAmbs = function () {
    return Array.prototype.map.call(lista.children, function (el) {
      var escada = el.classList.contains('escada');
      var sel = el.querySelector('.nome-amb').value;
      var o = {
        escada: escada,
        nome: escada ? 'Escada' : sel,
        larg: el.querySelector('.larg').value,
        comp: el.querySelector('.comp').value,
        m2: el.querySelector('.m2').value,
        degraus: el.querySelector('.degraus').value,
      };
      o.area = escada ? 0 : sel === '__direta' ? num(o.m2) : num(o.larg) * num(o.comp);
      el.querySelector('.area').textContent = escada ? (num(o.degraus) ? fmt(num(o.degraus), 0) + ' degr.' : '—') : fmt(o.area) + ' m²';
      return o;
    });
  };

  // ---- estado ----
  var valor = function (nome) { var i = form.querySelector('[name=' + nome + ']:checked'); return i ? i.value : ''; };
  var servicos = function () {
    return Array.prototype.filter.call(form.querySelectorAll('[name=servico]'), function (c) { return c.checked; }).map(function (c) {
      return c.getAttribute('data-id') === 'rodape' ? 'rodapé de ' + form.rodape.value : c.value;
    });
  };
  var estado = function () {
    var ambs = lerAmbs();
    var area = ambs.reduce(function (s, a) { return s + a.area; }, 0);
    var degraus = ambs.reduce(function (s, a) { return s + (a.escada ? num(a.degraus) : 0); }, 0);
    return {
      modo: valor('modo'), piso: valor('piso'), paginacao: valor('paginacao'), tom: valor('tom'),
      linha: form.linha.value.trim(), ambs: ambs, area: area, degraus: degraus, comPerda: area * (1 + perda()),
      servicos: servicos(), nome: form.nome.value.trim(), local: form.local.value.trim(),
      imovel: form.imovel.value, prazo: form.prazo.value, obs: form.obs.value.trim(),
    };
  };

  var linhaAmb = function (a) {
    if (a.escada) return 'Escada' + (num(a.degraus) ? ': ' + fmt(num(a.degraus), 0) + ' degraus' : '');
    if (!a.area) return '';
    var nome = a.nome === '__direta' ? 'Área informada' : a.nome;
    if (a.nome === '__direta') return nome + ': ' + fmt(a.area) + ' m²';
    return nome + ': ' + fmt(num(a.larg)) + ' × ' + fmt(num(a.comp)) + ' m = ' + fmt(a.area) + ' m²';
  };
  var descPiso = function (e) {
    if (!e.piso) return '';
    var t = e.piso;
    if (e.piso !== 'Quero indicação') t += ', ' + e.paginacao + (e.tom && e.tom !== 'ainda não sei' ? ', tom ' + e.tom : '');
    else t = 'Quero indicação de piso' + (e.tom && e.tom !== 'ainda não sei' ? ' (gosto de tom ' + e.tom + ')' : '');
    return t;
  };

  var mensagem = function (e) {
    var L = ['Olá, Moriá! Montei meu pedido pelo site:', ''];
    L.push('*' + e.modo + '*');
    var p = descPiso(e);
    if (p) L.push('*Piso:* ' + p);
    if (e.linha) L.push('*Linha/cor que vi:* ' + e.linha);
    var ambs = e.ambs.map(linhaAmb).filter(Boolean);
    if (ambs.length) {
      L.push('', '*Ambientes*');
      ambs.forEach(function (a) { L.push('• ' + a); });
      if (e.area) L.push('Total: ' + fmt(e.area) + ' m² (com ' + Math.round(perda() * 100) + '% de perda de corte: ' + fmt(e.comPerda, 1) + ' m²)');
    }
    if (e.servicos.length) L.push('', '*Serviços:* ' + e.servicos.join(', '));
    L.push('', '*Nome:* ' + e.nome, '*Local:* ' + e.local + ' (' + e.imovel.toLowerCase() + ')', '*Prazo:* ' + e.prazo);
    if (e.obs) L.push('*Observações:* ' + e.obs);
    return L.join('\n');
  };

  // ---- resumo ----
  var dl = document.getElementById('resumo-lista');
  var item = function (t, d) {
    if (!d) return;
    var a = document.createElement('dt'); a.textContent = t;
    var b = document.createElement('dd'); b.textContent = d;
    dl.appendChild(a); dl.appendChild(b);
  };
  var atualiza = function () {
    var e = estado();
    document.getElementById('total-m2').textContent = fmt(e.area, 1) + ' m²';
    document.getElementById('total-detalhe').textContent = e.area
      ? 'Com ' + Math.round(perda() * 100) + '% de perda de corte: ' + fmt(e.comPerda, 1) + ' m²'
      : e.degraus ? fmt(e.degraus, 0) + ' degraus de escada' : 'Some os ambientes do pedido';
    document.getElementById('barra-m2').textContent = fmt(e.area, 1) + ' m²';
    document.getElementById('barra-txt').textContent = e.piso ? e.piso : 'no pedido';
    dl.innerHTML = '';
    item('Tipo', e.modo);
    item('Piso', descPiso(e));
    item('Ambientes', e.ambs.map(linhaAmb).filter(Boolean).join(' · '));
    item('Serviços', e.servicos.join(', '));
    item('Contato', [e.nome, e.local].filter(Boolean).join(' · '));
    guarda(e);
  };

  // ---- rascunho no aparelho ----
  var guarda = function (e) {
    try {
      localStorage.setItem(CHAVE, JSON.stringify({
        modo: e.modo, piso: e.piso, paginacao: e.paginacao, tom: e.tom, linha: e.linha, ambs: e.ambs,
        servicos: Array.prototype.filter.call(form.querySelectorAll('[name=servico]'), function (c) { return c.checked; }).map(function (c) { return c.getAttribute('data-id'); }),
        rodape: form.rodape.value, nome: e.nome, local: e.local, imovel: e.imovel, prazo: e.prazo, obs: e.obs,
      }));
    } catch (err) { /* sem armazenamento: segue sem rascunho */ }
  };
  var marca = function (nome, v) {
    Array.prototype.forEach.call(form.querySelectorAll('[name=' + nome + ']'), function (i) { if (i.value === v) i.checked = true; });
  };
  var restaura = function () {
    var r = null;
    try { r = JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (err) { r = null; }
    if (!r) return false;
    marca('modo', r.modo); marca('piso', r.piso); marca('paginacao', r.paginacao); marca('tom', r.tom);
    form.linha.value = r.linha || '';
    (r.ambs || []).forEach(function (a) { novoAmb(a); });
    (r.servicos || []).forEach(function (id) { var c = form.querySelector('[name=servico][data-id="' + id + '"]'); if (c) c.checked = true; });
    if (r.rodape) form.rodape.value = r.rodape;
    form.nome.value = r.nome || ''; form.local.value = r.local || '';
    if (r.imovel) form.imovel.value = r.imovel;
    if (r.prazo) form.prazo.value = r.prazo;
    form.obs.value = r.obs || '';
    return true;
  };

  // ---- vindo de um botão do site (?piso= / ?servico=) ----
  var params = new URLSearchParams(location.search);
  var aplicaLink = function () {
    var p = params.get('piso');
    if (p) { var i = form.querySelector('[name=piso][data-id="' + p + '"]'); if (i) i.checked = true; }
    var s = params.get('servico');
    if (s === 'escada') { if (!lista.querySelector('.escada')) novoAmb({ escada: true }); }
    else if (s) { var c = form.querySelector('[name=servico][data-id="' + s + '"]'); if (c) c.checked = true; }
  };

  // ---- ligações ----
  var rodapeSel = document.getElementById('rodape-tipo');
  var mostraRodape = function () { rodapeSel.hidden = !document.getElementById('chk-rodape').checked; };
  form.addEventListener('input', atualiza);
  form.addEventListener('change', function () { mostraRodape(); atualiza(); });
  document.getElementById('mais-amb').addEventListener('click', function () { novoAmb().querySelector('select').focus(); atualiza(); });
  document.getElementById('mais-escada').addEventListener('click', function () { novoAmb({ escada: true }).querySelector('.degraus').focus(); atualiza(); });

  var valida = function (e) {
    var falta = [];
    [['nome', e.nome], ['local', e.local]].forEach(function (c) {
      var campo = form[c[0]];
      campo.setAttribute('aria-invalid', c[1] ? 'false' : 'true');
      if (!c[1]) falta.push(campo);
    });
    if (falta.length) {
      aviso.className = 'aviso';
      aviso.textContent = 'Falta o seu nome e o bairro para a gente responder.';
      falta[0].focus();
      return false;
    }
    if (!e.piso && !e.servicos.length && !e.area && !e.degraus) {
      aviso.className = 'aviso';
      aviso.textContent = 'Escolha um piso, um serviço ou some um ambiente.';
      return false;
    }
    return true;
  };

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var e = estado();
    if (!valida(e)) return;
    var url = 'https://wa.me/' + window.MORIA.whatsapp + '?text=' + encodeURIComponent(mensagem(e));
    aviso.className = 'aviso ok';
    aviso.textContent = 'Abrindo o WhatsApp com o seu pedido…';
    // com 'noopener' o window.open sempre devolve null; por isso o opener é zerado à mão
    var janela = window.open(url, '_blank');
    if (janela) janela.opener = null;
    else location.href = url;
  });

  document.getElementById('copiar').addEventListener('click', function () {
    var e = estado();
    var txt = mensagem(e);
    var ok = function () { aviso.className = 'aviso ok'; aviso.textContent = 'Pedido copiado. É só colar na conversa.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(ok, function () { aviso.textContent = 'Não deu para copiar aqui. Use o botão do WhatsApp.'; });
    } else {
      aviso.textContent = 'Não deu para copiar aqui. Use o botão do WhatsApp.';
    }
  });

  document.getElementById('limpar').addEventListener('click', function () {
    try { localStorage.removeItem(CHAVE); } catch (err) { /* nada */ }
    form.reset();
    lista.innerHTML = '';
    novoAmb();
    mostraRodape();
    aviso.textContent = '';
    atualiza();
  });

  // ---- início ----
  if (!restaura()) { novoAmb(); }
  if (!lista.children.length) novoAmb();
  aplicaLink();
  mostraRodape();
  atualiza();
})();
