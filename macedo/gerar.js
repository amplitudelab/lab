#!/usr/bin/env node
// Gera as três versões do site do Macedo a partir de dados.json e locales/*.json:
//   macedo/index.html (português), macedo/en/index.html e macedo/es/index.html,
//   mais sitemap.xml e robots.txt.
// Rode de novo sempre que mudar dados, textos ou este arquivo:  node macedo/gerar.js
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = __dirname;
const D = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados.json'), 'utf8'));
// O script de idioma roda antes de tudo: vai embutido no <head> e a CSP libera só o hash dele.
// O HTML transforma CRLF em LF: o hash tem de ser calculado sobre o texto com LF.
const IDIOMA_JS = fs.readFileSync(path.join(RAIZ, 'js/idioma.js'), 'utf8').replace(/\r\n/g, '\n').trim();
const IDIOMA_HASH = crypto.createHash('sha256').update(IDIOMA_JS, 'utf8').digest('base64');
const IDIOMAS = ['pt-BR', 'en', 'es'].map((l) => JSON.parse(fs.readFileSync(path.join(RAIZ, 'locales', l + '.json'), 'utf8')));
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
const foto = (id) => `assets/img/fotos/${id}.webp`;
const fotoM = (id) => `assets/img/fotos/${id}-m.webp`;
function img(R, rel, alt, cls = '', tam = '100vw', extra = '') {
  const m = rel.replace(/\.webp$/, '-m.webp');
  const [w, h] = dimensoes(rel);
  const [wm] = existe(m) ? dimensoes(m) : [0];
  const srcset = wm && wm !== w ? ` srcset="${R}${m} ${wm}w, ${R}${rel} ${w}w" sizes="${tam}"` : '';
  return `<img class="${cls}" src="${R}${rel}"${srcset} width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"${extra}>`;
}
// Foto colada como lambe-lambe: a foto em cores numa folha fina de papel, com a borda rasgada
// (seis recortes diferentes em css/site.css, .rasgo-0 a .rasgo-5) e os vincos da cola por cima.
function lambe(R, id, alt, cls = '', tam = '50vw', rasgo = 0) {
  return `<div class="lambe rasgo-${rasgo % 6} ${cls}">
          <div class="lambe-papel">${img(R, foto(id), alt, 'lambe-foto', tam)}</div>
        </div>`;
}

const ICONE = {
  play: '<svg class="i i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pausa: '<svg class="i i-pausa" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
  seta: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
  fora: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h11v11M19 5 6 18" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
  baixar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
  fechar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
  tesoura: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="7" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 8.8 21 16M8.5 15.2 21 8" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  zap: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5A9.5 9.5 0 0 0 3.8 16.8L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5Zm5.4 13.3c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.8-.1 1.5Z"/></svg>',
};
const BARRAS = '<span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

// O smiley do logo, redesenhado em vetor para crescer sem perder o traço.
const SMILEY = (cls = '') => `<svg class="smiley ${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47.5" fill="#ffd21a" stroke="#161514" stroke-width="2"/><ellipse cx="33" cy="36" rx="7.2" ry="13.5" transform="rotate(10 33 36)" fill="#161514"/><ellipse cx="56" cy="29.5" rx="7.2" ry="13.5" transform="rotate(10 56 29.5)" fill="#161514"/><path d="M13.5 52.5C20 84 60 96 81 31" fill="none" stroke="#161514" stroke-width="2.6" stroke-linecap="round"/></svg>`;

// Fita de "atenção" que corre (o aviso da próxima parada).
const FITA = (txt, cls = '') => `<div class="fita ${cls}" aria-hidden="true"><div class="fita-trilho"><span>${esc((txt + '  ✦  ').repeat(8))}</span><span>${esc((txt + '  ✦  ').repeat(8))}</span></div></div>`;

// Código de barras de capa de revista, desenhado a partir do texto (decorativo).
function barras(txt) {
  let x = 0, out = '';
  const bits = [...txt].map((c) => c.charCodeAt(0).toString(2).padStart(8, '0')).join('');
  for (const b of bits) { const w = b === '1' ? 2 : 1; if (b === '1') out += `<rect x="${x}" y="0" width="${w}" height="40"/>`; x += w + 1; }
  return `<svg class="codigo" viewBox="0 0 ${x} 40" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`;
}

