#!/usr/bin/env node
// Gera as duas versões do site da Angel D-Nix a partir de dados.json, onda.json e locales/*.json:
//   angel-dnix/index.html (português) e angel-dnix/en/index.html (inglês), mais sitemap.xml e robots.txt.
// Rode de novo sempre que mudar dados, textos ou este arquivo:  node angel-dnix/gerar.js
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = __dirname;
const D = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados.json'), 'utf8'));
const ONDA = JSON.parse(fs.readFileSync(path.join(RAIZ, 'onda.json'), 'utf8'));
// O script de idioma roda antes de tudo: vai embutido no <head> e a CSP libera só o hash dele.
const IDIOMA_JS = fs.readFileSync(path.join(RAIZ, 'js/idioma.js'), 'utf8').trim();
const IDIOMA_HASH = crypto.createHash('sha256').update(IDIOMA_JS, 'utf8').digest('base64');
const IDIOMAS = ['pt-BR', 'en'].map((l) => JSON.parse(fs.readFileSync(path.join(RAIZ, 'locales', l + '.json'), 'utf8')));
const PT = IDIOMAS[0];
// Vídeos e áudios moram em outro repositório (amplitudelab/media-angel-dnix), no mesmo domínio.
const MIDIA = D.site.midia;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const existe = (rel) => fs.existsSync(path.join(RAIZ, rel));
const tamanho = (rel, lang) => {
  if (!existe(rel)) return '';
  const b = fs.statSync(path.join(RAIZ, rel)).size;
  const mb = (b / 1048576).toFixed(1);
  return b > 1048576 ? (lang === 'en' ? mb : mb.replace('.', ',')) + ' MB' : Math.round(b / 1024) + ' KB';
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
// Foto com srcset: versão de 1200 px (-m) e de 2400 px.
function img(R, rel, alt, cls = '', tam = '100vw', extra = '') {
  const m = rel.replace(/\.webp$/, '-m.webp');
  const [w, h] = dimensoes(rel);
  const [wm] = existe(m) ? dimensoes(m) : [0];
  const srcset = wm && wm !== w ? ` srcset="${R}${m} ${wm}w, ${R}${rel} ${w}w" sizes="${tam}"` : '';
  return `<img class="${cls}" src="${R}${wm ? m : rel}"${srcset} width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"${extra}>`;
}
const foto = (id) => `assets/img/fotos/${id}.webp`;
const marca = (id) => `assets/img/marca/${id}.webp`;
const [LW, LH] = dimensoes(marca('logo-preto'));
const [SW, SH] = dimensoes(marca('simbolo-3d'));
const logo = (R, cor, cls, tam, extra = '') => `<img class="${cls}" src="${R}${marca(cor)}" srcset="${R}${marca(cor + '-m')} 640w, ${R}${marca(cor)} ${LW}w" sizes="${tam}" width="${LW}" height="${LH}"${extra}>`;
const simbolo = (R, cor, cls, tam, extra = '') => `<img class="${cls}" src="${R}${marca(cor + '-m')}" srcset="${R}${marca(cor + '-m')} 640w, ${R}${marca(cor)} ${SW}w" sizes="${tam}" width="${SW}" height="${SH}"${extra}>`;

const ICONE = {
  cadeado: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  som: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  play: '<svg class="i i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pausa: '<svg class="i i-pausa" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
  seta: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  baixar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  fechar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  antes: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  depois: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  // o triângulo do símbolo, simplificado (os três traços e o triângulo de dentro)
  tri: '<svg class="i i-tri" viewBox="0 0 64 56" aria-hidden="true"><path d="M32 0l-4.2 7.4 23.4 40.4 4.3-7.3zM23.7 15h8.3L13.3 47.8 9 55.5H0zM13.3 47.8h46.5L64 55.5H17.6zM32 30l6.2 10.6H25.8z"/></svg>',
};

function pagina(L) {
  const R = L.caminho ? '../' : '';
  const url = D.site.base + L.caminho;
  const outro = IDIOMAS.find((x) => x !== L);
  const fx = D.faixa;
  const contato = D.contato;
  const nomeFaixa = (f) => f.titulo + (f.versao ? ` (${f.versao})` : '');

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: D.artista.nome,
    url,
    image: D.site.base + 'assets/img/compartilhar.jpg',
    logo: D.site.base + 'assets/img/icone-512.png',
    description: L.meta.descricao,
    genre: D.artista.generos,
    member: { '@type': 'Person', name: D.artista.pessoa },
    track: D.faixas.map((f) => ({ '@type': 'MusicRecording', name: nomeFaixa(f), byArtist: f.artistas || D.artista.nome })),
  };
  if (D.redes.length) ld.sameAs = D.redes.map((r) => r.url);

  // Ondas: barras de energia dos graves (um valor por compasso em Sayná, por batida nas prévias).
  const onda = (id) => {
    const v = ONDA[id] || [];
    const w = v.length * 4;
    const r = (n) => String(Math.round(n * 10) / 10);
    const d = v.map((x, i) => { const h = Math.max(2, Math.round(x * 400) / 10); return `M${i * 4} ${r((40 - h) / 2)}h2.6v${r(h)}h-2.6z`; }).join('');
    return `<svg class="onda" viewBox="0 0 ${w} 40" preserveAspectRatio="none" aria-hidden="true"><path class="onda-fundo" d="${d}"/><path class="onda-luz" d="${d}"/></svg>`;
  };

  const faixas = D.faixas.map((f, i) => {
    const principal = !!f.principal;
    const dur = principal ? fx.duracao : D.previa.duracao;
    const dropPct = principal ? (fx.drops[0] / fx.duracao) * 100 : (D.previa.drop / D.previa.duracao) * 100;
    return `
        <li class="faixa${principal ? ' faixa--principal' : ''}" data-faixa="${esc(f.id)}"${principal ? '' : ` data-audio="${MIDIA}${esc(f.audio)}"`} data-dur="${dur}" data-bpm="${f.bpm}" data-pulso>
          <button class="faixa-tocar" type="button" aria-pressed="false" data-ouvir="${esc(L.ui.ouvir)} · ${esc(nomeFaixa(f))}" data-pausar="${esc(L.ui.pausar)} · ${esc(nomeFaixa(f))}" aria-label="${esc(L.ui.ouvir)} · ${esc(nomeFaixa(f))}">${ICONE.play}${ICONE.pausa}</button>
          <span class="faixa-n" aria-hidden="true">${dois(i + 1)}</span>
          <span class="faixa-info">
            <span class="faixa-titulo notranslate" translate="no">${esc(f.titulo)}${f.versao ? ` <em>${esc(f.versao)}</em>` : ''}</span>
            <span class="faixa-meta">${[f.artistas, f.bpm + ' BPM', principal ? L.faixas.inteira + ' · ' + mmss(dur) : L.faixas.previa].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('')}${principal ? `<span class="faixa-selo">${esc(L.faixas.principal)}</span>` : ''}</span>
          </span>
          <span class="faixa-onda" data-drop="${dropPct.toFixed(2)}">${onda(f.id)}<span class="faixa-drop" aria-hidden="true">${esc(L.faixas.drop)}</span></span>
          <span class="faixa-tempo" aria-hidden="true">0:00</span>
        </li>`;
  }).join('');

  // Pista: os vídeos dela tocando, lado a lado. Os largos em cima; os verticais embaixo, alguns com aftermovie.
  const pista = D.pista.filter((v) => v.video).map((v) => {
    const dur = v.duracao ? (v.duracao < 60 ? v.duracao + ' ' + L.ui.s : mmss(v.duracao)) : '';
    return `
        <li class="cena cena--${v.formato}" data-k="${esc(v.id)}">
          <div class="cena-janela">
            <video class="cena-video" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" poster="${R}${v.capa}" data-src="${MIDIA}${v.video}"${v.video_m ? ` data-src-m="${MIDIA}${v.video_m}"` : ''}></video>
          </div>
          <div class="cena-rodape">
            <h3 class="cena-titulo notranslate" translate="no">${esc(v.evento)}</h3>
            ${v.filme ? `<button class="cena-filme" type="button" data-filme="${MIDIA}${v.filme}" data-capa="${R}${v.filme_capa}" data-titulo="${esc(L.pista.player_titulo)} · ${esc(v.evento)}">${ICONE.play}<span>${esc(L.pista.assistir)} · ${esc(dur)}</span></button>` : ''}
          </div>
        </li>`;
  }).join('');

  // Retratos: a galeria do ensaio e, depois, as fotos de evento.
  const fotoGaleria = (id, k, grupo) => `
          <li class="retrato retrato--${grupo}" data-k="${k}">
            <button class="retrato-botao" type="button" data-grande="${R}${foto(id)}" data-alt="${esc(L.fotos[id])}" aria-label="${esc(L.ui.ampliar)}: ${esc(L.fotos[id])}">
              ${img(R, foto(id), L.fotos[id], 'retrato-img', '(min-width: 1100px) 30vw, (min-width: 700px) 46vw, 92vw')}
            </button>
          </li>`;
  let k = 0;
  const galeria = D.fotos.galeria.map((id) => fotoGaleria(id, k++, 'ensaio')).join('');
  const eventos = D.fotos.eventos.map((id) => fotoGaleria(id, k++, 'evento')).join('');

  const marcas = L.quem.marcas.map(([r, v]) => `<li><span class="rotulo">${esc(r)}</span><span class="marca-valor">${esc(v)}</span></li>`).join('');

  const contatos = [
    contato.whatsapp && `<a class="botao botao--tinta" href="https://wa.me/${esc(contato.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp${ICONE.seta}</a>`,
    contato.email && `<a class="botao botao--linha" href="mailto:${esc(contato.email)}">${esc(contato.email)}</a>`,
    contato.instagram_dm && `<a class="botao botao--tinta" href="${esc(contato.instagram_dm)}" target="_blank" rel="noopener">Instagram${ICONE.seta}</a>`,
  ].filter(Boolean).join('\n          ');
  // o pedido vai pronto para o WhatsApp de booking; sem ele, para o e-mail
  const canalPrincipal = contato.whatsapp ? `https://wa.me/${contato.whatsapp.replace(/\D/g, '')}` : contato.email ? `mailto:${contato.email}` : contato.instagram_dm;

  const redes = D.redes.map((r) => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.nome)}</a></li>`).join('');

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'sha256-${IDIOMA_HASH}'`,
    "style-src 'self'",
    "img-src 'self' data:",
    "media-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  const paragrafos = L.quem.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('\n          ');
  // God is a Woman: cada letra é uma peça, para entrar uma por vez.
  const letras = (s) => s.split('').map((c) => c === ' ' ? '<span class="god-espaco"> </span>' : `<span class="god-letra">${esc(c)}</span>`).join('');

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
<meta name="theme-color" content="#f3f6fa">
<meta name="color-scheme" content="light">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Angel D-Nix">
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
<link rel="preload" href="${R}fonts/Fraunces-VF.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${R}fonts/InstrumentSans-VF.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}css/site.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="pular sr-foco" href="#conteudo">${esc(L.ui.pular_conteudo)}</a>


