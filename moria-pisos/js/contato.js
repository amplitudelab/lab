// Contatos da Moriá Pisos. Tudo o que o site usa para falar com a loja sai daqui.
// O WhatsApp veio das legendas do Instagram (@moriapisos1): "(11) 94707-9887".
window.MORIA = {
  whatsapp: '5511947079887',
  whatsappTexto: '(11) 94707-9887',
  instagram: 'moriapisos1',
  endereco: 'Rua Tijuco Preto, 532 · Tatuapé · São Paulo, SP · 03316-000',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Rua+Tijuco+Preto%2C+532%2C+Tatuap%C3%A9%2C+S%C3%A3o+Paulo+SP',
};

// Liga todo link com data-whats ao WhatsApp, com a mensagem do próprio atributo.
document.addEventListener('DOMContentLoaded', function () {
  var M = window.MORIA;
  document.querySelectorAll('[data-whats]').forEach(function (a) {
    var msg = a.getAttribute('data-whats') || 'Olá, Moriá! Vim pelo site e quero um orçamento.';
    a.href = 'https://wa.me/' + M.whatsapp + '?text=' + encodeURIComponent(msg);
    a.target = '_blank';
    a.rel = 'noopener';
  });
  document.querySelectorAll('[data-whats-texto]').forEach(function (el) { el.textContent = M.whatsappTexto; });
  document.querySelectorAll('[data-mapa]').forEach(function (a) { a.href = M.mapa; a.target = '_blank'; a.rel = 'noopener'; });
});
