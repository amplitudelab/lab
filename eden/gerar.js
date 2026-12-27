#!/usr/bin/env node
// Gera as duas versões do site do Éden a partir de dados.json e locales/*.json:
//   eden/index.html (português) e eden/en/index.html (inglês), mais sitemap.xml e robots.txt.
// Rode de novo sempre que mudar dados, textos ou este arquivo:  node eden/gerar.js
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = __dirname;
const D = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados.json'), 'utf8'));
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
const fora = () => 'target="_blank" rel="noopener"';
// Versão no endereço de CSS e JS: página nova nunca usa visual velho do cache.
const versao = (rel) => `${rel}?v=${crypto.createHash('sha256').update(fs.readFileSync(path.join(RAIZ, rel))).digest('hex').slice(0, 8)}`;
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

// <img> responsivo: versão de celular (-m) e versão cheia, com a largura real de cada uma.
function img(R, rel, alt, cls = '', tam = '100vw', extra = '') {
  const m = rel.replace(/\.webp$/, '-m.webp');
  const [w, h] = dimensoes(rel);
  const [wm] = existe(m) ? dimensoes(m) : [0];
  const srcset = wm && wm !== w ? ` srcset="${R}${m} ${wm}w, ${R}${rel} ${w}w" sizes="${tam}"` : '';
  return `<img class="${cls}" src="${R}${rel}"${srcset} width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"${extra}>`;
}
const foto = (id) => `assets/img/fotos/${id}.webp`;
// O logotipo só existe inteiro: letras e lótus sempre juntos (o lótus solto fica cortado e não é usado).
const LOGO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'assets/logo.json'), 'utf8'));
const logoSvg = (cls) => `<svg class="${cls}" viewBox="0 0 ${LOGO.w} ${LOGO.h}" aria-hidden="true" focusable="false">${LOGO.pecas.map((d, i) => `<path class="lg" data-i="${i}" pathLength="1" d="${d}"/>`).join('')}</svg>`;
const logoImg = (R, cls, cor, alt = '', extra = '') => `<img class="${cls}" src="${R}assets/press/eden-logo-${cor}.svg" width="${LOGO.w}" height="${LOGO.h}" alt="${alt}"${extra}>`;

const ICONE = {
  play: '<svg class="i i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pausa: '<svg class="i i-pausa" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
  seta: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  baixar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  fora: '<svg class="i i-fora" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10v10M19 5 6 18" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  fechar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  fone: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
};
const BARRAS = '<span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