// Anel de texto da mandala: o texto dá a volta exata no círculo (textLength = circunferência).
function anel(r, txt, cls, inverso = false) {
  const c = (2 * Math.PI * r).toFixed(1);
  const id = 'anel-' + r;
  // Centro em (400, 400): a rotação em CSS gira em volta do meio do viewBox (0 0 800 800).
  const d = inverso
    ? `M ${400 - r} 400 A ${r} ${r} 0 1 0 ${400 + r} 400 A ${r} ${r} 0 1 0 ${400 - r} 400`
    : `M ${400 - r} 400 A ${r} ${r} 0 1 1 ${400 + r} 400 A ${r} ${r} 0 1 1 ${400 - r} 400`;
  return `<g class="anel ${cls}"><path id="${id}" d="${d}" fill="none"/><text><textPath href="#${id}" textLength="${c}" lengthAdjust="spacingAndGlyphs">${esc(txt)}</textPath></text></g>`;
}
function petalas(n, r0, r1, larg) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360;
    s += `<path transform="translate(400 400) rotate(${a.toFixed(2)})" d="M0 ${-r0} C ${larg} ${-(r0 + r1) / 2}, ${larg * 0.6} ${-r1}, 0 ${-r1} C ${-larg * 0.6} ${-r1}, ${-larg} ${-(r0 + r1) / 2}, 0 ${-r0} Z"/>`;
  }
  return s;
}

