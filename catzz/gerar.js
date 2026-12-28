#!/usr/bin/env node
// Gera as duas versões do site do Catzz a partir de dados.json, onda.json e locales/*.json:
//   catzz/index.html (português) e catzz/en/index.html (inglês), mais sitemap.xml e robots.txt.
// Rode de novo sempre que mudar dados, textos ou este arquivo:  node catzz/gerar.js
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = __dirname;
const D = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados.json'), 'utf8'));
const ONDA = JSON.parse(fs.readFileSync(path.join(RAIZ, D.faixa.onda), 'utf8'));
// O script de idioma roda antes de tudo: vai embutido no <head> e a CSP libera só o hash dele.
const IDIOMA_JS = fs.readFileSync(path.join(RAIZ, 'js/idioma.js'), 'utf8').trim();
const IDIOMA_HASH = crypto.createHash('sha256').update(IDIOMA_JS, 'utf8').digest('base64');
const IDIOMAS = ['pt-BR', 'en'].map((l) => JSON.parse(fs.readFileSync(path.join(RAIZ, 'locales', l + '.json'), 'utf8')));
const PT = IDIOMAS[0];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const existe = (rel) => fs.existsSync(path.join(RAIZ, rel));
const tamanho = (rel) => {
  if (!existe(rel)) return '';
  const b = fs.statSync(path.join(RAIZ, rel)).size;
  return b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.round(b / 1024) + ' KB';
};
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const dois = (n) => String(n).padStart(2, '0');