function pagina(L) {
  const R = L.caminho ? '../' : '';
  const url = D.site.base + L.caminho;
  const outro = IDIOMAS.find((x) => x !== L);
  const som = D.som;
  const contato = D.contato;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: 'Éden',
    url,
    image: D.site.base + 'assets/img/compartilhar.jpg',
    logo: D.site.base + 'assets/img/icone-512.png',
    description: L.meta.descricao,
    genre: D.artista.generos,
    member: { '@type': 'Person', name: D.artista.pessoa },
  };
  if (D.redes.length) ld.sameAs = D.redes.map((r) => r.url);

  // A jornada: um lótus de cinco pétalas (uma por noite) e, ao lado, os nomes das etapas.
  const petalas = D.jornada.map((j, i) => `
        <div class="petala" data-e="${i}" data-hz="${j.hz}" data-corte="${j.corte.join(',')}">
          <div class="petala-dentro"><img src="${R}${j.capa}" width="${dimensoes(j.capa)[0]}" height="${dimensoes(j.capa)[1]}" alt="" loading="lazy" decoding="async"><video class="petala-video" muted loop playsinline preload="none" tabindex="-1" poster="${R}${j.capa}" data-src="${R}${j.loop}" data-src-m="${R}${j.loop_m}"></video></div>
          <svg class="petala-fio" viewBox="0 0 1 1" preserveAspectRatio="none" focusable="false"><path d="M.5 0C.6 .1 .97 .26 .985 .54C.995 .76 .76 .92 .5 1C.24 .92 .005 .76 .015 .54C.03 .26 .4 .1 .5 0Z"/></svg>
        </div>`).join('');
  const etapas = L.jornada.etapas.map((e, i) => `
          <li class="etapa${i ? '' : ' ativa'}">
            <h3 class="etapa-nome"><button type="button" class="etapa-botao" data-ir="${i}">${esc(e.nome)}</button></h3>
            <div class="etapa-frase"><p>${esc(e.texto)}</p></div>
          </li>`).join('');

  const retratos = D.fotos.retratos.map((id, i) => `
      <li class="retrato" data-r="${i}"><button type="button" class="peca-botao" data-cheia="${R}${foto(id)}" data-w="${dimensoes(foto(id))[0]}" data-h="${dimensoes(foto(id))[1]}" aria-label="${esc(L.fotos[id])}">${img(R, foto(id), '', 'retrato-img', '(min-width: 900px) 46vw, 90vw')}</button></li>`).join('');

  const influencias = D.influencias.map((n) => `<li translate="no" class="notranslate">${esc(n)}</li>`).join('');

  const loops = Object.fromEntries(D.jornada.map((j) => [j.id, j.loop]));
  const filmes = D.filmes.filter((f) => existe(f.arquivo)).map((f, i) => {
    const titulo = L.ao_vivo.filmes[f.id];
    const dur = f.duracao < 60 ? f.duracao + ' ' + L.ui.s : Math.floor(f.duracao / 60) + ' ' + L.ui.min + ' ' + dois(f.duracao % 60) + ' ' + L.ui.s;
    return `
      <li class="filme${i ? '' : ' aberto'}">
        <button class="filme-botao" type="button" data-filme="${R}${f.arquivo}" data-capa="${R}${f.capa}" data-titulo="${esc(titulo)}">
          <img class="filme-capa" src="${R}${f.capa}" width="${dimensoes(f.capa)[0]}" height="${dimensoes(f.capa)[1]}" alt="" loading="lazy" decoding="async">
          <video class="filme-previa" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" data-previa="${R}${loops[f.id] || D.midia.ao_vivo_m}"></video>
          <span class="filme-play" aria-hidden="true">${ICONE.play}</span>
          <span class="filme-texto"><span class="filme-titulo">${esc(titulo)}</span><span class="filme-meta">${esc(L.ui.assistir)}, ${esc(dur)}</span></span>
        </button>
      </li>`;
  }).join('');

  const redes = D.redes.map((r) => `<li><a href="${esc(r.url)}" ${fora()}><span class="rede-nome">${esc(r.nome)}</span><span class="rede-rotulo">${esc(r.rotulo)}</span>${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a></li>`).join('\n          ');

  const contatos = [
    contato.email && `<a class="botao" href="mailto:${esc(contato.email)}">${esc(contato.email)}${ICONE.seta}</a>`,
    contato.whatsapp && `<a class="botao" href="https://wa.me/${esc(contato.whatsapp.replace(/\D/g, ''))}" ${fora()}>WhatsApp${ICONE.seta}</a>`,
    contato.instagram_dm && `<a class="botao" href="${esc(contato.instagram_dm)}" ${fora()}>Instagram${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a>`,
  ].filter(Boolean).join('\n          ');
  const canalPrincipal = contato.email ? `mailto:${contato.email}` : contato.whatsapp ? `https://wa.me/${contato.whatsapp.replace(/\D/g, '')}` : contato.instagram_dm;

  const logosPress = D.press.logos.filter((l) => existe(l.arquivo)).map((l) => `<li class="press-logo press-logo--${l.fundo}">
            <a href="${R}${l.arquivo}" download>
              <img src="${R}${l.arquivo}" alt="" loading="lazy" decoding="async" width="${dimensoes(l.arquivo)[0]}" height="${dimensoes(l.arquivo)[1]}">
              <span class="press-logo-nome">${esc(L.press.logo_nomes[l.id])}</span>
              <span class="press-dados">${ICONE.baixar}<span>PNG, ${tamanho(l.arquivo)}</span></span>
            </a>${l.vetor ? `
            <a class="press-svg" href="${R}${l.vetor}" download aria-label="${esc(L.press.logo_nomes[l.id])}, SVG">${ICONE.baixar}SVG</a>` : ''}
          </li>`).join('\n          ');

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
<meta name="theme-color" content="#04100c">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Éden">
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
<link rel="preload" href="${R}fonts/FamiljenGrotesk-VF.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${R}fonts/Piazzolla-VF.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}${versao('css/site.css')}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="pular sr-foco" href="#conteudo">${esc(L.ui.pular_conteudo)}</a>