function pagina(L) {
  const R = L.caminho ? '../' : '';
  const url = D.site.base + L.caminho;
  const outros = IDIOMAS.filter((x) => x !== L);
  const fx = D.faixa;
  const nf = (n) => new Intl.NumberFormat(L.lang, { notation: 'compact', maximumFractionDigits: 0 }).format(n);
  const nInteiro = (n) => new Intl.NumberFormat(L.lang).format(n);
  const dataLonga = (d) => new Date(d + 'T12:00:00').toLocaleDateString(L.lang, { day: 'numeric', month: 'long', year: 'numeric' });

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: 'Macedo',
    url,
    image: D.site.base + 'assets/img/compartilhar.jpg',
    logo: D.site.base + 'assets/img/icone-512.png',
    description: L.meta.descricao,
    genre: D.artista.generos,
    foundingLocation: { '@type': 'Place', name: D.artista.cidade },
    member: { '@type': 'Person', name: D.artista.pessoa },
    track: D.soundcloud.faixas.filter((f) => f.tipo !== 'set').slice(0, 10).map((f) => ({ '@type': 'MusicRecording', name: f.titulo, url: f.url })),
    sameAs: D.redes.map((r) => r.url),
  };

  /* ---------- Os nomes: um recorte por faixa ---------- */
  const grupo = (t) => (t === 'remix' ? 'parceria' : t);
  const nomes = D.soundcloud.faixas.map((f, i) => {
    const sub = [f.extra, f.com && `${L.nomes.com} ${f.com}`, f.de && `${L.nomes.de} ${f.de}`].filter(Boolean).join(' · ');
    return `
          <li class="nome" data-grupo="${grupo(f.tipo)}" data-k="${i}" data-estilo="${(i * 7) % 6}">
            <button class="nome-botao" type="button" data-soundcloud="${esc(f.url)}" data-titulo="${esc(f.titulo)}">
              <span class="nome-titulo notranslate" translate="no">${esc(f.titulo)}</span>
              ${sub ? `<span class="nome-sub notranslate" translate="no">${esc(sub)}</span>` : ''}
              <span class="nome-meta"><span>${f.data.slice(0, 4)}</span><span>${esc(L.nomes.tipo[f.tipo])}</span><span>${esc(nf(f.plays))} ${esc(L.ui.plays)}</span>${f.hit ? `<span class="nome-hit">${esc(L.nomes.hit)}</span>` : ''}</span>
              <span class="nome-play" aria-hidden="true">${ICONE.play}</span>
            </button>
          </li>`;
  }).join('');
  const filtros = [['todos', L.nomes.filtro_todos], ['faixa', L.nomes.filtro_faixa], ['parceria', L.nomes.filtro_parceria], ['set', L.nomes.filtro_set]]
    .map(([k, t], i) => `<button class="filtro" type="button" data-filtro="${k}" aria-pressed="${i === 0}">${esc(t)} <span class="filtro-n">${k === 'todos' ? D.soundcloud.faixas.length : D.soundcloud.faixas.filter((f) => grupo(f.tipo) === k).length}</span></button>`).join('');

  /* ---------- Mandala do Beijo de Shiva ---------- */
  const titulosAnel = D.soundcloud.faixas.filter((f) => f.tipo !== 'set').map((f) => f.titulo.toUpperCase()).join('  ✦  ') + '  ✦  ';
  const mandala = `<svg class="mandala" viewBox="0 0 800 800" role="img" aria-label="${esc(L.shiva.mandala_aria)}">
          <circle class="mandala-disco" cx="400" cy="400" r="392"/>
          ${anel(360, (D.lancamento.mantra.toUpperCase() + '  ·  ').repeat(4), 'anel--mantra')}
          ${anel(318, titulosAnel, 'anel--titulos', true)}
          <g class="mandala-petalas mandala-petalas--fora">${petalas(24, 150, 285, 40)}</g>
          <g class="mandala-petalas mandala-petalas--dentro">${petalas(12, 96, 220, 52)}</g>
          ${anel(130, (L.meta.titulo.split('·')[1].trim().toUpperCase() + '  ·  ').repeat(2), 'anel--lema')}
          <g class="mandala-centro"><g transform="translate(308 308) scale(1.84)">${SMILEY().replace('<svg class="smiley " viewBox="0 0 100 100" aria-hidden="true">', '').replace('</svg>', '')}</g></g>
        </svg>`;

  /* ---------- Ao vivo: um cartaz colado por noite ---------- */
  const tintas = ['amarelo', 'rosa', 'azul', 'papel', 'rosa'];
  const cartazes = D.pista.noites.map((n, i) => {
    const acao = n.youtube
      ? `<button class="cartaz-acao" type="button" data-youtube="${esc(n.youtube)}" data-titulo="${esc(L.video.titulo)}">${ICONE.play}<span>${esc(L.pista.assistir)}</span></button>`
      : n.soundcloud ? `<button class="cartaz-acao" type="button" data-soundcloud="${esc(n.soundcloud)}" data-titulo="${esc(n.festa)}">${ICONE.play}<span>${esc(L.pista.ouvir_set)}</span></button>` : '';
    return `
        <article class="cartaz cartaz--${tintas[i % tintas.length]}" data-k="${i}">
          <div class="cartaz-folha rasgo-${(i + 2) % 6}">
            <div class="cartaz-foto">${img(R, foto(n.foto), '', 'cartaz-img', '(min-width: 900px) 24vw, 46vw')}</div>
            <div class="cartaz-texto">
              <h3 class="cartaz-festa notranslate" translate="no">${esc(n.festa)}</h3>
              <p class="cartaz-onde">${[n.ano, n.lugar].filter(Boolean).map(esc).join(' · ')}${n.festa === 'After do Pedrinho' ? `<span class="cartaz-extra">${esc(L.pista.pedrinho)}</span>` : ''}</p>
              ${acao}
            </div>
          </div>
        </article>`;
  }).join('');
  const prox = D.pista.proximo;

  /* ---------- Retratos colados na parede ---------- */
  const varal = D.fotos.varal.map((id, i) => `
          <li class="retrato" data-k="${i}">
            <button class="retrato-botao" type="button" data-ampliar="${R}${foto(id)}" data-alt="${esc(L.retratos.alt[id])}" aria-label="${esc(L.ui.ampliar)} · ${esc(L.retratos.alt[id])}">
              ${lambe(R, id, L.retratos.alt[id], 'retrato-lambe', '(min-width: 900px) 26vw, 72vw', i)}
            </button>
            <span class="retrato-n" aria-hidden="true">${dois(i + 1)}/${dois(D.fotos.varal.length)}</span>
          </li>`).join('');

  /* ---------- Contato ---------- */
  const zap = D.contato.whatsapp.replace(/\D/g, '');
  const agencias = D.agencias.filter((a) => existe(a.logo)).map((a) => {
    const [w, h] = dimensoes(a.logo);
    return `<li class="agencia agencia--${a.id}"><img src="${R}${a.logo}" width="${w}" height="${h}" alt="${esc(a.nome)}" loading="lazy" decoding="async"></li>`;
  }).join('');

  const logosPress = D.press.logos.filter((l) => existe(l.arquivo)).map((l) => `<li class="press-logo press-logo--${l.fundo}">
            <a href="${R}${l.arquivo}" download>
              <img src="${R}${l.arquivo}" alt="" loading="lazy" decoding="async" width="${dimensoes(l.arquivo)[0]}" height="${dimensoes(l.arquivo)[1]}">
              <span class="press-logo-nome">${esc(L.press.logo_nomes[l.id])}</span>
              <span class="press-dados">${ICONE.baixar}<span>PNG · ${tamanho(l.arquivo)}</span></span>
            </a>
          </li>`).join('\n          ');

  const redes = D.redes.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.nome)}${ICONE.fora}</a></li>`).join('');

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

  const [LW, LH] = dimensoes('assets/img/logo-preto.webp');
  const capaCover = `<picture><source media="(max-width: 899px)" srcset="${R}${D.midia.prensa_capa_m}"><img class="capa-poster" src="${R}${D.midia.prensa_capa}" width="1920" height="1080" alt="" fetchpriority="high" decoding="async"></picture>`;

  const idiomas = IDIOMAS.map((x) => x === L
    ? `<span class="idioma idioma--atual" aria-current="true" lang="${x.lang}">${x.curto}</span>`
    : `<a class="idioma" href="${R}${x.caminho}" hreflang="${x.lang}" lang="${x.lang}" data-idioma-para="${x.curto.toLowerCase()}" aria-label="${x.curto} · ${x.nome}">${x.curto}</a>`).join('');

  return `<!doctype html>