<div class="abertura" id="abertura" hidden data-src="${MIDIA}${D.midia.abertura}" data-src-v="${MIDIA}${D.midia.abertura_v}">
  <video class="abertura-video" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
  <button class="abertura-som" type="button" hidden>${ICONE.som}<span>${esc(L.abertura.som)}</span></button>
  <button class="abertura-pular" type="button">${esc(L.abertura.pular)}</button>
</div>

<header class="topo" id="topo">
  <a class="topo-marca" href="#inicio" aria-label="Angel D-Nix · ${esc(L.ui.topo)}">${ICONE.tri}<img src="${R}${marca('logo-preto-m')}" width="640" height="${Math.round(640 * LH / LW)}" alt=""></a>
  <nav class="topo-nav" id="menu" aria-label="${esc(L.ui.nav_aria)}">
    <ul>
      <li><a href="#quem">${esc(L.nav.quem)}</a></li>
      <li><a href="#faixas">${esc(L.nav.faixas)}</a></li>
      <li><a href="#pista">${esc(L.nav.pista)}</a></li>
      <li><a href="#retratos">${esc(L.nav.retratos)}</a></li>
      <li><a href="#press">${esc(L.nav.press)}</a></li>
      <li><a class="topo-booking" href="#booking">${esc(L.nav.booking)}</a></li>
    </ul>
  </nav>
  <div class="topo-acoes">
    <button class="som" type="button" aria-pressed="false" aria-label="${esc(L.ui.som_ligar)}" data-ligar="${esc(L.ui.som_ligar)}" data-desligar="${esc(L.ui.som_desligar)}"><span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="som-texto">${esc(L.ui.som_ligar)}</span></button>
    <div class="idiomas" role="group" aria-label="${esc(L.ui.idioma_aria)}">
      ${IDIOMAS.map((x) => x === L ? `<span class="idioma idioma--atual" aria-current="true" lang="${x.lang}">${x.lang === 'en' ? 'EN' : 'PT'}</span>` : `<a class="idioma" href="${R}${x.caminho}" hreflang="${x.lang}" lang="${x.lang}" data-idioma-para="${x.lang}" aria-label="${x.lang === 'en' ? 'EN · English' : 'PT · Português'}">${x.lang === 'en' ? 'EN' : 'PT'}</a>`).join('<span class="idioma-sep" aria-hidden="true">/</span>')}
    </div>
    <button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu" data-abrir="${esc(L.ui.menu)}" data-fechar="${esc(L.ui.fechar_menu)}"><span class="menu-botao-linhas" aria-hidden="true"></span><span class="sr">${esc(L.ui.menu)}</span></button>
  </div>