<div class="flor" aria-hidden="true">
  <canvas class="flor-tela" id="flor"></canvas>
  <video class="flor-fonte" id="fonte" muted playsinline preload="none" tabindex="-1" data-capa="${R}${D.midia.ao_vivo_capa}" data-src="${R}${D.midia.ao_vivo}" data-src-m="${R}${D.midia.ao_vivo_m}" data-inicio="${som.video_inicio}" data-loop-ini="${som.loop_ini}" data-loop-fim="${som.loop_fim}"></video>
</div>

<header class="topo" id="topo">
  <a class="topo-marca" href="#inicio" aria-label="Éden, ${esc(L.ui.topo)}">${logoImg(R, '', 'branco')}</a>
  <nav class="topo-nav" id="menu" aria-label="${esc(L.ui.nav_aria)}">
    <ul>
      <li><a href="#jornada">${esc(L.nav.jornada)}</a></li>
      <li><a href="#retratos">${esc(L.nav.retratos)}</a></li>
      <li><a href="#ao-vivo">${esc(L.nav.ao_vivo)}</a></li>
      <li><a href="#press">${esc(L.nav.press)}</a></li>
      <li><a class="topo-booking" href="#booking">${esc(L.nav.booking)}</a></li>
    </ul>
  </nav>
  <div class="topo-acoes">
    <button class="som" type="button" aria-pressed="false" aria-label="${esc(L.ui.som_ligar)}" data-ligar="${esc(L.ui.som_ligar)}" data-desligar="${esc(L.ui.som_desligar)}">${BARRAS}<span class="som-texto">${esc(L.ui.som_ligar)}</span></button>
    <button class="mov" type="button" aria-pressed="false" data-pausar="${esc(L.ui.hud_pausar)}" data-seguir="${esc(L.ui.hud_seguir)}"><span class="sr">${esc(L.ui.hud_pausar)}</span>${ICONE.pausa}${ICONE.play}</button>
    <div class="idiomas" role="group" aria-label="${esc(L.ui.idioma_aria)}">
      ${IDIOMAS.map((x) => x === L ? `<span class="idioma idioma--atual" aria-current="true" lang="${x.lang}">${x.lang === 'en' ? 'EN' : 'PT'}</span>` : `<a class="idioma" href="${R}${x.caminho}" hreflang="${x.lang}" lang="${x.lang}" data-idioma-para="${x.lang}" aria-label="${x.lang === 'en' ? 'EN · English' : 'PT · Português'}">${x.lang === 'en' ? 'EN' : 'PT'}</a>`).join('<span class="idioma-sep" aria-hidden="true">/</span>')}
    </div>
    <button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu" data-abrir="${esc(L.ui.menu)}" data-fechar="${esc(L.ui.fechar_menu)}"><span class="menu-botao-linhas" aria-hidden="true"></span><span class="sr">${esc(L.ui.menu)}</span></button>
  </div>
</header>

