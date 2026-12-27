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
const logoImg = (R, cls, tam, extra = '') => `<img class="${cls}" src="${R}assets/img/logo.webp" srcset="${R}assets/img/logo-m.webp 720w, ${R}assets/img/logo.webp ${dimensoes('assets/img/logo.webp')[0]}w" sizes="${tam}" width="${dimensoes('assets/img/logo.webp')[0]}" height="${dimensoes('assets/img/logo.webp')[1]}"${extra}>`;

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
// Divisória: uma pétala que se abre e uma linha de luz.
const PETALA = '<div class="divisa" aria-hidden="true"><span class="divisa-linha"></span><img class="divisa-lotus" src="LOTUS" width="437" height="489" alt="" loading="lazy" decoding="async"><span class="divisa-linha"></span></div>';

function pagina(L) {
  const R = L.caminho ? '../' : '';
  const url = D.site.base + L.caminho;
  const outro = IDIOMAS.find((x) => x !== L);
  const som = D.som;
  const contato = D.contato;
  const divisa = PETALA.replace('LOTUS', R + 'assets/img/lotus.webp');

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

  const frases = L.sobre.frases.map((f, i) => `<p class="frase" data-f="${i}">${f.split(' ').map((w) => `<span class="palavra">${esc(w)}</span>`).join(' ')}</p>`).join('\n          ');

  const etapas = D.jornada.map((j, i) => {
    const e = L.jornada.etapas[i];
    return `
        <article class="etapa" data-e="${i}" data-hz="${j.hz}" aria-labelledby="etapa-t-${i}">
          <div class="etapa-midia" aria-hidden="true">
            <video class="etapa-video" muted loop playsinline preload="none" tabindex="-1" poster="${R}${j.capa}" data-src="${R}${j.loop}" data-src-m="${R}${j.loop_m}"></video>
          </div>
          <div class="etapa-texto">
            <p class="etapa-n">${dois(i + 1)} / ${dois(D.jornada.length)}</p>
            <h3 class="etapa-nome" id="etapa-t-${i}">${esc(e.nome)}</h3>
            <p class="etapa-frase">${esc(e.texto)}</p>
          </div>
        </article>`;
  }).join('');
  const caule = D.jornada.map((j, i) => `<li class="no" data-e="${i}"><span class="no-ponto"></span><span class="no-nome">${esc(L.jornada.etapas[i].nome)}</span></li>`).join('');

  const retratos = D.fotos.retratos.map((r, i) => `
        <figure class="retrato" data-r="${i}" data-luz="${r.luz}">
          ${img(R, foto(r.id), L.fotos[r.id], 'retrato-img', '(min-width: 900px) 40vw, 86vw')}
          <figcaption class="retrato-n">${dois(i + 1)} / ${dois(D.fotos.retratos.length)}</figcaption>
        </figure>`).join('');

  const influencias = D.influencias.map((n, i) => `<li class="nome" data-n="${i}"><span class="notranslate" translate="no">${esc(n)}</span></li>`).join('');

  const filmes = D.filmes.filter((f) => existe(f.arquivo)).map((f, i) => {
    const titulo = L.ao_vivo.filmes[f.id];
    const dur = f.duracao < 60 ? f.duracao + ' ' + L.ui.s : Math.floor(f.duracao / 60) + ' ' + L.ui.min + ' ' + dois(f.duracao % 60) + ' ' + L.ui.s;
    return `
        <li class="filme" data-k="${i}">
          <button class="filme-botao" type="button" data-filme="${R}${f.arquivo}" data-capa="${R}${f.capa}" data-titulo="${esc(titulo)}">
            <img class="filme-capa" src="${R}${f.capa}" width="${dimensoes(f.capa)[0]}" height="${dimensoes(f.capa)[1]}" alt="" loading="lazy" decoding="async">
            <span class="filme-play" aria-hidden="true">${ICONE.play}</span>
            <span class="filme-texto"><span class="filme-n">${dois(i + 1)}</span><span class="filme-titulo">${esc(titulo)}</span><span class="filme-meta">${esc(dur)} · ${esc(L.ui.assistir)}</span></span>
          </button>
        </li>`;
  }).join('');

  const pecas = [];
  ['01', '02', '03', '04', '05'].forEach((id) => pecas.push({ src: foto(id), alt: L.fotos[id], tipo: 'foto' }));
  D.quadros.forEach((q) => pecas.push({ src: `assets/img/quadros/${q}.webp`, alt: L.galeria.quadro + ' · ' + L.ao_vivo.filmes[q.replace(/-\d+$/, '')], tipo: 'quadro' }));
  // Intercala: uma foto a cada três ou quatro quadros.
  const fotosP = pecas.filter((p) => p.tipo === 'foto'), quadrosP = pecas.filter((p) => p.tipo === 'quadro');
  const ordem = [];
  let qi = 0;
  fotosP.forEach((p, i) => { ordem.push(p); const n = i % 2 ? 4 : 3; for (let k = 0; k < n && qi < quadrosP.length; k++) ordem.push(quadrosP[qi++]); });
  while (qi < quadrosP.length) ordem.push(quadrosP[qi++]);
  const galeria = ordem.filter((p) => existe(p.src)).map((p, i) => {
    const [w, h] = dimensoes(p.src);
    const forma = h > w * 1.25 ? 'alta' : w > h * 1.2 ? 'larga' : 'quadrada';
    return `<li class="peca peca--${p.tipo} peca--${forma}" data-p="${i}"><button type="button" class="peca-botao" data-cheia="${R}${p.src}" data-w="${w}" data-h="${h}" aria-label="${esc(p.alt)}">${img(R, p.src, p.alt, 'peca-img', '(min-width: 900px) 22vw, 46vw')}</button></li>`;
  }).join('\n        ');

  const redes = D.redes.map((r) => `<li><a href="${esc(r.url)}" ${fora()}><span class="rede-nome">${esc(r.nome)}</span><span class="rede-rotulo">${esc(r.rotulo)}</span>${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a></li>`).join('\n          ');

  const contatos = [
    contato.email && `<a class="botao botao--luz" href="mailto:${esc(contato.email)}">${esc(contato.email)}${ICONE.seta}</a>`,
    contato.whatsapp && `<a class="botao botao--luz" href="https://wa.me/${esc(contato.whatsapp.replace(/\D/g, ''))}" ${fora()}>WhatsApp${ICONE.seta}</a>`,
    contato.instagram_dm && `<a class="botao botao--luz" href="${esc(contato.instagram_dm)}" ${fora()}>Instagram${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a>`,
  ].filter(Boolean).join('\n          ');
  const canalPrincipal = contato.email ? `mailto:${contato.email}` : contato.whatsapp ? `https://wa.me/${contato.whatsapp.replace(/\D/g, '')}` : contato.instagram_dm;

  const logosPress = D.press.logos.filter((l) => existe(l.arquivo)).map((l) => `<li class="press-logo press-logo--${l.fundo}">
            <a href="${R}${l.arquivo}" download>
              <img src="${R}${l.arquivo}" alt="" loading="lazy" decoding="async" width="${dimensoes(l.arquivo)[0]}" height="${dimensoes(l.arquivo)[1]}">
              <span class="press-logo-nome">${esc(L.press.logo_nomes[l.id])}</span>
              <span class="press-dados">${ICONE.baixar}<span>PNG · ${tamanho(l.arquivo)}</span></span>
            </a>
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

  const [lw, lh] = dimensoes('assets/img/logo.webp');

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
<meta name="theme-color" content="#07070c">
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
<link rel="preload" href="${R}fonts/InstrumentSans-VF.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" as="image" href="${R}assets/img/lotus.webp" fetchpriority="high">
<link rel="stylesheet" href="${R}css/site.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="pular sr-foco" href="#conteudo">${esc(L.ui.pular_conteudo)}</a>

<div class="entrada" id="entrada" hidden role="dialog" aria-modal="true" aria-labelledby="entrada-t">
  <div class="entrada-aurora" aria-hidden="true"></div>
  <div class="entrada-corpo">
    <p class="rotulo entrada-rotulo">${esc(L.entrada.rotulo)}</p>
    <img class="entrada-lotus" src="${R}assets/img/lotus.webp" width="437" height="489" alt="" aria-hidden="true">
    <h2 class="entrada-titulo" id="entrada-t">${esc(L.entrada.titulo)}</h2>
    <button class="entrada-botao" type="button" data-entrar="som"><span class="entrada-botao-txt">${esc(L.entrada.botao)}</span><span class="entrada-botao-sub">${esc(L.entrada.botao_sub)}</span></button>
    <p class="entrada-fone">${ICONE.fone}<span>${esc(L.entrada.fone)}</span></p>
    <p class="entrada-faixa">${esc(L.entrada.faixa)}</p>
    <button class="entrada-sem-som" type="button" data-entrar="mudo">${esc(L.entrada.sem_som)}</button>
  </div>
</div>

<div class="abertura" id="abertura" hidden data-src="${R}${D.midia.abertura}" data-src-v="${R}${D.midia.abertura_v}">
  <video class="abertura-video" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
</div>

<header class="topo" id="topo">
  <a class="topo-marca" href="#inicio" aria-label="Éden · ${esc(L.ui.topo)}"><img src="${R}assets/img/logo-m.webp" width="${dimensoes('assets/img/logo-m.webp')[0]}" height="${dimensoes('assets/img/logo-m.webp')[1]}" alt=""></a>
  <nav class="topo-nav" id="menu" aria-label="${esc(L.ui.nav_aria)}">
    <ul>
      <li><a href="#jornada">${esc(L.nav.jornada)}</a></li>
      <li><a href="#retratos">${esc(L.nav.retratos)}</a></li>
      <li><a href="#ao-vivo">${esc(L.nav.ao_vivo)}</a></li>
      <li><a href="#galeria">${esc(L.nav.galeria)}</a></li>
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
  <span class="hud-bpm" aria-hidden="true"><i></i><b>${som.bpm}</b> BPM</span>
  <span class="hud-faixa">Éden · ${esc(L.jornada.ao_vivo)}</span>
  <span class="hud-filtro" aria-hidden="true"><span class="hud-filtro-barra"><i></i></span></span>
  <button class="hud-movimento" type="button" aria-pressed="false" data-pausar="${esc(L.ui.hud_pausar)}" data-seguir="${esc(L.ui.hud_seguir)}"><span class="sr">${esc(L.ui.hud_pausar)}</span>${ICONE.pausa}${ICONE.play}</button>
</div>

<main id="conteudo">

  <section class="inicio" id="inicio" aria-labelledby="inicio-t">
    <div class="cena" aria-hidden="true">
      <picture><source media="(max-width: 899px)" srcset="${R}${D.midia.jardim_capa_m}" width="720" height="1280"><img class="cena-capa" src="${R}${D.midia.jardim_capa}" width="1920" height="1080" alt="" decoding="async"></picture>
      <video class="cena-video" muted loop playsinline preload="none" tabindex="-1" data-src="${R}${D.midia.jardim}" data-src-m="${R}${D.midia.jardim_m}"></video>
    </div>
    <div class="janela" aria-hidden="true">
      <img class="janela-capa" src="${R}${D.midia.ao_vivo_capa}" width="${dimensoes(D.midia.ao_vivo_capa)[0]}" height="${dimensoes(D.midia.ao_vivo_capa)[1]}" alt="" fetchpriority="high" decoding="async">
      <video class="janela-video" muted playsinline preload="none" tabindex="-1" data-src="${R}${D.midia.ao_vivo}" data-inicio="${som.video_inicio}" data-loop-ini="${som.loop_ini}" data-loop-fim="${som.loop_fim}"></video>
      <img class="janela-lotus" src="${R}assets/img/lotus.webp" width="437" height="489" alt="">
    </div>
    <div class="inicio-corpo">
      <p class="rotulo">${esc(L.inicio.rotulo)}</p>
      <h1 class="inicio-titulo" id="inicio-t"><span class="sr">Éden</span>${logoImg(R, 'inicio-logo', '(max-width: 899px) 88vw, 44vw', ' alt="" fetchpriority="high"')}</h1>
      <p class="inicio-linhas"><span>${esc(L.inicio.linha1)}</span><span>${esc(L.inicio.linha2)}</span></p>
      <div class="acoes">
        <a class="botao botao--luz" href="#jornada">${esc(L.inicio.jornada)}${ICONE.seta}</a>
        <a class="botao botao--linha" href="#booking">${esc(L.inicio.booking)}</a>
      </div>
      <p class="inicio-agora"><span class="so-com-som">${esc(L.inicio.agora)}</span><span class="so-sem-som">${esc(L.inicio.agora_mudo)}</span></p>
    </div>
    <p class="inicio-rolar" aria-hidden="true">${esc(L.inicio.rolar)}</p>
  </section>

  <section class="sobre" id="sobre" data-cena="sobre" data-filtro="2600" aria-labelledby="sobre-t">
    <div class="palco">
      <div class="sobre-luz" aria-hidden="true"></div>
      <img class="sobre-lotus" src="${R}assets/img/lotus.webp" width="437" height="489" alt="" aria-hidden="true" loading="lazy" decoding="async">
      <figure class="sobre-foto">${img(R, foto(D.fotos.sobre), L.fotos[D.fotos.sobre], 'sobre-img', '(min-width: 900px) 38vw, 80vw')}</figure>
      <div class="sobre-corpo">
        <header class="secao-cab">
          <p class="rotulo">${esc(L.sobre.rotulo)}</p>
          <h2 class="secao-titulo" id="sobre-t">${esc(L.sobre.titulo)}</h2>
        </header>
        <div class="frases">
          ${frases}
        </div>
        <p class="sobre-fecho">${esc(L.sobre.fecho)}</p>
      </div>
    </div>
  </section>

  ${divisa}

  <section class="jornada" id="jornada" data-cena="jornada" aria-labelledby="jornada-t">
    <div class="palco">
      <header class="jornada-cab">
        <p class="rotulo">${esc(L.jornada.rotulo)}</p>
        <h2 class="secao-titulo" id="jornada-t">${esc(L.jornada.titulo)}</h2>
        <p class="nota jornada-dica"><span class="so-com-som">${esc(L.jornada.dica)}</span><span class="so-sem-som">${esc(L.jornada.dica_mudo)}</span></p>
      </header>
      <div class="etapas">${etapas}
      </div>
      <ol class="caule" aria-hidden="true">${caule}</ol>
      <p class="jornada-som" aria-hidden="true"><span>${esc(L.jornada.som)}</span><span class="jornada-som-barra"><i></i></span></p>
    </div>
  </section>

  <section class="retratos" id="retratos" data-cena="retratos" aria-labelledby="retratos-t">
    <div class="palco">
      <header class="retratos-cab">
        <p class="rotulo">${esc(L.retratos.rotulo)}</p>
        <h2 class="secao-titulo" id="retratos-t">${esc(L.retratos.titulo)}</h2>
        <p class="nota retratos-dica">${esc(L.retratos.dica)}</p>
      </header>
      <div class="retratos-pilha">${retratos}
      </div>
    </div>
  </section>

  <section class="influencias" id="influencias" aria-labelledby="influencias-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.influencias.rotulo)}</p>
      <h2 class="secao-titulo" id="influencias-t">${esc(L.influencias.titulo)}</h2>
      <p class="secao-intro">${esc(L.influencias.texto)}</p>
    </header>
    <ul class="nomes">${influencias}</ul>
  </section>

  ${divisa}

  <section class="ao-vivo" id="ao-vivo" aria-labelledby="ao-vivo-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.ao_vivo.rotulo)}</p>
      <h2 class="secao-titulo" id="ao-vivo-t">${esc(L.ao_vivo.titulo)}</h2>
      <p class="secao-intro">${esc(L.ao_vivo.intro)}</p>
    </header>
    <ul class="filmes">${filmes}
    </ul>
  </section>

  <section class="galeria" id="galeria" aria-labelledby="galeria-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.galeria.rotulo)}</p>
      <h2 class="secao-titulo" id="galeria-t">${esc(L.galeria.titulo)}</h2>
      <p class="secao-intro">${esc(L.galeria.nota)}</p>
    </header>
    <ul class="galeria-grade">
        ${galeria}
    </ul>
  </section>

  <section class="booking" id="booking" data-filtro="5000" aria-labelledby="booking-t">
    <div class="booking-grade">
      <div class="booking-texto">
        <p class="rotulo">${esc(L.booking.rotulo)}</p>
        <h2 class="booking-titulo" id="booking-t">${esc(L.booking.titulo)}</h2>
        <p class="booking-lead">${esc(L.booking.texto)}</p>
        <p class="booking-agencia"><span>${esc(L.booking.agencia)}</span><img src="${R}assets/img/poiesis.webp" width="${dimensoes('assets/img/poiesis.webp')[0]}" height="${dimensoes('assets/img/poiesis.webp')[1]}" alt="Poiesis Bookings" loading="lazy" decoding="async"></p>
        <div class="acoes">
          ${contatos}
          <a class="botao botao--linha" href="#press">${esc(L.booking.press)}</a>
        </div>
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
        <button class="botao botao--luz" type="submit">${esc(L.booking.enviar)}${ICONE.seta}</button>
        <p class="pedido-status" role="status" aria-live="polite"></p>
        <pre class="pedido-texto" hidden></pre>
      </form>
    </div>
  </section>

  <section class="press" id="press" data-filtro="3200" aria-labelledby="press-t">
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
          <div class="press-texto-corpo" id="bio-${tipo}-${lg}"${tipo === 'completa' ? ` tabindex="0" role="region" aria-label="${esc(tit)} · ${esc(nome)}"` : ''}>${texto.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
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
  <img class="rodape-lotus" src="${R}assets/img/lotus.webp" width="437" height="489" alt="" aria-hidden="true" loading="lazy" decoding="async">
  ${logoImg(R, 'rodape-logo', '(max-width: 700px) 80vw, 520px', ` alt="Éden" loading="lazy" decoding="async"`)}
  ${redes ? `<ul class="rodape-redes">
          ${redes}
  </ul>` : ''}
  <p class="rodape-agencia"><span>${esc(L.rodape.agencia)}</span><img src="${R}assets/img/poiesis.webp" alt="Poiesis Bookings" loading="lazy" decoding="async" width="${dimensoes('assets/img/poiesis.webp')[0]}" height="${dimensoes('assets/img/poiesis.webp')[1]}"></p>
  <div class="rodape-fim">
    <p>${esc(L.rodape.direitos)}</p>
    <p class="rodape-ass">${esc(L.rodape.feito)} <a class="link-amplitude" href="https://amplitudelab.github.io/lab/" target="_blank" rel="noopener">Amplitude Lab</a></p>
  </div>
</footer>

<dialog class="player" id="player" aria-labelledby="player-t">
  <div class="player-cab">
    <p class="player-titulo" id="player-t">${esc(L.ao_vivo.player_titulo)}</p>
    <button class="player-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  </div>
  <div class="player-palco"></div>
</dialog>

<dialog class="lente" id="lente" aria-label="${esc(L.galeria.titulo)}">
  <button class="lente-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  <button class="lente-ir lente-ir--ant" type="button" aria-label="${esc(L.ui.anterior)}">${ICONE.seta}</button>
  <figure class="lente-figura"><img class="lente-img" src="data:," alt=""><figcaption class="lente-legenda"></figcaption></figure>
  <button class="lente-ir lente-ir--prox" type="button" aria-label="${esc(L.ui.proxima)}">${ICONE.seta}</button>
</dialog>

<audio id="audio" preload="none" data-src="${R}${som.audio}" data-entrada="${som.entrada}" data-drop="${som.drop}" data-bpm="${som.bpm}" data-fase="${som.fase}" data-loop-ini="${som.loop_ini}" data-loop-fim="${som.loop_fim}"></audio>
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