</header>

<div class="hud" role="group" aria-label="${esc(L.ui.hud_aria)}" data-pulso>
  <span class="hud-tri" aria-hidden="true">${ICONE.tri}</span>
  <span class="hud-bpm" aria-hidden="true"><b>${fx.bpm}</b> BPM</span>
  <span class="hud-faixa notranslate" translate="no">${esc(fx.titulo)}</span>
  <span class="hud-tempo" aria-hidden="true">0:00</span>
  <button class="hud-movimento" type="button" aria-pressed="false" data-pausar="${esc(L.ui.hud_pausar)}" data-seguir="${esc(L.ui.hud_seguir)}"><span class="sr">${esc(L.ui.hud_pausar)}</span>${ICONE.pausa}${ICONE.play}</button>
</div>

<main id="conteudo">

  <section class="inicio" id="inicio" aria-labelledby="inicio-t" data-cena="inicio">
    <div class="inicio-palco">
      <div class="inicio-luz" aria-hidden="true"><div class="inicio-raios"></div></div>
      <div class="inicio-janela" aria-hidden="true">
        <picture><source media="(max-width: 899px)" srcset="${R}${D.midia.heroi_capa_m}" width="1080" height="1080"><img class="inicio-capa" src="${R}${D.midia.heroi_capa}" width="1920" height="1080" alt="" fetchpriority="high" decoding="async"></picture>
        <video class="inicio-video" muted playsinline preload="none" tabindex="-1" data-src="${MIDIA}${D.midia.heroi}" data-src-m="${MIDIA}${D.midia.heroi_m}" data-entrada="${fx.entrada}" data-laco-ini="${fx.heroi_laco_ini}" data-laco-dur="${fx.heroi_laco_dur}"></video>
        <div class="inicio-veu"></div>
      </div>
      <svg class="inicio-contorno" aria-hidden="true" data-pulso><polygon points="0,0 0,0 0,0"/></svg>
      <div class="inicio-corpo">
        <p class="rotulo inicio-rotulo">${esc(L.inicio.rotulo)}</p>
        <h1 class="inicio-titulo" id="inicio-t"><span class="sr">Angel D-Nix</span>${logo(R, 'logo-preto', 'inicio-logo', '(max-width: 899px) 86vw, 46vw', ' alt="" fetchpriority="high"')}</h1>
        <p class="inicio-frase">${esc(L.inicio.frase)}</p>
        <p class="inicio-sub">${esc(L.inicio.sub)}</p>
        <div class="acoes">
          <a class="botao botao--tinta" href="#faixas">${esc(L.inicio.ouvir)}${ICONE.seta}</a>
          <a class="botao botao--linha" href="#booking">${esc(L.inicio.booking)}</a>
        </div>
      </div>
      <p class="inicio-agora"><span class="so-com-som">${esc(L.inicio.agora)}</span><span class="so-sem-som">${esc(L.inicio.agora_mudo)}</span></p>
      <p class="inicio-rolar" aria-hidden="true">${esc(L.inicio.rolar)}</p>
      <p class="inicio-legenda" aria-hidden="true"><span>${esc(L.inicio.legenda_local)}</span><span class="notranslate" translate="no">${esc(L.inicio.legenda_faixa)}</span></p>
    </div>
  </section>

  <section class="quem" id="quem" aria-labelledby="quem-t">
    <div class="quem-grade">
      <figure class="quem-retrato">
        ${img(R, foto(D.fotos.quem), L.fotos[D.fotos.quem], 'quem-img', '(min-width: 900px) 42vw, 92vw')}
      </figure>
      <div class="quem-texto">
        <p class="rotulo">${esc(L.quem.rotulo)}</p>
        <h2 class="quem-titulo" id="quem-t">${esc(L.quem.titulo_a)} <em>${esc(L.quem.titulo_b)}</em></h2>
        <div class="quem-corpo">
          ${paragrafos}
        </div>
        <ul class="marcas">${marcas}</ul>
      </div>
    </div>
    <blockquote class="destaque" data-cena="destaque"><p>${L.quem.destaque.split(' ').map((w) => `<span class="palavra">${esc(w)}</span>`).join(' ')}</p></blockquote>
    <div class="quem-par">
      ${D.fotos.quem_extra.map((id) => `<figure class="quem-par-foto">${img(R, foto(id), L.fotos[id], 'quem-par-img', '(min-width: 900px) 34vw, 46vw')}</figure>`).join('\n      ')}
    </div>
  </section>

  <section class="god" id="god" aria-labelledby="god-t">
    <p class="rotulo god-rotulo">${esc(L.god.rotulo)}</p>
    <div class="god-palco">
      <video class="god-video" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" poster="${R}${D.midia.god_capa}" data-src="${MIDIA}${D.midia.god}" data-src-m="${MIDIA}${D.midia.god_m}"></video>
      <div class="god-mascara">
        <h2 class="god-titulo notranslate" id="god-t" translate="no" lang="en"><span class="god-linha">${letras(L.god.linha1)}</span><span class="god-linha">${letras(L.god.linha2)}</span></h2>
      </div>
    </div>
    <div class="god-rodape">
      <p class="god-creditos notranslate" translate="no">${esc(L.god.creditos)}</p>
      <p class="god-texto">${esc(L.god.texto)}</p>
      <button class="botao botao--tinta" type="button" data-tocar-faixa="god">${ICONE.play}<span>${esc(L.god.tocar)}</span></button>
    </div>
  </section>

  <section class="faixas" id="faixas" aria-labelledby="faixas-t">
    <div class="faixas-luz" aria-hidden="true"><div class="faixas-raios"></div></div>
    <header class="secao-cab">
      <p class="rotulo">${esc(L.faixas.rotulo)}</p>
      <h2 class="secao-titulo" id="faixas-t">${esc(L.faixas.titulo)}</h2>
      <p class="secao-intro">${esc(L.faixas.texto)}</p>
    </header>
    <ol class="faixas-lista">${faixas}
    </ol>
  </section>

  <section class="pista" id="pista" aria-labelledby="pista-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.pista.rotulo)}</p>
      <h2 class="secao-titulo" id="pista-t">${esc(L.pista.titulo)}</h2>
      <p class="secao-intro">${esc(L.pista.texto)}</p>
    </header>
    <ul class="cenas">${pista}
    </ul>
  </section>

  <section class="retratos" id="retratos" aria-labelledby="retratos-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.retratos.rotulo)}</p>
      <h2 class="secao-titulo" id="retratos-t">${esc(L.retratos.titulo)}</h2>
      <p class="secao-intro">${esc(L.retratos.texto)}</p>
    </header>
    <ul class="galeria">${galeria}
    </ul>
    <h3 class="sub-titulo retratos-eventos">${esc(L.retratos.eventos)}</h3>
    <ul class="galeria galeria--eventos">${eventos}
    </ul>
  </section>

  <section class="booking" id="booking" aria-labelledby="booking-t">
    <div class="booking-grade">
      <div class="booking-texto">
        <p class="rotulo">${esc(L.booking.rotulo)}</p>
        <h2 class="booking-titulo" id="booking-t">${esc(L.booking.titulo)}</h2>
        <p class="booking-lead">${esc(L.booking.texto)}</p>
        <div class="acoes">
          ${contatos}
          <a class="botao botao--linha" href="#press">${esc(L.booking.press)}</a>
        </div>
        ${D.agencia.nome ? `<div class="agencia">
          ${existe(D.agencia.logo) ? `<img class="agencia-logo" src="${R}${D.agencia.logo}" width="${dimensoes(D.agencia.logo)[0]}" height="${dimensoes(D.agencia.logo)[1]}" alt="" loading="lazy" decoding="async">` : ''}
          <p><span class="rotulo">${esc(L.booking.agencia)}</span><span class="agencia-nome notranslate" translate="no">${D.agencia.url ? `<a href="${esc(D.agencia.url)}" target="_blank" rel="noopener">${esc(D.agencia.nome)}</a>` : esc(D.agencia.nome)}</span></p>
        </div>` : ''}
      </div>
      <form class="pedido" data-canal="${esc(canalPrincipal || '')}" data-ola="${esc(L.booking.msg_ola)}" data-ok="${esc(L.booking.enviado)}" data-ok-sem-copia="${esc(L.booking.enviado_sem_copia)}" data-assunto="Booking · Angel D-Nix" novalidate>
        <h3 class="sub-titulo">${esc(L.booking.form_titulo)}</h3>
        ${canalPrincipal ? '' : `<p class="nota">${esc(L.booking.form_nota)}</p>`}
        <div class="campos">
          <label class="campo"><span>${esc(L.booking.campo_nome)}</span><input name="nome" autocomplete="name" maxlength="80"></label>
          <label class="campo"><span>${esc(L.booking.campo_evento)}</span><input name="evento" maxlength="120"></label>
          <label class="campo"><span>${esc(L.booking.campo_cidade)}</span><input name="cidade" autocomplete="address-level2" maxlength="80"></label>
          <label class="campo"><span>${esc(L.booking.campo_data)}</span><input name="data" type="date"></label>
          <label class="campo campo--largo"><span>${esc(L.booking.campo_msg)}</span><textarea name="msg" rows="3" maxlength="800"></textarea></label>
        </div>
        <button class="botao botao--tinta" type="submit">${esc(L.booking.enviar)}${ICONE.seta}</button>
        <p class="pedido-status" role="status" aria-live="polite"></p>
        <pre class="pedido-texto" hidden></pre>
      </form>
    </div>
  </section>

  <section class="press" id="press" aria-labelledby="press-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.press.rotulo)}</p>
      <h2 class="secao-titulo" id="press-t">${esc(L.press.titulo)}</h2>
    </header>
    <div class="press-tranca">
      <span class="press-cadeado" aria-hidden="true">${ICONE.cadeado}</span>
      <div class="press-tranca-texto">
        <p class="press-tranca-titulo">${esc(L.press.trancado)}</p>
        <p>${esc(L.press.trancado_texto)}</p>
      </div>
      ${D.agencia.dm ? `<a class="botao botao--tinta" href="${esc(D.agencia.dm)}" target="_blank" rel="noopener">${esc(L.press.pedir)}${ICONE.seta}</a>` : ''}
    </div>
  </section>