// Dimensões das imagens (lidas do cabeçalho WebP/PNG/JPG) para o width/height evitarem CLS.
function dimensoes(rel) {
  const f = path.join(RAIZ, rel);
  if (!fs.existsSync(f)) return [0, 0];
  const b = fs.readFileSync(f);
  if (b.toString('ascii', 0, 4) === 'RIFF') {
    const tipo = b.toString('ascii', 12, 16);
    if (tipo === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (tipo === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (tipo === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  }
  if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff) {
    let i = 2;
    while (i < b.length) {
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return [0, 0];
}
function img(R, rel, alt, cls = '', tam = '100vw', extra = '') {
  const m = rel.replace(/\.webp$/, '-m.webp');
  const [w, h] = dimensoes(rel);
  const [wm] = existe(m) ? dimensoes(m) : [0];
  const srcset = wm && wm !== w ? ` srcset="${R}${m} ${wm}w, ${R}${rel} ${w}w" sizes="${tam}"` : '';
  return `<img class="${cls}" src="${R}${rel}"${srcset} width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"${extra}>`;
}
const foto = (id) => `assets/img/fotos/${id}.webp`;
const recorte = (id) => `assets/img/recortes/${id}.webp`;
const [LW, LH] = dimensoes('assets/img/logo.webp');
const logoImg = (R, cls, tam, extra = '') => `<img class="${cls}" src="${R}assets/img/logo.webp" srcset="${R}assets/img/logo-m.webp 560w, ${R}assets/img/logo.webp ${LW}w" sizes="${tam}" width="${LW}" height="${LH}"${extra}>`;

const ICONE = {
  play: '<svg class="i i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pausa: '<svg class="i i-pausa" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
  seta: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
  baixar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
  fechar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
  estrela: '<svg class="i i-estrela" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.9 7.6L23 9.3l-6.2 5.2L18.8 23 12 18.6 5.2 23l2-8.5L1 9.3l8.1-.7z"/></svg>',
};
const BARRAS = '<span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
// Fita de letreiro que corre entre as atrações.
const FITA = (txt, cor) => `<div class="fita fita--${cor}" aria-hidden="true"><div class="fita-trilho"><span>${esc((txt + '  ★  ').repeat(8))}</span><span>${esc((txt + '  ★  ').repeat(8))}</span></div></div>`;
// Barra da lona: os gomos listrados que penduram no alto de cada atração.
const BARRA = (cor) => `<div class="barra barra--${cor}" aria-hidden="true"></div>`;
// Aro de lâmpadas em volta do Catzz: dois grupos que se revezam.
const ARO = (() => {
  const n = 44, g = ['', ''];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g[i % 2] += `<circle cx="${(200 + Math.cos(a) * 188).toFixed(1)}" cy="${(200 + Math.sin(a) * 188).toFixed(1)}" r="5.4"/>`; }
  return `<svg class="aro" viewBox="0 0 400 400" aria-hidden="true"><circle class="aro-disco" cx="200" cy="200" r="172"/><circle class="aro-trilho" cx="200" cy="200" r="188"/><g class="luz luz--a">${g[0]}</g><g class="luz luz--b">${g[1]}</g></svg>`;
})();
// Parque ao fundo da montanha-russa: roda-gigante, tendas e bandeirinhas, só silhueta e luz.
const RODA = (() => {
  let raios = '', cabines = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, x = (200 + Math.cos(a) * 168).toFixed(1), y = (200 + Math.sin(a) * 168).toFixed(1);
    raios += `<path d="M200 200L${x} ${y}"/>`; cabines += `<circle cx="${x}" cy="${y}" r="15" class="cab cab--${i % 3}"/>`;
  }
  return `<svg class="roda" viewBox="0 0 400 400" aria-hidden="true"><g class="roda-gira"><g class="roda-ferro">${raios}<circle cx="200" cy="200" r="168"/><circle cx="200" cy="200" r="120"/><circle cx="200" cy="200" r="22"/></g>${cabines}</g></svg>`;
})();
const TENDA = (x, w, h) => `<path d="M${x} 200v-${h * 0.42}l${w / 2}-${h * 0.58}l${w / 2} ${h * 0.58}v${h * 0.42}z"/><path d="M${x + w / 2} ${200 - h}v-24l18 7-18 7"/>`;
const PARQUE = `<svg class="parque" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${TENDA(20, 260, 130)}${TENDA(250, 170, 92)}${TENDA(520, 220, 110)}${TENDA(780, 320, 158)}${TENDA(1070, 180, 88)}${TENDA(1290, 270, 136)}<path d="M0 200v-26h1600v26z"/></svg>`;

function pagina(L) {
  const R = L.caminho ? '../' : '';
  const url = D.site.base + L.caminho;
  const outro = IDIOMAS.find((x) => x !== L);
  const fx = D.faixa;
  const contato = D.contato;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: 'Catzz',
    url,
    image: D.site.base + 'assets/img/compartilhar.jpg',
    logo: D.site.base + 'assets/img/icone-512.png',
    description: L.meta.descricao,
    genre: D.artista.generos,
    member: { '@type': 'Person', name: D.artista.pessoa },
    track: { '@type': 'MusicRecording', name: fx.titulo, byArtist: 'Catzz' },
  };
  if (D.redes.length) ld.sameAs = D.redes.map((r) => r.url);

  // Montanha-russa: o perfil da faixa, um ponto por compasso, suavizado.
  const MW = ONDA.length * 10, MH = 300;
  // Invertido: energia alta é vale (velocidade), break e breakdown são morros. Cada drop vira a queda.
  // Curva larga, de trilho: média de nove compassos e um ponto a cada três.
  const media = (i) => { let s = 0, n = 0; for (let k = -4; k <= 4; k++) { const v = ONDA[i + k]; if (v !== undefined) { s += v * (5 - Math.abs(k)); n += 5 - Math.abs(k); } } return s / n; };
  const alt = ONDA.map((v, i) => Math.pow(media(i), 1.6));
  const amin = Math.min(...alt), amax = Math.max(...alt);
  const nos = []; for (let i = 0; i < ONDA.length; i += 3) nos.push(i); if (nos[nos.length - 1] !== ONDA.length - 1) nos.push(ONDA.length - 1);
  const yNo = nos.map((i) => 30 + ((alt[i] - amin) / (amax - amin)) * (MH - 70));
  // Altura em cada compasso: a mesma curva desenhada (Hermite com tangente horizontal nos nós).
  const ys = ONDA.map((_, i) => { let k = nos.findIndex((n) => n >= i); if (nos[k] === i) return +yNo[k].toFixed(1); const a = nos[k - 1], b = nos[k], r = (i - a) / (b - a), h = r * r * (3 - 2 * r); return +(yNo[k - 1] + (yNo[k] - yNo[k - 1]) * h).toFixed(1); });
  let trilho = `M0 ${ys[0]}`;
  for (let i = 1; i < ys.length; i++) trilho += `L${i * 10} ${ys[i]}`;
  const dormentes = ys.map((y, i) => i % 2 ? '' : `<line x1="${i * 10}" y1="${y}" x2="${i * 10}" y2="${MH}"/>`).join('');
  const quedas = fx.drops.map((t, i) => {
    const x = ((t / fx.duracao) * 100).toFixed(2);
    return `<button class="queda" type="button" data-ir="${t}" data-x="${x}" aria-label="${esc(L.montanha.queda)} ${i + 1} · ${mmss(t)}"><span class="queda-n">${i + 1}</span><span class="queda-txt">${mmss(t)}</span></button>`;
  }).join('');
  const fichas = fx.drops.map((t, i) => `<button class="ficha" type="button" data-ir="${t}"><b>${i + 1}</b>${esc(L.montanha.queda)} · ${mmss(t)}</button>`).join('');

  const frases = L.apresentador.frases.map((f, i) => `<p class="frase" data-f="${i}">${f.split(' ').map((w) => `<span class="palavra">${esc(w)}</span>`).join(' ')}</p>`).join('\n          ');
  const estilos = D.estilos.map((e) => `<li class="notranslate" translate="no">${esc(e)}</li>`).join('');

  // Fotos: os três retratos originais, colados lado a lado.
  const fotosCartaz = D.fotos.galeria.map((id, k) => `
        <figure class="foto" data-k="${k}">${img(R, foto(id), L.fotos[id], 'foto-img', '(min-width: 900px) 30vw, 92vw')}</figure>`).join('');

  // Cidades: um ingresso por cidade.
  const cidades = D.cidades.map((c, i) => `<li class="cidade"><span class="cidade-n">${dois(i + 1)}</span><span class="cidade-nome notranslate" translate="no">${esc(c)}</span><span class="cidade-uf">${esc(L.cidades.estado)}</span></li>`).join('');

  // SoundCloud: as faixas lançadas, a mais nova primeiro. O player só carrega quando pedem.
  const mesAno = (d) => { const [a, m] = d.split('-').map(Number); return new Date(a, m - 1, 15).toLocaleDateString(L.lang, { month: 'short', year: 'numeric' }).replace('.', ''); };
  const faixasSc = D.soundcloud.faixas.map((f, i) => `
        <li class="sc-faixa">
          <span class="sc-n">${dois(i + 1)}</span>
          <span class="sc-info">
            <span class="sc-titulo notranslate" translate="no">${esc(f.titulo)}</span>
            <span class="sc-meta">${[f.genero, f.contest ? L.soundcloud.contest : L.soundcloud.set, mesAno(f.data)].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')}</span>
          </span>
          <button class="sc-tocar" type="button" data-soundcloud="${esc(f.url)}" data-titulo="${esc(f.titulo)}" aria-label="${esc(L.soundcloud.ouvir_aqui)} · ${esc(f.titulo)}">${ICONE.play}</button>
          <a class="sc-abrir" href="${esc(f.url)}" target="_blank" rel="noopener" aria-label="${esc(L.soundcloud.abrir)} · ${esc(f.titulo)} (${esc(L.soundcloud.nova_aba)})">${ICONE.seta}</a>
          <div class="sc-caixa" hidden></div>
        </li>`).join('');

  // Fundo vivo: os vídeos das noites, vistos pela janela do letreiro.
  const comVideo = D.eventos.filter((v) => v.loop && existe(v.loop));
  const fundoVivo = comVideo.map((v) => `${R}${v.loop}|${R}${v.loop_m}`).join(',');

  // Carrossel: um cavalinho por evento. Com vídeo, a noite passa na moldura; sem vídeo, vira cartaz.
  const tempo = (s) => s < 60 ? s + ' ' + L.ui.s : Math.floor(s / 60) + ' ' + L.ui.min + (s % 60 ? ' ' + dois(s % 60) + ' ' + L.ui.s : '');
  const eventos = D.eventos.filter((v) => !v.loop || existe(v.loop)).map((v, i, todos) => {
    const nome = v.evento || L.eventos.filmes[v.id];
    const lugar = v.lugar || L.eventos.ao_vivo;
    const temFilme = v.filme && existe(v.filme);
    const meta = [v.ano, temFilme ? tempo(v.duracao) : ''].filter(Boolean).join(' · ');
    const dentro = v.loop
      ? `<video class="evento-video" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" poster="${R}${v.capa}" data-src="${R}${v.loop}" data-src-m="${R}${v.loop_m}"></video>`
      : `<span class="evento-cartaz evento-cartaz--${v.cor}" aria-hidden="true"><img src="${R}assets/img/mao.webp" width="200" height="150" alt="" loading="lazy"><b class="notranslate" translate="no">${esc(nome)}</b><i>Hard Bounce</i></span>`;
    const midia = temFilme
      ? `<button class="evento-midia" type="button" data-filme="${R}${v.filme}" data-capa="${R}${v.capa}" data-titulo="${esc(nome)}" aria-label="${esc(L.ui.assistir)} · ${esc(nome)}">${dentro}<span class="evento-play">${ICONE.play}</span></button>`
      : v.youtube
        ? `<button class="evento-midia" type="button" data-youtube="${esc(v.youtube)}" data-titulo="${esc(nome)}" aria-label="${esc(L.eventos.ver_set)} · ${esc(nome)}">${dentro}<span class="evento-play">${ICONE.play}</span></button>`
        : `<div class="evento-midia">${dentro}</div>`;
    return `
          <li class="evento">
            <span class="vara" aria-hidden="true"></span>
            <article class="evento-corpo" aria-labelledby="evento-t-${v.id}">
              ${midia}
              <div class="evento-placa">
                <h3 class="evento-nome${v.evento ? ' notranslate" translate="no' : ''}" id="evento-t-${v.id}">${esc(nome)}</h3>
                <p class="evento-lugar">${esc(lugar)}</p>
                ${meta ? `<p class="evento-meta">${esc(meta)}</p>` : ''}
              </div>
            </article>
          </li>`;
  }).join('');

  // YouTube: a tela é desenhada aqui; o vídeo do YouTube só carrega no toque.
  const telas = D.youtube.videos.map((v) => `
        <article class="tela">
          <button class="tela-quadro tela-quadro--${v.arte}" type="button" data-youtube="${esc(v.id)}" data-titulo="Catzz · ${esc(v.titulo)}" aria-label="${esc(L.youtube.assistir)} · ${esc(v.titulo)}">
            <span class="tela-raios" aria-hidden="true"></span>
            <img class="tela-logo" src="${R}assets/img/logo-m.webp" width="${dimensoes('assets/img/logo-m.webp')[0]}" height="${dimensoes('assets/img/logo-m.webp')[1]}" alt="" loading="lazy">
            <span class="tela-nome notranslate" translate="no" aria-hidden="true">${esc(v.titulo)}</span>
            <span class="tela-play" aria-hidden="true">${ICONE.play}</span>
            <span class="tela-dur" aria-hidden="true">${esc(v.duracao)}</span>
          </button>
          <h3 class="tela-titulo notranslate" translate="no">${esc(v.titulo)}</h3>
          <p class="tela-texto">${esc(L.youtube[v.texto])}</p>
        </article>`).join('');

  const contatos = [
    contato.email && `<a class="botao botao--neon" href="mailto:${esc(contato.email)}">${esc(contato.email)}${ICONE.seta}</a>`,
    contato.whatsapp && `<a class="botao botao--neon" href="https://wa.me/${esc(contato.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp${ICONE.seta}</a>`,
    contato.instagram_dm && `<a class="botao botao--neon" href="${esc(contato.instagram_dm)}" target="_blank" rel="noopener">Instagram${ICONE.seta}</a>`,
  ].filter(Boolean).join('\n          ');
  const canalPrincipal = contato.email ? `mailto:${contato.email}` : contato.whatsapp ? `https://wa.me/${contato.whatsapp.replace(/\D/g, '')}` : contato.instagram_dm;

  const logosPress = D.press.logos.filter((l) => existe(l.arquivo)).map((l) => `<li class="press-logo press-logo--${l.fundo}">
            <a href="${R}${l.arquivo}" download>
              <img src="${R}${l.arquivo}" alt="" loading="lazy" decoding="async" width="${dimensoes(l.arquivo)[0]}" height="${dimensoes(l.arquivo)[1]}">
              <span class="press-logo-nome">${esc(L.press.logo_nomes[l.id])}</span>
              <span class="press-dados">${ICONE.baixar}<span>PNG · ${tamanho(l.arquivo)}</span></span>
            </a>
          </li>`).join('\n          ');

  const redes = D.redes.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.nome)}</a></li>`).join('');

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'sha256-${IDIOMA_HASH}'`,
    "style-src 'self'",
    "img-src 'self' data:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    'frame-src https://w.soundcloud.com https://www.youtube-nocookie.com',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  let li = 0;
  const letreiro = L.letreiro.frase.split(' ').map((p) => `<span class="letreiro-palavra">${p.split('').map((ch) => `<span class="lampada-letra" data-i="${li++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');

  return `<!doctype html>
<html lang="${L.lang}" data-idioma="${L.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<script>${IDIOMA_JS}</script>
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(L.meta.titulo)}</title>
<meta name="description" content="${esc(L.meta.descricao)}">
${D.site.indexar ? '' : '<meta name="robots" content="noindex, nofollow">\n'}<link rel="canonical" href="${url}">
${IDIOMAS.map((x) => `<link rel="alternate" hreflang="${x.lang}" href="${D.site.base + x.caminho}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${D.site.base}">
<meta name="theme-color" content="#120a1c">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Catzz">
<meta property="og:title" content="${esc(L.meta.titulo)}">
<meta property="og:description" content="${esc(L.meta.descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${L.og_locale}">
<meta property="og:locale:alternate" content="${outro.og_locale}">
<meta property="og:image" content="${D.site.base}assets/img/compartilhar.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(L.meta.og_alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${R}assets/img/favicon.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="${R}assets/img/icone-180.png">
<link rel="preload" href="${R}fonts/GrenzeGotisch.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}css/site.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="pular sr-foco" href="#conteudo">${esc(L.ui.pular_conteudo)}</a>

<div class="entrada" id="entrada" hidden role="dialog" aria-modal="true" aria-labelledby="entrada-t">
  <div class="entrada-raios" aria-hidden="true"></div>
  ${BARRA('neon')}
  <div class="entrada-corpo">
    <p class="rotulo entrada-rotulo">${esc(L.entrada.rotulo)}</p>
    <h2 class="entrada-titulo" id="entrada-t">${esc(L.entrada.titulo)}</h2>
    <div class="ingresso">
      <div class="ingresso-corpo">
        <p class="ingresso-tipo">${esc(L.entrada.ingresso)} · ${esc(L.entrada.admite)}</p>
        <img class="ingresso-logo" src="${R}assets/img/logo.webp" width="${LW}" height="${LH}" alt="Catzz">
        <p class="ingresso-faixa notranslate" translate="no">${esc(fx.titulo)}</p>
        <p class="ingresso-atracao">${esc(L.entrada.atracao)}</p>
      </div>
      <div class="ingresso-canhoto" aria-hidden="true"><span>${esc(L.entrada.numero)}</span></div>
    </div>
    <button class="entrada-botao quica" type="button" data-entrar="som"><span class="entrada-botao-txt">${esc(L.entrada.botao)}</span><span class="entrada-botao-sub">${esc(L.entrada.botao_sub)}</span></button>
    <p class="entrada-fone">${esc(L.entrada.fone)}</p>
    <button class="entrada-sem-som" type="button" data-entrar="mudo">${esc(L.entrada.sem_som)}</button>
  </div>
</div>

<div class="abertura" id="abertura" hidden data-src="${R}${D.midia.abertura}" data-src-v="${R}${D.midia.abertura_v}">
  <video class="abertura-video" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
</div>

<div class="confete" aria-hidden="true"></div>

<div class="fundo-vivo" aria-hidden="true" data-videos="${esc(fundoVivo)}"><video class="fundo-vivo-video" muted playsinline preload="none" tabindex="-1"></video><video class="fundo-vivo-video" muted playsinline preload="none" tabindex="-1"></video></div>

<header class="topo" id="topo">
  <a class="topo-marca quica" href="#picadeiro" aria-label="Catzz · ${esc(L.ui.topo)}"><img src="${R}assets/img/logo-m.webp" width="${dimensoes('assets/img/logo-m.webp')[0]}" height="${dimensoes('assets/img/logo-m.webp')[1]}" alt=""></a>
  <nav class="topo-nav" id="menu" aria-label="${esc(L.ui.nav_aria)}">
    <ul>
      <li><a href="#montanha">${esc(L.nav.montanha)}</a></li>
      <li><a href="#apresentador">${esc(L.nav.apresentador)}</a></li>
      <li><a href="#eventos">${esc(L.nav.eventos)}</a></li>
      <li><a href="#soundcloud">${esc(L.nav.faixas)}</a></li>
      <li><a href="#videos">${esc(L.nav.videos)}</a></li>
      <li><a href="#press">${esc(L.nav.press)}</a></li>
      <li><a class="topo-booking" href="#booking">${esc(L.nav.booking)}</a></li>
    </ul>
  </nav>
  <div class="topo-acoes">
    <button class="som" type="button" aria-pressed="false" aria-label="${esc(L.ui.som_ligar)}" data-ligar="${esc(L.ui.som_ligar)}" data-desligar="${esc(L.ui.som_desligar)}">${BARRAS}<span class="som-texto">${esc(L.ui.som_ligar)}</span></button>
    <div class="idiomas" role="group" aria-label="${esc(L.ui.idioma_aria)}">
      ${IDIOMAS.map((x) => x === L ? `<span class="idioma idioma--atual" aria-current="true" lang="${x.lang}">${x.lang === 'en' ? 'EN' : 'PT'}</span>` : `<a class="idioma" href="${R}${x.caminho}" hreflang="${x.lang}" lang="${x.lang}" data-idioma-para="${x.lang}" aria-label="${x.lang === 'en' ? 'EN · English' : 'PT · Português'}">${x.lang === 'en' ? 'EN' : 'PT'}</a>`).join('<span class="idioma-sep" aria-hidden="true">/</span>')}
    </div>
    <button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu" data-abrir="${esc(L.ui.menu)}" data-fechar="${esc(L.ui.fechar_menu)}"><span class="menu-botao-linhas" aria-hidden="true"></span><span class="sr">${esc(L.ui.menu)}</span></button>
  </div>
</header>

<div class="hud" role="group" aria-label="${esc(L.ui.hud_aria)}">
  <span class="hud-bpm" aria-hidden="true"><i></i><b>${fx.bpm}</b> BPM</span>
  <span class="hud-faixa notranslate" translate="no">${esc(fx.titulo)}</span>
  <span class="hud-tempo" aria-hidden="true">0:00</span>
  <button class="hud-movimento" type="button" aria-pressed="false" data-pausar="${esc(L.ui.hud_pausar)}" data-seguir="${esc(L.ui.hud_seguir)}"><span class="sr">${esc(L.ui.hud_pausar)}</span>${ICONE.pausa}${ICONE.play}</button>
</div>

<main id="conteudo">

  <section class="picadeiro" id="picadeiro" aria-labelledby="picadeiro-t">
    <div class="picadeiro-raios" aria-hidden="true"></div>
    ${BARRA('neon')}
    <div class="picadeiro-arte">
      <div class="picadeiro-aro quica" aria-hidden="true">${ARO}</div>
      ${img(R, recorte(D.fotos.recortes.inicio), L.fotos[D.fotos.recortes.inicio], 'picadeiro-foto', '(min-width: 900px) 760px, 120vw').replace('loading="lazy"', 'fetchpriority="high"')}
    </div>
    <div class="picadeiro-corpo">
      <h1 class="picadeiro-titulo" id="picadeiro-t"><span class="sr">Catzz</span><span class="picadeiro-marca quica">${logoImg(R, 'picadeiro-logo', '(max-width: 899px) 94vw, 860px', ' alt="" fetchpriority="high"')}</span></h1>
      <p class="picadeiro-linhas"><span>${esc(L.inicio.linha1)}</span> <span>${esc(L.inicio.linha2)}</span></p>
      <div class="acoes">
        <a class="botao botao--acido" href="#montanha">${esc(L.inicio.ouvir)}${ICONE.seta}</a>
        <a class="botao botao--osso" href="#booking">${esc(L.inicio.booking)}</a>
      </div>
      <p class="picadeiro-agora"><span class="so-com-som">${esc(L.inicio.agora)}</span><span class="so-sem-som">${esc(L.inicio.agora_mudo)}</span></p>
    </div>
  </section>

  ${FITA("LET'S HARD DANCE!!", 'acido')}

  <section class="montanha" id="montanha" aria-labelledby="montanha-t">
    <div class="montanha-ceu" aria-hidden="true">${RODA}${PARQUE}</div>
    <header class="secao-cab" data-entra>
      <p class="rotulo">${esc(L.montanha.rotulo)}</p>
      <h2 class="montanha-titulo quica notranslate" id="montanha-t" translate="no">${esc(L.montanha.titulo)}</h2>
      <p class="secao-intro"><span class="so-com-som">${esc(L.montanha.texto)}</span><span class="so-sem-som">${esc(L.montanha.texto_mudo)}</span></p>
    </header>
    <div class="montanha-palco" data-duracao="${fx.duracao}" data-ys="${ys.join(',')}" data-mw="${MW}" data-mh="${MH}">
      <div class="montanha-rolo">
        <svg class="montanha-svg" viewBox="0 0 ${MW} ${MH}" preserveAspectRatio="none" aria-hidden="true">
          <g class="dormentes">${dormentes}</g>
          <path class="trilho trilho--sombra" d="${trilho}"/>
          <path class="trilho trilho--fundo" d="${trilho}"/>
          <path class="trilho trilho--luz" d="${trilho}" pathLength="1000"/>
        </svg>
        <span class="carrinho" aria-hidden="true"><img class="quica" src="${R}assets/img/mao.webp" width="200" height="150" alt=""></span>
        ${quedas}
      </div>
    </div>
    <div class="montanha-controles">
      <button class="montanha-play" type="button" aria-label="${esc(L.ui.tocar)} · ${esc(fx.titulo)}" data-tocar="${esc(L.ui.tocar)} · ${esc(fx.titulo)}" data-pausar="${esc(L.ui.pausar)} · ${esc(fx.titulo)}">${ICONE.play}${ICONE.pausa}</button>
      <p class="montanha-tempo"><span class="montanha-agora">0:00</span> / ${mmss(fx.duracao)}</p>
      <p class="montanha-bpm"><b>${fx.bpm}</b> ${esc(L.montanha.bpm)}</p>
      <div class="fichas">${fichas}</div>
      <p class="nota">${esc(L.montanha.dica)}</p>
    </div>
  </section>

  <section class="apresentador claro" id="apresentador" aria-labelledby="apresentador-t">
    ${BARRA('acido')}
    <div class="apresentador-grade">
      <figure class="cartaz" data-entra>
        <div class="cartaz-quadro">
          <span class="cartaz-raios" aria-hidden="true"></span>
          ${img(R, recorte(D.fotos.recortes.apresentador), L.fotos[D.fotos.recortes.apresentador], 'cartaz-img', '(min-width: 900px) 44vw, 92vw')}
        </div>
        <p class="cartaz-hoje" aria-hidden="true">${esc(L.apresentador.cartaz_hoje)}</p>
        <figcaption class="cartaz-sub">${esc(L.apresentador.cartaz_sub)}</figcaption>
      </figure>
      <div class="apresentador-corpo">
        <p class="rotulo">${esc(L.apresentador.rotulo)}</p>
        <h2 class="secao-titulo" id="apresentador-t">${esc(L.apresentador.titulo)}</h2>
        <div class="frases">
          ${frases}
        </div>
        <p class="apresentador-fecho">${esc(L.apresentador.fecho)}</p>
        <p class="apresentador-estilos-t">${esc(L.apresentador.estilos)}</p>
        <ul class="estilos">${estilos}</ul>
      </div>
    </div>
  </section>

  <section class="eventos" id="eventos" aria-labelledby="eventos-t">
    <header class="secao-cab" data-entra>
      <p class="rotulo">${esc(L.eventos.rotulo)}</p>
      <h2 class="secao-titulo" id="eventos-t">${esc(L.eventos.titulo)}</h2>
      <p class="secao-intro">${esc(L.eventos.texto)}</p>
    </header>
    <div class="carrossel" role="group" aria-roledescription="carousel" aria-labelledby="eventos-t">
      <div class="carrossel-teto" aria-hidden="true"><span class="carrossel-lona"></span><span class="carrossel-luzes"></span>${BARRA('neon')}</div>
      <ul class="carrossel-pista" tabindex="0" aria-labelledby="eventos-t">${eventos}
      </ul>
      <div class="carrossel-base" aria-hidden="true"></div>
      <div class="carrossel-controles">
        <button class="girar girar--ant" type="button" aria-label="${esc(L.eventos.anterior)}">${ICONE.seta}</button>
        <p class="carrossel-conta" aria-hidden="true"><b>1</b> / ${D.eventos.length}</p>
        <button class="girar girar--prox" type="button" aria-label="${esc(L.eventos.proximo)}">${ICONE.seta}</button>
      </div>
    </div>
  </section>

  <section class="cidades" id="cidades" aria-labelledby="cidades-t">
    <header class="secao-cab" data-entra>
      <p class="rotulo">${esc(L.cidades.rotulo)}</p>
      <h2 class="secao-titulo" id="cidades-t">${esc(L.cidades.titulo)}</h2>
      <p class="secao-intro">${esc(L.cidades.texto)}</p>
    </header>
    <ol class="cidades-lista">${cidades}<li class="cidade cidade--vaga"><a href="#booking"><span class="cidade-n">${dois(D.cidades.length + 1)}</span><span class="cidade-nome">${esc(L.cidades.vaga)}</span></a></li></ol>
  </section>

  <section class="soundcloud" id="soundcloud" aria-labelledby="soundcloud-t">
    ${BARRA('ouro')}
    <header class="secao-cab" data-entra>
      <p class="rotulo">${esc(L.soundcloud.rotulo)}</p>
      <h2 class="secao-titulo" id="soundcloud-t">${esc(L.soundcloud.titulo)}</h2>
      <p class="secao-intro">${esc(L.soundcloud.texto)}</p>
    </header>
    <div class="sc-grade">
      <article class="sc-destaque">
        <div class="disco" aria-hidden="true"><span class="disco-vinil"></span><img src="${R}assets/img/mao.webp" width="200" height="150" alt="" loading="lazy"></div>
        <p class="rotulo">${esc(L.soundcloud.lancamento)} · ${esc(mesAno(fx.lancada.slice(0, 7)))}</p>
        <h3 class="sc-destaque-titulo notranslate" translate="no">${esc(fx.titulo)}</h3>
        <p class="sc-destaque-texto">${esc(L.soundcloud.destaque)}</p>
        <div class="acoes">
          <button class="botao botao--breu" type="button" data-soundcloud="${esc(fx.soundcloud)}" data-titulo="${esc(fx.titulo)}">${ICONE.play}<span>${esc(L.soundcloud.ouvir_aqui)}</span></button>
          <a class="botao botao--osso" href="${esc(fx.soundcloud)}" target="_blank" rel="noopener">SoundCloud${ICONE.seta}</a>
        </div>
        <p class="nota">${esc(L.soundcloud.aviso)}</p>
        <div class="sc-caixa" hidden></div>
      </article>
      <div class="sc-lista-caixa">
        <h3 class="sub-titulo">${esc(L.soundcloud.lista)}</h3>
        <ol class="sc-lista">${faixasSc}
        </ol>
        <a class="botao botao--ouro sc-perfil" href="${esc(D.soundcloud.perfil)}" target="_blank" rel="noopener">${esc(L.soundcloud.perfil)}${ICONE.seta}</a>
      </div>
    </div>
  </section>

  <section class="videos" id="videos" aria-labelledby="videos-t">
    ${BARRA('osso')}
    <header class="secao-cab" data-entra>
      <p class="rotulo">${esc(L.youtube.rotulo)}</p>
      <h2 class="secao-titulo" id="videos-t">${esc(L.youtube.titulo)}</h2>
    </header>
    <div class="telas">${telas}
    </div>
    <div class="videos-fim">
      <a class="botao botao--breu" href="${esc(D.youtube.canal)}" target="_blank" rel="noopener">${esc(L.youtube.canal)}${ICONE.seta}</a>
      <p class="nota">${esc(L.youtube.aviso)}</p>
    </div>
  </section>

  <section class="fotos claro" id="fotos" aria-label="${esc(L.fotos_secao.rotulo)}">
    <div class="fotos-grade">${fotosCartaz}
    </div>
  </section>

  <section class="letreiro" id="letreiro" aria-label="${esc(L.letreiro.frase)}">
    ${BARRA('neon')}
    <p class="letreiro-frase quica" aria-hidden="true">${letreiro}</p>
  </section>

  <section class="booking" id="booking" aria-labelledby="booking-t">
    <div class="booking-raios" aria-hidden="true"></div>
    ${BARRA('breu')}
    <div class="booking-grade">
      <div class="booking-texto">
        <p class="rotulo">${esc(L.booking.rotulo)}</p>
        <h2 class="booking-titulo" id="booking-t">${esc(L.booking.titulo)}</h2>
        <p class="booking-lead">${esc(L.booking.texto)}</p>
        <div class="acoes">
          ${contatos}
          <a class="botao botao--osso" href="#press">${esc(L.booking.press)}</a>
        </div>
      </div>
      <div class="guiche">
        <div class="guiche-janela"><span class="cartaz-raios" aria-hidden="true"></span>${img(R, recorte(D.fotos.recortes.booking), L.fotos[D.fotos.recortes.booking], 'guiche-foto', '(min-width: 900px) 46vw, 94vw')}${BARRA('ouro')}</div>
        <form class="pedido" data-canal="${esc(canalPrincipal || '')}" data-ola="${esc(L.booking.msg_ola)}" data-ok="${esc(L.booking.enviado)}" data-ok-sem-copia="${esc(L.booking.enviado_sem_copia)}" novalidate>
        <h3 class="sub-titulo">${esc(L.booking.form_titulo)}</h3>
        <p class="nota">${esc(L.booking.form_nota)}</p>
        <div class="campos">
          <label class="campo"><span>${esc(L.booking.campo_nome)}</span><input name="nome" autocomplete="name" maxlength="80"></label>
          <label class="campo"><span>${esc(L.booking.campo_evento)}</span><input name="evento" maxlength="120"></label>
          <label class="campo"><span>${esc(L.booking.campo_cidade)}</span><input name="cidade" autocomplete="address-level2" maxlength="80"></label>
          <label class="campo"><span>${esc(L.booking.campo_data)}</span><input name="data" type="date"></label>
          <label class="campo campo--largo"><span>${esc(L.booking.campo_msg)}</span><textarea name="msg" rows="3" maxlength="800"></textarea></label>
        </div>
        <button class="botao botao--neon" type="submit">${esc(L.booking.enviar)}${ICONE.seta}</button>
        <p class="pedido-status" role="status" aria-live="polite"></p>
        <pre class="pedido-texto" hidden></pre>
      </form>
      </div>
    </div>
  </section>

  <section class="press claro" id="press" aria-labelledby="press-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.press.rotulo)}</p>
      <h2 class="secao-titulo" id="press-t">${esc(L.press.titulo)}</h2>
    </header>
    ${existe(D.press.zip) ? `<a class="press-zip" href="${R}${D.press.zip}" download>
      <span class="press-zip-texto"><span class="press-zip-titulo">${esc(L.press.zip)}</span><span class="press-zip-inclui">${esc(L.press.zip_inclui)}</span></span>
      <span class="press-dados">${ICONE.baixar}ZIP · ${tamanho(D.press.zip)}</span>
    </a>` : ''}
    <div class="press-bios">
      ${[['curta', L.press.bio_curta], ['completa', L.press.bio_completa]].map(([tipo, tit]) => `<div class="press-bio press-bio--${tipo}">
        <h3 class="sub-titulo">${esc(tit)}</h3>
        ${[['pt', L.press.lingua_pt, 'pt-BR'], ['en', L.press.lingua_en, 'en']].map(([lg, nome, lang]) => {
          const texto = tipo === 'curta' ? [PT.press['curta_' + lg]] : PT.press['release_' + lg];
          return `<div class="press-texto" lang="${lang}">
          <div class="press-texto-cab"><span class="rotulo">${esc(nome)}</span><button class="copiar" type="button" data-copiar="#bio-${tipo}-${lg}" data-ok="${esc(L.ui.copiado)}">${esc(L.ui.copiar)}</button></div>
          ${tipo === 'completa' ? `<details><summary lang="${L.lang}">${esc(L.press.ler)}</summary>` : ''}<div class="press-texto-corpo" id="bio-${tipo}-${lg}">${texto.map((p) => `<p>${esc(p)}</p>`).join('')}</div>${tipo === 'completa' ? '</details>' : ''}
        </div>`;
        }).join('\n        ')}
      </div>`).join('\n      ')}
    </div>
    <div class="press-bloco">
      <h3 class="sub-titulo">${esc(L.press.logos_titulo)}</h3>
      <p class="nota">${esc(L.press.logos_nota)}</p>
      <ul class="press-logos">
          ${logosPress}
      </ul>
    </div>
  </section>
</main>

<footer class="rodape">
  ${BARRA('neon')}
  ${logoImg(R, 'rodape-logo quica', '(max-width: 700px) 80vw, 560px', ` alt="Catzz" loading="lazy" decoding="async"`)}
  ${redes ? `<ul class="rodape-redes">${redes}</ul>` : ''}
  <div class="rodape-fim">
    <p>${esc(L.rodape.direitos)}</p>
    <p class="rodape-ass">${esc(L.rodape.feito)} <a class="link-amplitude" href="https://amplitudelab.github.io/lab/" target="_blank" rel="noopener">Amplitude Lab</a></p>
  </div>
</footer>

<dialog class="player" id="player" aria-labelledby="player-t">
  <div class="player-cab">
    <p class="player-titulo" id="player-t">${esc(L.eventos.player_titulo)}</p>
    <button class="player-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  </div>
  <div class="player-palco"></div>
</dialog>

<audio id="audio" preload="none" data-src="${R}${fx.audio}" data-entrada="${fx.entrada}" data-drop="${fx.drops[0]}" data-drops="${fx.drops.join(',')}" data-bpm="${fx.bpm}" data-fase="${fx.fase}"></audio>
<script src="${R}js/app.js" defer></script>
</body>
</html>
`;
}

for (const L of IDIOMAS) {
  const dest = path.join(RAIZ, L.caminho, 'index.html');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, pagina(L));
  console.log('ok', path.relative(process.cwd(), dest));
}

const hoje = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${IDIOMAS.map((L) => `  <url>
    <loc>${D.site.base + L.caminho}</loc>
    <lastmod>${hoje}</lastmod>
${IDIOMAS.map((x) => `    <xhtml:link rel="alternate" hreflang="${x.lang}" href="${D.site.base + x.caminho}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${D.site.base}"/>
  </url>`).join('\n')}
</urlset>
`);
// O robots.txt só vale na raiz do domínio. Em amplitudelab.github.io/lab ele não é lido;
// fica pronto para quando o site for para o domínio do artista.
fs.writeFileSync(path.join(RAIZ, 'robots.txt'), D.site.indexar
  ? `User-agent: *\nAllow: /\n\nSitemap: ${D.site.base}sitemap.xml\n`
  : `# Site em endereço provisório: fora dos buscadores até ir para o domínio do artista.\nUser-agent: *\nDisallow: /\n`);
console.log('ok sitemap.xml, robots.txt');