<main id="conteudo">

  <section class="inicio" id="inicio" data-flor="0,.04,1,1,1,.62" data-flor-m="0,.27,1.12,1,1,.66" aria-labelledby="inicio-t">
    <h1 class="inicio-titulo" id="inicio-t"><span class="sr">Éden</span>${logoSvg('inicio-logo')}</h1>
    <div class="entrada" id="entrada" hidden>
      <p class="entrada-titulo">${esc(L.entrada.titulo)}</p>
      <button class="botao" type="button" data-entrar="som">${ICONE.play}${esc(L.entrada.botao)} ${esc(L.entrada.botao_sub)}</button>
      <button class="ligacao" type="button" data-entrar="mudo">${esc(L.entrada.sem_som)}</button>
    </div>
    <button class="ligacao pular-abertura" type="button" hidden>${esc(L.ui.pular)}</button>
    <div class="inicio-corpo">
      <p class="inicio-linhas"><strong>${esc(L.inicio.rotulo)}</strong> ${esc(L.inicio.linha1)} ${esc(L.inicio.linha2)}</p>
      <div class="acoes">
        <a class="botao" href="#jornada">${esc(L.inicio.jornada)}</a>
        <a class="botao botao--linha" href="#booking">${esc(L.inicio.booking)}</a>
      </div>
      <p class="inicio-agora"><span class="so-com-som">${esc(L.inicio.agora)}</span><span class="so-sem-som">${esc(L.inicio.agora_mudo)}</span></p>
    </div>
  </section>

  <section class="sobre" id="sobre" data-filtro="2600" data-flor="-.42,.02,.82,.86,.55,.8" data-flor-m="0,.42,.62,.86,.55,.75" aria-labelledby="sobre-t">
    <figure class="sobre-foto">${img(R, foto(D.fotos.sobre), L.fotos[D.fotos.sobre], 'sobre-img', '(min-width: 900px) 50vw, 100vw')}</figure>
    <div class="sobre-corpo">
      <h2 class="titulo" id="sobre-t" data-linhas>${esc(L.sobre.titulo)}</h2>
      ${L.sobre.frases.reduce((r, f, i) => { if (i === 2) r[r.length - 1] += ' ' + f; else r.push(f); return r; }, []).map((f, i) => `<p class="${i ? 'texto' : 'lead'}" data-surge>${esc(f)}</p>`).join('\n      ')}
      <p class="lead sobre-fecho" data-surge>${esc(L.sobre.fecho)}</p>
    </div>
  </section>

  <section class="jornada" id="jornada" aria-labelledby="jornada-t">
    <svg class="sr" aria-hidden="true" focusable="false"><clipPath id="recorte-petala" clipPathUnits="objectBoundingBox"><path d="M.5 0C.6 .1 .97 .26 .985 .54C.995 .76 .76 .92 .5 1C.24 .92 .005 .76 .015 .54C.03 .26 .4 .1 .5 0Z"/></clipPath><linearGradient id="fio" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe2b8"/><stop offset=".55" stop-color="#ff7a4f"/><stop offset="1" stop-color="#7d2a1c"/></linearGradient></svg>
    <div class="palco">
      <div class="lotus" aria-hidden="true">${petalas}
      </div>
      <div class="jornada-texto">
        <h2 class="jornada-titulo" id="jornada-t">${esc(L.jornada.titulo)}</h2>
        <ol class="etapas">${etapas}
        </ol>
        <p class="nota jornada-dica"><span class="so-com-som">${esc(L.jornada.dica)}</span><span class="so-sem-som">${esc(L.jornada.dica_mudo)}</span></p>
      </div>
    </div>
  </section>

  <div class="claro" data-claro>
    <section class="retratos" id="retratos" aria-labelledby="retratos-t">
      <header class="retratos-cab">
        <h2 class="titulo" id="retratos-t" data-linhas>${esc(L.retratos.titulo)}</h2>
        <p class="nota">${esc(L.retratos.nota)}</p>
      </header>
      <ul class="retratos-grade">${retratos}
      </ul>
    </section>

    <section class="influencias" id="influencias" aria-labelledby="influencias-t">
      <h2 class="influencias-titulo" id="influencias-t">${esc(L.influencias.titulo)}</h2>
      <p class="nota">${esc(L.influencias.texto)}</p>
      <ul class="nomes">${influencias}</ul>
    </section>
  </div>

  <section class="ao-vivo" id="ao-vivo" data-flor="0,-.55,1.1,.7,.9,.5" data-flor-m="0,-.5,1,.7,.9,.5" aria-labelledby="ao-vivo-t">
    <header class="ao-vivo-cab">
      <h2 class="titulo" id="ao-vivo-t" data-linhas>${esc(L.ao_vivo.titulo)}</h2>
      <p class="texto">${esc(L.ao_vivo.intro)}</p>
    </header>
    <ul class="filmes">${filmes}
    </ul>
  </section>

  <section class="booking" id="booking" data-filtro="5000" data-flor="-.62,-.1,1.15,1,1,.6" data-flor-m="0,.4,.8,1,1,.5" aria-labelledby="booking-t">
    <div class="booking-grade">
      <div class="booking-texto">
        <h2 class="booking-titulo" id="booking-t" data-linhas>${esc(L.booking.titulo)}</h2>
        <p class="texto">${esc(L.booking.texto)}</p>
        ${contatos ? `<div class="acoes">
          ${contatos}
        </div>` : ''}
        <p class="booking-agencia"><img src="${R}assets/img/poiesis.webp" width="${dimensoes('assets/img/poiesis.webp')[0]}" height="${dimensoes('assets/img/poiesis.webp')[1]}" alt="Poiesis Bookings" loading="lazy" decoding="async"></p>
      </div>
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
        <button class="botao" type="submit">${esc(L.booking.enviar)}</button>
        <p class="pedido-status" role="status" aria-live="polite"></p>
        <pre class="pedido-texto" hidden></pre>
      </form>
    </div>
  </section>

  <section class="press claro" id="press" data-claro data-filtro="3200" aria-labelledby="press-t">
    <div class="press-topo">
      <h2 class="titulo" id="press-t" data-linhas>${esc(L.press.titulo)}</h2>
      ${existe(D.press.zip) ? `<div class="press-zip">
        <p class="texto">${esc(L.press.zip_inclui)}.</p>
        <a class="botao" href="${R}${D.press.zip}" download>${ICONE.baixar}${esc(L.press.zip)}, ${tamanho(D.press.zip)}</a>
      </div>` : ''}
    </div>
    <div class="press-bios">
      ${(L.lang === 'en' ? ['en', 'pt'] : ['pt', 'en']).map((lg, k) => `<details class="press-bio" lang="${lg === 'pt' ? 'pt-BR' : 'en'}"${k ? '' : ' open'}>
        <summary>${esc(PT.press.bio_completa)} ${lg === 'pt' ? 'em português' : 'in English'}</summary>
        <div class="press-bio-corpo">
          <div id="bio-${lg}">${PT.press['release_' + lg].map((p) => `<p>${esc(p)}</p>`).join('')}</div>
          <button class="ligacao copiar" type="button" data-copiar="#bio-${lg}" data-ok="${esc(L.ui.copiado)}" lang="${L.lang}">${esc(L.ui.copiar)}</button>
          <h3>${lg === 'pt' ? 'Bio curta' : 'Short bio'}</h3>
          <div id="curta-${lg}"><p>${esc(PT.press['curta_' + lg])}</p></div>
          <button class="ligacao copiar" type="button" data-copiar="#curta-${lg}" data-ok="${esc(L.ui.copiado)}" lang="${L.lang}">${esc(L.ui.copiar)}</button>
        </div>
      </details>`).join('\n      ')}
    </div>
    <h3 class="sub-titulo">${esc(L.press.logos_titulo)}</h3>
    <p class="nota">${esc(L.press.logos_nota)}</p>
    <ul class="press-logos">
          ${logosPress}
    </ul>
  </section>