</main>

<footer class="rodape">
  ${simbolo(R, 'simbolo-3d', 'rodape-simbolo', '160px', ' alt="" loading="lazy" decoding="async"')}
  ${logo(R, 'logo-preto', 'rodape-logo', '(max-width: 700px) 80vw, 560px', ` alt="Angel D-Nix" loading="lazy" decoding="async"`)}
  ${redes ? `<ul class="rodape-redes">${redes}</ul>` : ''}
  <div class="rodape-fim">
    <p>${esc(L.rodape.direitos)}</p>
    <p class="rodape-ass">${esc(L.rodape.feito)} <a class="link-amplitude" href="https://amplitudelab.github.io/lab/" target="_blank" rel="noopener">Amplitude Lab</a></p>
  </div>
</footer>

<dialog class="player" id="player" aria-labelledby="player-t">
  <div class="player-cab">
    <p class="player-titulo" id="player-t">${esc(L.pista.player_titulo)}</p>
    <button class="player-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  </div>
  <div class="player-palco"></div>
</dialog>

<dialog class="lupa" id="lupa" aria-label="${esc(L.retratos.titulo)}">
  <button class="lupa-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  <button class="lupa-antes" type="button" aria-label="${esc(L.ui.anterior)}">${ICONE.antes}</button>
  <figure class="lupa-quadro"><img class="lupa-img" alt="" decoding="async"><figcaption class="lupa-legenda"></figcaption></figure>
  <button class="lupa-depois" type="button" aria-label="${esc(L.ui.proxima)}">${ICONE.depois}</button>
</dialog>

<audio id="audio" preload="none" data-src="${MIDIA}${fx.audio}" data-entrada="${fx.entrada}" data-drop="${fx.drops[0]}" data-drops="${fx.drops.join(',')}" data-bpm="${fx.bpm}" data-fase="${fx.fase}"></audio>
<audio id="previa" preload="none"></audio>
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
// fica pronto para quando o site for para o domínio da artista.
fs.writeFileSync(path.join(RAIZ, 'robots.txt'), D.site.indexar
  ? `User-agent: *\nAllow: /\n\nSitemap: ${D.site.base}sitemap.xml\n`
  : `# Site em endereço provisório: fora dos buscadores até ir para o domínio da artista.\nUser-agent: *\nDisallow: /\n`);
console.log('ok sitemap.xml, robots.txt');