<html lang="${L.lang}" data-idioma="${L.curto.toLowerCase()}">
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
<meta name="theme-color" content="#efe8da">
<meta name="color-scheme" content="light">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Macedo">
<meta property="og:title" content="${esc(L.meta.titulo)}">
<meta property="og:description" content="${esc(L.meta.descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${L.og_locale}">
${outros.map((x) => `<meta property="og:locale:alternate" content="${x.og_locale}">`).join('\n')}
<meta property="og:image" content="${D.site.base}assets/img/compartilhar.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(L.meta.og_alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${R}assets/img/favicon.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="${R}assets/img/icone-180.png">
<link rel="preload" href="${R}fonts/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${R}fonts/martian-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}css/site.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="pular sr-foco" href="#conteudo">${esc(L.ui.pular_conteudo)}</a>

<div class="entrada" id="entrada" hidden role="dialog" aria-modal="true" aria-labelledby="entrada-t">
  <div class="entrada-folha">
    <span class="registro registro--a" aria-hidden="true"></span><span class="registro registro--b" aria-hidden="true"></span>
    <span class="registro registro--c" aria-hidden="true"></span><span class="registro registro--d" aria-hidden="true"></span>
    <p class="rotulo entrada-rotulo">${esc(L.entrada.rotulo)}</p>
    <h2 class="entrada-titulo" id="entrada-t">${esc(L.entrada.titulo)}</h2>
    <button class="entrada-botao" type="button" data-entrar="som" aria-label="${esc(L.entrada.botao)} · ${esc(fx.titulo)}">
      <span class="entrada-giro" aria-hidden="true"><svg viewBox="-100 -100 200 200"><path id="giro" d="M -84 0 A 84 84 0 1 1 84 0 A 84 84 0 1 1 -84 0" fill="none"/><text><textPath href="#giro" textLength="527" lengthAdjust="spacingAndGlyphs">${esc((L.entrada.botao + ' · ' + fx.titulo + ' · ').toUpperCase().repeat(2))}</textPath></text></svg></span>
      ${SMILEY('entrada-smiley')}
    </button>
    <p class="entrada-texto">${esc(L.entrada.texto)}</p>
    <p class="entrada-fone">${esc(L.entrada.fone)}</p>
    <button class="entrada-sem-som" type="button" data-entrar="mudo">${esc(L.entrada.sem_som)}</button>
  </div>
</div>

<div class="abertura" id="abertura" hidden data-src="${R}${D.midia.abertura}" data-src-v="${R}${D.midia.abertura_v}">
  <video class="abertura-video" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
</div>