</main>

<footer class="rodape" data-flor="0,-.62,1.25,1,1,.55" data-flor-m="0,-.35,1,1,1,.55">
  ${logoImg(R, 'rodape-logo', 'branco', 'Éden', ' loading="lazy" decoding="async"')}
  ${redes ? `<ul class="rodape-redes">
          ${redes}
  </ul>` : ''}
  <div class="rodape-fim">
    <p>${esc(L.rodape.direitos)}</p>
    <p>${esc(L.rodape.agencia)}: Poiesis Bookings</p>
    <p>${esc(L.rodape.feito)} <a class="link-amplitude" href="https://amplitudelab.github.io/lab/" target="_blank" rel="noopener">Amplitude Lab</a></p>
  </div>
</footer>

<dialog class="player" id="player" aria-labelledby="player-t">
  <div class="player-cab">
    <p class="player-titulo" id="player-t">${esc(L.ao_vivo.player_titulo)}</p>
    <button class="player-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  </div>
  <div class="player-palco"></div>
</dialog>

<dialog class="lente" id="lente" aria-label="${esc(L.retratos.rotulo)}">
  <button class="lente-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  <button class="lente-ir lente-ir--ant" type="button" aria-label="${esc(L.ui.anterior)}">${ICONE.seta}</button>
  <figure class="lente-figura"><img class="lente-img" src="data:," alt=""><figcaption class="lente-legenda"></figcaption></figure>
  <button class="lente-ir lente-ir--prox" type="button" aria-label="${esc(L.ui.proxima)}">${ICONE.seta}</button>
</dialog>

<audio id="audio" preload="none" data-src="${R}${som.audio}" data-entrada="${som.entrada}" data-drop="${som.drop}" data-bpm="${som.bpm}" data-fase="${som.fase}" data-loop-ini="${som.loop_ini}" data-loop-fim="${som.loop_fim}"></audio>
<script src="${R}${versao('js/flor.js')}" defer></script>
<script src="${R}${versao('js/app.js')}" defer></script>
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
