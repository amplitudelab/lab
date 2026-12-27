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
// Fita de lâmpadas que corre entre as atrações.
const FAIXA_LUZ = (txt) => `<div class="faixa-luz" aria-hidden="true"><div class="faixa-luz-trilho"><span>${esc((txt + '  ★  ').repeat(10))}</span><span>${esc((txt + '  ★  ').repeat(10))}</span></div></div>`;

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
  const media = (i) => { let s = 0, n = 0; for (let k = -2; k <= 2; k++) { const v = ONDA[i + k]; if (v !== undefined) { s += v * (3 - Math.abs(k)); n += 3 - Math.abs(k); } } return s / n; };
  const ys = ONDA.map((v, i) => +(40 + Math.pow(media(i), 1.6) * (MH - 80)).toFixed(1));
  let trilho = `M0 ${ys[0]}`;
  for (let i = 1; i < ys.length; i++) { const x0 = (i - 1) * 10, x1 = i * 10; trilho += ` C${x0 + 5} ${ys[i - 1]} ${x1 - 5} ${ys[i]} ${x1} ${ys[i]}`; }
  const dormentes = ys.map((y, i) => i % 2 ? '' : `<line x1="${i * 10}" y1="${y}" x2="${i * 10}" y2="${MH}"/>`).join('');
  const quedas = fx.drops.map((t, i) => {
    const x = ((t / fx.duracao) * 100).toFixed(2);
    return `<button class="queda" type="button" data-ir="${t}" data-x="${x}" aria-label="${esc(L.montanha.queda)} ${i + 1} · ${mmss(t)}"><span class="queda-n">${i + 1}</span><span class="queda-txt">${esc(L.montanha.queda)} · ${mmss(t)}</span></button>`;
  }).join('');

  const frases = L.apresentador.frases.map((f, i) => `<p class="frase" data-f="${i}">${f.split(' ').map((w) => `<span class="palavra">${esc(w)}</span>`).join(' ')}</p>`).join('\n          ');
  const estilos = D.estilos.map((e) => `<li class="notranslate" translate="no">${esc(e)}</li>`).join('');

  // Fotos: os três cartazes lado a lado, cada um inclinado para um lado.
  const fotosCartaz = D.fotos.galeria.map((id, k) => `
        <figure class="foto" data-k="${k}">
          ${img(R, foto(id), L.fotos[id], 'foto-img', '(min-width: 900px) 30vw, 86vw')}
        </figure>`).join('');

  // Cidades: um ingresso por cidade da bio.
  const cidades = D.cidades.map((c, i) => `<li class="cidade" data-k="${i}"><span class="cidade-n">${dois(i + 1)}</span><span class="cidade-nome notranslate" translate="no">${esc(c)}</span><span class="cidade-uf">${esc(L.cidades.estado)}</span></li>`).join('');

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

  // Fundo vivo: os vídeos das noites passam, um atrás do outro, atrás da página inteira.
  const fundoVivo = D.trem.filter((v) => existe(v.loop)).map((v) => `${R}${v.loop}|${R}${v.loop_m}`).join(',');

  const vagoes = D.trem.filter((v) => existe(v.loop)).map((v, i) => {
    const titulo = L.trem.filmes[v.id];
    const dur = v.duracao < 60 ? v.duracao + ' ' + L.ui.s : Math.floor(v.duracao / 60) + ' ' + L.ui.min + ' ' + dois(v.duracao % 60) + ' ' + L.ui.s;
    return `
        <article class="vagao" data-k="${i}" aria-labelledby="vagao-t-${v.id}">
          <div class="vagao-janela">
            <video class="vagao-video" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" poster="${R}${v.capa}" data-src="${R}${v.loop}" data-src-m="${R}${v.loop_m}"></video>
          </div>
          <div class="vagao-placa">
            <p class="vagao-n">${dois(i + 1)} / ${dois(D.trem.length)}</p>
            <h3 class="vagao-titulo" id="vagao-t-${v.id}">${esc(titulo)}</h3>
            ${v.filme && existe(v.filme) ? `<button class="botao botao--neon" type="button" data-filme="${R}${v.filme}" data-capa="${R}${v.capa}" data-titulo="${esc(titulo)}">${ICONE.play}<span>${esc(L.ui.assistir)} · ${esc(dur)}</span></button>` : ''}
          </div>
        </article>`;
  }).join('');

  const contatos = [
    contato.email && `<a class="botao botao--acido" href="mailto:${esc(contato.email)}">${esc(contato.email)}${ICONE.seta}</a>`,
    contato.whatsapp && `<a class="botao botao--acido" href="https://wa.me/${esc(contato.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp${ICONE.seta}</a>`,
    contato.instagram_dm && `<a class="botao botao--acido" href="${esc(contato.instagram_dm)}" target="_blank" rel="noopener">Instagram${ICONE.seta}</a>`,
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
    'frame-src https://w.soundcloud.com',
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
<meta name="theme-color" content="#0b0a0d">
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
<link rel="preload" href="${R}fonts/Bungee-Regular.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="${R}css/site.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="pular sr-foco" href="#conteudo">${esc(L.ui.pular_conteudo)}</a>

<div class="entrada" id="entrada" hidden role="dialog" aria-modal="true" aria-labelledby="entrada-t">
  <div class="entrada-raios" aria-hidden="true"></div>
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
    <button class="entrada-botao" type="button" data-entrar="som"><span class="entrada-botao-txt">${esc(L.entrada.botao)}</span><span class="entrada-botao-sub">${esc(L.entrada.botao_sub)}</span></button>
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
  <a class="topo-marca" href="#picadeiro" aria-label="Catzz · ${esc(L.ui.topo)}"><img src="${R}assets/img/logo-m.webp" width="${dimensoes('assets/img/logo-m.webp')[0]}" height="${dimensoes('assets/img/logo-m.webp')[1]}" alt=""></a>
  <nav class="topo-nav" id="menu" aria-label="${esc(L.ui.nav_aria)}">
    <ul>
      <li><a href="#montanha">${esc(L.nav.montanha)}</a></li>
      <li><a href="#apresentador">${esc(L.nav.apresentador)}</a></li>
      <li><a href="#soundcloud">${esc(L.nav.faixas)}</a></li>
      <li><a href="#cidades">${esc(L.nav.cidades)}</a></li>
      <li><a href="#trem">${esc(L.nav.trem)}</a></li>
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
    <div class="cena" aria-hidden="true">
      <picture><source media="(max-width: 899px)" srcset="${R}${D.midia.picadeiro_capa_m}" width="720" height="1280"><img class="cena-capa" src="${R}${D.midia.picadeiro_capa}" width="1920" height="1080" alt="" fetchpriority="high" decoding="async"></picture>
      <video class="cena-video" muted loop playsinline preload="none" tabindex="-1" data-src="${R}${D.midia.picadeiro}" data-src-m="${R}${D.midia.picadeiro_m}"></video>
    </div>
    <div class="picadeiro-corpo">
      <p class="rotulo">${esc(L.inicio.rotulo)}</p>
      <h1 class="picadeiro-titulo" id="picadeiro-t"><span class="sr">Catzz</span>${logoImg(R, 'picadeiro-logo', '(max-width: 899px) 90vw, 54vw', ' alt="" fetchpriority="high"')}</h1>
      <p class="picadeiro-linhas"><span>${esc(L.inicio.linha1)}</span><span>${esc(L.inicio.linha2)}</span></p>
      <div class="acoes">
        <a class="botao botao--acido" href="#montanha">${esc(L.inicio.ouvir)}${ICONE.seta}</a>
        <a class="botao botao--linha" href="#booking">${esc(L.inicio.booking)}</a>
      </div>
      <p class="picadeiro-agora"><span class="so-com-som">${esc(L.inicio.agora)}</span><span class="so-sem-som">${esc(L.inicio.agora_mudo)}</span></p>
    </div>
    <p class="picadeiro-rolar" aria-hidden="true">${esc(L.inicio.rolar)}</p>
  </section>

  ${FAIXA_LUZ("LET'S HARD DANCE!!")}

  <section class="montanha" id="montanha" aria-labelledby="montanha-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.montanha.rotulo)}</p>
      <h2 class="montanha-titulo notranslate" id="montanha-t" translate="no">${esc(L.montanha.titulo)}</h2>
      <p class="secao-intro"><span class="so-com-som">${esc(L.montanha.texto)}</span><span class="so-sem-som">${esc(L.montanha.texto_mudo)}</span></p>
    </header>
    <div class="montanha-palco" data-duracao="${fx.duracao}" data-ys="${ys.join(',')}" data-mw="${MW}" data-mh="${MH}">
      <div class="montanha-rolo">
        <svg class="montanha-svg" viewBox="0 0 ${MW} ${MH}" preserveAspectRatio="none" aria-hidden="true">
          <g class="dormentes">${dormentes}</g>
          <path class="trilho trilho--fundo" d="${trilho}"/>
          <path class="trilho trilho--luz" d="${trilho}" pathLength="1000"/>
        </svg>
        <span class="carrinho" aria-hidden="true"><img src="${R}assets/img/mao.webp" width="200" height="150" alt=""></span>
        ${quedas}
      </div>
    </div>
    <div class="montanha-controles">
      <button class="montanha-play" type="button" aria-label="${esc(L.ui.tocar)} · ${esc(fx.titulo)}" data-tocar="${esc(L.ui.tocar)} · ${esc(fx.titulo)}" data-pausar="${esc(L.ui.pausar)} · ${esc(fx.titulo)}">${ICONE.play}${ICONE.pausa}</button>
      <p class="montanha-tempo"><span class="montanha-agora">0:00</span> / ${mmss(fx.duracao)}</p>
      <p class="montanha-bpm"><b>${fx.bpm}</b> ${esc(L.montanha.bpm)}</p>
      <p class="nota">${esc(L.montanha.dica)}</p>
      ${fx.soundcloud ? `<a class="montanha-sc" href="${esc(fx.soundcloud)}" target="_blank" rel="noopener">${esc(L.soundcloud.abrir)}${ICONE.seta}</a>` : ''}
    </div>
  </section>

  <section class="apresentador" id="apresentador" data-cena="apresentador" aria-labelledby="apresentador-t">
    <div class="palco">
      <div class="raios raios--lento" aria-hidden="true"></div>
      <figure class="cartaz">
        <p class="cartaz-hoje" aria-hidden="true">${esc(L.apresentador.cartaz_hoje)}</p>
        <div class="cartaz-foto">${img(R, foto(D.fotos.cartaz), L.fotos[D.fotos.cartaz], 'cartaz-img', '(min-width: 900px) 30vw, 70vw')}</div>
        <figcaption class="cartaz-sub">${esc(L.apresentador.cartaz_sub)}</figcaption>
      </figure>
      <div class="apresentador-corpo">
        <header class="secao-cab">
          <p class="rotulo">${esc(L.apresentador.rotulo)}</p>
          <h2 class="secao-titulo" id="apresentador-t">${esc(L.apresentador.titulo)}</h2>
        </header>
        <div class="frases">
          ${frases}
        </div>
        <p class="apresentador-fecho">${esc(L.apresentador.fecho)}</p>
        <p class="rotulo apresentador-estilos-t">${esc(L.apresentador.estilos)}</p>
        <ul class="estilos">${estilos}</ul>
      </div>
    </div>
  </section>

  <section class="soundcloud" id="soundcloud" aria-labelledby="soundcloud-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.soundcloud.rotulo)}</p>
      <h2 class="secao-titulo" id="soundcloud-t">${esc(L.soundcloud.titulo)}</h2>
      <p class="secao-intro">${esc(L.soundcloud.texto)}</p>
    </header>
    <div class="sc-grade">
      <article class="sc-destaque">
        <p class="rotulo">${esc(L.soundcloud.lancamento)} · ${esc(mesAno(fx.lancada.slice(0, 7)))}</p>
        <h3 class="sc-destaque-titulo notranslate" translate="no">${esc(fx.titulo)}</h3>
        <p class="sc-destaque-texto">${esc(L.soundcloud.destaque)}</p>
        <div class="acoes">
          <button class="botao botao--acido" type="button" data-soundcloud="${esc(fx.soundcloud)}" data-titulo="${esc(fx.titulo)}">${ICONE.play}<span>${esc(L.soundcloud.ouvir_aqui)}</span></button>
          <a class="botao botao--linha" href="${esc(fx.soundcloud)}" target="_blank" rel="noopener">${esc(L.soundcloud.abrir)}${ICONE.seta}</a>
        </div>
        <p class="nota">${esc(L.soundcloud.aviso)}</p>
        <div class="sc-caixa" hidden></div>
      </article>
      <div class="sc-lista-caixa">
        <h3 class="sub-titulo">${esc(L.soundcloud.lista)}</h3>
        <ol class="sc-lista">${faixasSc}
        </ol>
        <a class="botao botao--neon sc-perfil" href="${esc(D.soundcloud.perfil)}" target="_blank" rel="noopener">${esc(L.soundcloud.perfil)}${ICONE.seta}</a>
      </div>
    </div>
  </section>

  ${FAIXA_LUZ('DARK CARNIVAL')}

  <section class="fotos" id="fotos" aria-label="${esc(L.fotos_secao.rotulo)}">
    <div class="fotos-grade">${fotosCartaz}
    </div>
  </section>

  <section class="cidades" id="cidades" aria-labelledby="cidades-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.cidades.rotulo)}</p>
      <h2 class="secao-titulo" id="cidades-t">${esc(L.cidades.titulo)}</h2>
      <p class="secao-intro">${esc(L.cidades.texto)}</p>
    </header>
    <ol class="cidades-lista">${cidades}<li class="cidade cidade--vaga"><a href="#booking"><span class="cidade-n">${dois(D.cidades.length + 1)}</span><span class="cidade-nome">${esc(L.cidades.vaga)}</span></a></li></ol>
  </section>


  <section class="trem" id="trem" aria-labelledby="trem-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.trem.rotulo)}</p>
      <h2 class="secao-titulo" id="trem-t">${esc(L.trem.titulo)}</h2>
    </header>
    <div class="trem-tunel" data-cena="trem">
      <div class="trem-palco">
        <p class="trem-dica" aria-hidden="true">${esc(L.trem.dica)}</p>
        <div class="trem-trilho">${vagoes}
        </div>
      </div>
    </div>
  </section>

  <section class="letreiro" id="letreiro" aria-label="${esc(L.letreiro.frase)}">
    <p class="letreiro-frase" aria-hidden="true">${letreiro}</p>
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
        <button class="botao botao--acido" type="submit">${esc(L.booking.enviar)}${ICONE.seta}</button>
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
  ${FAIXA_LUZ("LET'S HARD DANCE!!")}
  ${logoImg(R, 'rodape-logo', '(max-width: 700px) 80vw, 560px', ` alt="Catzz" loading="lazy" decoding="async"`)}
  ${redes ? `<ul class="rodape-redes">${redes}</ul>` : ''}
  <div class="rodape-fim">
    <p>${esc(L.rodape.direitos)}</p>
    <p class="rodape-ass">${esc(L.rodape.feito)} <a class="link-amplitude" href="https://amplitudelab.github.io/lab/" target="_blank" rel="noopener">Amplitude Lab</a></p>
  </div>
</footer>

<dialog class="player" id="player" aria-labelledby="player-t">
  <div class="player-cab">
    <p class="player-titulo" id="player-t">${esc(L.trem.player_titulo)}</p>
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