<header class="topo" id="topo">
  <a class="topo-marca" href="#capa" aria-label="Macedo · ${esc(L.ui.topo)}"><img src="${R}assets/img/logo-preto-m.webp" width="${dimensoes('assets/img/logo-preto-m.webp')[0]}" height="${dimensoes('assets/img/logo-preto-m.webp')[1]}" alt=""></a>
  <nav class="topo-nav" id="menu" aria-label="${esc(L.ui.nav_aria)}">
    <ul>
      <li><a href="#mineiro">${esc(L.nav.mineiro)}</a></li>
      <li><a href="#nomes">${esc(L.nav.nomes)}</a></li>
      <li><a href="#shiva">${esc(L.nav.shiva)}</a></li>
      <li><a href="#pista">${esc(L.nav.pista)}</a></li>
      <li><a href="#retratos">${esc(L.nav.retratos)}</a></li>
      <li><a href="#press">${esc(L.nav.press)}</a></li>
      <li><a class="topo-booking" href="#booking">${esc(L.nav.booking)}</a></li>
    </ul>
  </nav>
  <div class="topo-acoes">
    <button class="som" data-pulso type="button" aria-pressed="false" aria-label="${esc(L.ui.som_ligar)}" data-ligar="${esc(L.ui.som_ligar)}" data-desligar="${esc(L.ui.som_desligar)}">${BARRAS}<span class="som-texto">${esc(L.ui.som_ligar)}</span></button>
    <div class="idiomas" role="group" aria-label="${esc(L.ui.idioma_aria)}">${idiomas}</div>
    <button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu" data-abrir="${esc(L.ui.menu)}" data-fechar="${esc(L.ui.fechar_menu)}"><span class="menu-botao-linhas" aria-hidden="true"></span><span class="sr">${esc(L.ui.menu)}</span></button>
  </div>
</header>

<div class="hud" data-pulso role="group" aria-label="${esc(L.ui.hud_aria)}">
  ${SMILEY('hud-smiley')}
  <span class="hud-bpm" aria-hidden="true"><b>${fx.bpm}</b> BPM</span>
  <span class="hud-faixa notranslate" translate="no">${esc(fx.titulo)}</span>
  <span class="hud-tempo" aria-hidden="true">0:00</span>
  <button class="hud-movimento" type="button" aria-pressed="false" data-pausar="${esc(L.ui.hud_pausar)}" data-seguir="${esc(L.ui.hud_seguir)}"><span class="sr">${esc(L.ui.hud_pausar)}</span>${ICONE.pausa}${ICONE.play}</button>
</div>

<main id="conteudo">

  <section class="capa" data-pulso id="capa" aria-labelledby="capa-t">
    <div class="capa-arte" aria-hidden="true">
      ${capaCover}
      <video class="capa-video" muted loop playsinline preload="none" tabindex="-1" data-src="${R}${D.midia.prensa}" data-src-m="${R}${D.midia.prensa_m}"></video>
    </div>
    <div class="capa-cabeca">
      <h1 class="capa-titulo" id="capa-t"><span class="sr">Macedo</span><img class="capa-logo" src="${R}assets/img/logo-preto.webp" srcset="${R}assets/img/logo-preto-m.webp 560w, ${R}assets/img/logo-preto.webp ${LW}w" sizes="(max-width: 899px) 92vw, 70vw" width="${LW}" height="${LH}" alt="" fetchpriority="high"></h1>
      <p class="capa-faixa"><span>${esc(L.capa.almanaque)}</span><span>${esc(L.capa.edicao)}</span><span>${esc(L.capa.data)}</span><span class="capa-preco">${esc(L.capa.preco)}</span></p>
    </div>
    <ul class="capa-chamadas">
      ${L.capa.chamadas.map(([h, t], i) => `<li><a href="${h}" data-k="${i}"><span class="chamada-n">${dois(i + 2)}</span><span class="chamada-t">${esc(t)}</span></a></li>`).join('\n      ')}
    </ul>
    <a class="capa-selo" href="#nomes" aria-label="Balango Dango · ${fx.bpm} BPM · ${esc(L.capa.ouvir)}">
      <svg viewBox="-100 -100 200 200" aria-hidden="true"><path id="selo" d="M -82 0 A 82 82 0 1 1 82 0 A 82 82 0 1 1 -82 0" fill="none"/><text><textPath href="#selo" textLength="515" lengthAdjust="spacingAndGlyphs">${esc(('BALANGO DANGO · ' + fx.bpm + ' BPM · ').repeat(2))}</textPath></text></svg>
      ${SMILEY('capa-selo-smiley')}
    </a>
    <div class="capa-pe">
      <p class="capa-linha1"><span>${esc(L.capa.linha1)}</span></p>
      <p class="capa-linha2">${esc(L.capa.linha2)}</p>
      <div class="acoes">
        <a class="botao botao--preto" href="#nomes">${esc(L.capa.ouvir)}${ICONE.seta}</a>
        <a class="botao botao--linha" href="#booking">${esc(L.capa.booking)}</a>
      </div>
      <p class="capa-agora"><span class="so-com-som">${esc(L.capa.agora)}</span><span class="so-sem-som">${esc(L.capa.agora_mudo)}</span></p>
      ${barras('MACEDO BALANGO DANGO')}
    </div>
    <p class="capa-rolar" aria-hidden="true">${esc(L.capa.rolar)}</p>
  </section>

  <section class="mineiro" id="mineiro" aria-labelledby="mineiro-t">
    <div class="mineiro-grade">
      <div class="mineiro-texto">
        <p class="rotulo">${esc(L.mineiro.rotulo)}</p>
        <h2 class="mineiro-titulo" id="mineiro-t">${esc(L.mineiro.titulo)}</h2>
        <div class="mineiro-bio">${L.mineiro.bio.map((p, i) => `<p${i === 0 ? ' class="capitular"' : ''}>${esc(p)}</p>`).join('')}</div>
        <p class="carimbo" data-r="-4">${esc(L.mineiro.lema)}</p>
      </div>
      <div class="mineiro-arte">
        <figure class="colado">
          ${lambe(R, D.fotos.mineiro, L.retratos.alt[D.fotos.mineiro], 'mineiro-lambe', '(min-width: 900px) 34vw, 86vw', 1)}
        </figure>
        <div class="recortes" role="list" aria-label="${esc(L.mineiro.recortes_titulo)}">
          ${L.mineiro.recortes.map(([q, a], i) => `<blockquote class="recorte" role="listitem" data-k="${i}"><p>${esc(q)}</p><footer>${esc(a)}</footer></blockquote>`).join('\n          ')}
        </div>
      </div>
    </div>
    <div class="numeros">
      <h3 class="rotulo">${esc(L.mineiro.numeros_titulo)}</h3>
      <ul>
        <li class="numero" data-k="0"><b data-conta="${D.numeros.balango}">${esc(nInteiro(D.numeros.balango))}</b><span>${esc(L.mineiro.numero_balango)}</span></li>
        <li class="numero" data-k="1"><b>${esc(nf(D.numeros.instagram))}</b><span>${esc(L.mineiro.numero_instagram)}</span></li>
        <li class="numero" data-k="2"><b data-conta="${D.numeros.soundcloud}">${esc(nInteiro(D.numeros.soundcloud))}</b><span>${esc(L.mineiro.numero_soundcloud)}</span></li>
      </ul>
      <p class="nota">${esc(L.mineiro.numeros_nota)}</p>
    </div>
  </section>

  <section class="nomes" id="nomes" aria-labelledby="nomes-t">
    <header class="nomes-cab">
      <p class="rotulo">${esc(L.nomes.rotulo)}</p>
      <blockquote class="nomes-citacao">
        <h2 class="nomes-frase" id="nomes-t">${L.nomes.citacao.split(' ').map((w, i) => `<span class="palavra" data-i="${i}">${esc(w)}</span>`).join(' ')}</h2>
        <footer>${esc(L.nomes.autor)}</footer>
      </blockquote>
      <p class="nomes-texto">${esc(L.nomes.texto)}</p>
    </header>
    <div class="filtros" role="group" aria-label="${esc(L.nomes.filtros_aria)}">${filtros}</div>
    <ol class="nomes-mural" data-pulso>${nomes}
    </ol>
    <p class="nomes-pe"><span>${esc(L.nomes.gratis)}</span><a class="botao botao--papel" href="${esc(D.soundcloud.perfil)}" target="_blank" rel="noopener">${esc(L.nomes.perfil)}${ICONE.fora}</a></p>
  </section>

  <section class="shiva" id="shiva" aria-labelledby="shiva-t">
    <div class="shiva-grade">
      <div class="shiva-mandala" data-pulso>${mandala}</div>
      <div class="shiva-texto">
        <p class="rotulo">${esc(L.shiva.rotulo)}</p>
        <h2 class="shiva-titulo notranslate" id="shiva-t" translate="no"><span>Beijo</span> <span>de</span> <span>Shiva</span></h2>
        <p class="shiva-data">${esc(L.shiva.data)}</p>
        <p class="shiva-mantra notranslate" translate="no">${esc(D.lancamento.mantra)}</p>
        <p class="shiva-lead">${esc(L.shiva.texto)}</p>
        <div class="acoes">
          <button class="botao botao--preto" type="button" data-soundcloud="${esc(D.lancamento.soundcloud)}" data-titulo="${esc(D.lancamento.titulo)}">${ICONE.play}<span>${esc(L.shiva.ouvir)}</span></button>
          <a class="botao botao--linha" href="${esc(D.lancamento.todas)}" target="_blank" rel="noopener">${esc(L.shiva.todas)}${ICONE.fora}</a>
          <a class="botao botao--linha" href="${esc(D.redes.find((r) => r.nome === 'Spotify').url)}" target="_blank" rel="noopener">${esc(L.shiva.spotify)}${ICONE.fora}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="pista" id="pista" aria-labelledby="pista-t">
    ${FITA(`${L.pista.proximo_rotulo}: ${prox.festa} · ${prox.palco} · B2B ${prox.b2b}`.toUpperCase())}
    <header class="secao-cab">
      <p class="rotulo">${esc(L.pista.rotulo)}</p>
      <h2 class="secao-titulo" id="pista-t">${esc(L.pista.titulo)}</h2>
      <p class="secao-intro">${esc(L.pista.texto)}</p>
    </header>
    <div class="pista-proximo">
      <p class="rotulo">${esc(L.pista.proximo_rotulo)}</p>
      <p class="pista-up notranslate" translate="no">${esc(prox.festa)}</p>
      <p class="pista-b2b">${esc(L.pista.proximo_texto)} <b class="notranslate" translate="no">${esc(prox.b2b)}</b></p>
    </div>
    <div class="muro">${cartazes}
    </div>
    <div class="pista-video">
      <button class="video-capa" type="button" data-youtube="${esc(D.pista.video.youtube)}" data-titulo="${esc(L.video.titulo)}">
        ${lambe(R, D.pista.video.foto, '', 'video-lambe', '(min-width: 900px) 60vw, 92vw', 4)}
        <span class="video-rotulo"><span class="rotulo">${esc(L.pista.video_rotulo)}</span><span class="video-titulo notranslate" translate="no">${esc(D.pista.video.titulo)}</span><span class="video-play">${ICONE.play}${esc(L.pista.video_botao)}</span></span>
      </button>
      <p class="nota">${esc(L.pista.video_aviso)}</p>
    </div>
  </section>

  <section class="retratos" id="retratos" aria-labelledby="retratos-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.retratos.rotulo)}</p>
      <h2 class="secao-titulo" id="retratos-t">${esc(L.retratos.titulo)}</h2>
      <p class="secao-intro">${esc(L.retratos.texto)}</p>
    </header>
    <div class="varal-tunel" data-cena="varal">
      <div class="varal-palco">
        <p class="varal-dica" aria-hidden="true">${esc(L.retratos.dica)}</p>
        <ul class="varal">${varal}
        </ul>
      </div>
    </div>
  </section>

  <section class="booking" id="booking" aria-labelledby="booking-t">
    <div class="booking-grade">
      <div class="booking-texto">
        <p class="rotulo">${esc(L.booking.rotulo)}</p>
        <h2 class="booking-titulo" id="booking-t">${esc(L.booking.titulo)}</h2>
        <p class="booking-lead">${esc(L.booking.texto)}</p>
        <div class="acoes">
          <a class="botao botao--preto" href="https://wa.me/${zap}" target="_blank" rel="noopener">${ICONE.zap}<span>${esc(L.booking.whatsapp)}</span></a>
          <a class="botao botao--linha" href="${esc(D.contato.agencia_instagram)}" target="_blank" rel="noopener">${esc(L.booking.instagram)}${ICONE.fora}</a>
        </div>
        <p class="booking-fone notranslate" translate="no">${esc(D.contato.agencia)} · ${esc(D.contato.whatsapp)}</p>
        <h3 class="rotulo booking-agencias-t">${esc(L.booking.agencias)}</h3>
        <ul class="agencias">${agencias}</ul>
      </div>
      <form class="cupom" data-canal="https://wa.me/${zap}" data-ola="${esc(L.booking.msg_ola)}" data-ok="${esc(L.booking.enviado)}" data-ok-sem-copia="${esc(L.booking.enviado_sem_copia)}" novalidate>
        <p class="cupom-tesoura" aria-hidden="true">${ICONE.tesoura}<span>${esc(L.booking.recorte)}</span></p>
        <h3 class="cupom-titulo">${esc(L.booking.cupom)}</h3>
        <div class="campos">
          <label class="campo"><span>${esc(L.booking.campo_nome)}</span><input name="nome" autocomplete="name" maxlength="80"></label>
          <label class="campo"><span>${esc(L.booking.campo_evento)}</span><input name="evento" maxlength="120"></label>
          <label class="campo"><span>${esc(L.booking.campo_cidade)}</span><input name="cidade" autocomplete="address-level2" maxlength="80"></label>
          <label class="campo"><span>${esc(L.booking.campo_data)}</span><input name="data" type="date"></label>
          <label class="campo campo--largo"><span>${esc(L.booking.campo_msg)}</span><textarea name="msg" rows="3" maxlength="800"></textarea></label>
        </div>
        <button class="botao botao--preto" type="submit">${ICONE.zap}<span>${esc(L.booking.enviar)}</span></button>
        <p class="cupom-status" role="status" aria-live="polite"></p>
        <pre class="cupom-texto" hidden></pre>
      </form>
    </div>
  </section>

  <section class="press" id="press" aria-labelledby="press-t">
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
        ${['pt', 'en', 'es'].map((lg) => {
          const texto = tipo === 'curta' ? [PT.press.curta[lg]] : PT.press.release[lg];
          return `<div class="press-texto" lang="${lg === 'pt' ? 'pt-BR' : lg}">
          <div class="press-texto-cab"><span class="rotulo">${esc(L.press.lingua[lg])}</span><button class="copiar" type="button" data-copiar="#bio-${tipo}-${lg}" data-ok="${esc(L.ui.copiado)}">${esc(L.ui.copiar)}</button></div>
          <div class="press-texto-corpo" id="bio-${tipo}-${lg}"${tipo === 'completa' ? ` tabindex="0" role="region" aria-label="${esc(tit)} · ${esc(L.press.lingua[lg])}"` : ''}>${texto.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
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

<footer class="rodape" data-pulso>
  ${SMILEY('rodape-smiley')}
  <p class="rodape-lema">${esc(L.rodape.lema)}</p>
  <img class="rodape-logo" src="${R}assets/img/logo.webp" srcset="${R}assets/img/logo-m.webp 560w, ${R}assets/img/logo.webp ${dimensoes('assets/img/logo.webp')[0]}w" sizes="(max-width: 700px) 86vw, 700px" width="${dimensoes('assets/img/logo.webp')[0]}" height="${dimensoes('assets/img/logo.webp')[1]}" alt="Macedo" loading="lazy" decoding="async">
  <ul class="rodape-redes">${redes}</ul>
  <div class="rodape-fim">
    <p>${esc(L.rodape.direitos)}</p>
    <p class="rodape-ass">${esc(L.rodape.feito)} <a class="link-amplitude" href="https://amplitudelab.github.io/lab/" target="_blank" rel="noopener">Amplitude Lab</a></p>
  </div>
</footer>

<aside class="gaveta" id="gaveta" hidden aria-labelledby="gaveta-t">
  <div class="gaveta-cab">
    <p class="gaveta-rotulo" id="gaveta-t">${esc(L.gaveta.titulo)}</p>
    <p class="gaveta-titulo notranslate" translate="no"></p>
    <a class="gaveta-abrir" href="${esc(D.soundcloud.perfil)}" target="_blank" rel="noopener" aria-label="${esc(L.gaveta.abrir)} (${esc(L.ui.nova_aba)})">${ICONE.fora}</a>
    <button class="gaveta-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  </div>
  <div class="gaveta-player"></div>
</aside>

<dialog class="janela" id="janela" aria-labelledby="janela-t">
  <div class="janela-cab">
    <p class="janela-titulo" id="janela-t"></p>
    <button class="janela-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  </div>
  <div class="janela-palco"></div>
</dialog>

<audio id="audio" preload="none" data-src="${R}${fx.audio}" data-entrada="${fx.entrada}" data-drop="${fx.drops[0]}" data-drops="${fx.drops.join(',')}" data-bpm="${fx.bpm}" data-fase="${fx.fase}" data-duracao="${fx.duracao}"></audio>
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
