#!/usr/bin/env node
// Gera as três versões do site a partir de dados.json, onda.json, fotos.json e locales/:
//   mhavck/index.html (polonês), en/index.html e pt/index.html, mais css/gerado.css, sitemap.xml e robots.txt.
// Rode sempre que mudar dados, textos, o logo (brand/desenho.js) ou este arquivo:  node mhavck/gerar.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = __dirname, le = (f) => fs.readFileSync(path.join(R, f), 'utf8'), J = (f) => JSON.parse(le(f));
const D = J('dados.json'), ONDA = J('onda.json'), FOTOS = J('fotos.json');
const { LETRAS, ORBITA, CAIXA } = require('./brand/desenho.js');
const LS = ['pl', 'en', 'pt'].map((l) => ({ id: l, ...J(`locales/${l}.json`) }));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const IDIOMA = le('js/idioma.js').trim();
const HASH = crypto.createHash('sha256').update(IDIOMA, 'utf8').digest('base64');
const V = crypto.createHash('sha1').update(le('css/site.css') + le('js/app.js') + le('js/globo.js') + le('js/orbitas.js') + JSON.stringify(D)).digest('hex').slice(0, 8);
const dois = (n) => String(n).padStart(2, '0');
const P = D.projeto, TOT = P.ate - P.de;

const paths = (o) => Object.values(o).map((d) => `<path d="${d}"/>`).join('');
const simbolos = `<svg class="oculto" aria-hidden="true"><symbol id="l-primary" viewBox="${CAIXA.primary.join(' ')}">${paths({ ...LETRAS, ...ORBITA })}</symbol><symbol id="l-core" viewBox="${CAIXA.core.join(' ')}">${paths(LETRAS)}</symbol><symbol id="l-mono" viewBox="${CAIXA.monogram.join(' ')}">${paths({ M: LETRAS.M })}</symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></symbol><symbol id="i-pausa" viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.6"/></symbol><symbol id="i-seta" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></symbol></svg>`;
const usa = (id, cls = '', rot = '') => `<svg class="${cls}" ${rot ? `role="img" aria-label="${esc(rot)}"` : 'aria-hidden="true"'}><use href="#${id}"/></svg>`;

const foto = (b, n, alt, sizes, extra = '') => {
  const [w, h] = FOTOS[n], p = Math.round(900 * Math.min(1, w / h));
  return `<img src="${b}assets/img/fotos/${n}-p.webp" srcset="${b}assets/img/fotos/${n}-p.webp ${p}w, ${b}assets/img/fotos/${n}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"${extra}>`;
};
// a energia da faixa vira uma linha só, como o eixo do logo: engrossa onde a música cresce
const onda = () => {
  const n = ONDA.length, f = (s) => ONDA.map((e, i) => `${((i + 0.5) / n * 1000).toFixed(1)} ${(20 + s * (0.6 + e * 17)).toFixed(1)}`);
  return `M0 20L${f(-1).join('L')}L1000 20L${f(1).reverse().join('L')}Z`;
};
const arranjo = (L) => {
  const X = (b) => ((b - P.de) / TOT * 1000).toFixed(1), h = 26;
  return `<svg class="arr__svg" viewBox="0 0 1000 ${P.pistas.length * h}" preserveAspectRatio="none" aria-hidden="true">
${Array.from({ length: Math.floor(TOT / 4) + 1 }, (_, i) => `<path class="arr__grade" d="M${X(P.de + i * 4)} 0V${P.pistas.length * h}"/>`).join('')}
${P.pistas.map(([, cs], i) => cs.map(([a, z]) => `<rect class="clip" data-a="${a}" data-z="${z}" x="${X(a)}" y="${i * h + 3}" width="${(X(z) - X(a)).toFixed(1)}" height="${h - 6}"/>`).join('')).join('\n')}</svg>`;
};

function pagina(L) {
  const b = L.dir ? '../' : '', url = D.site.url + L.dir, T = L;
  const alt = LS.map((o) => `<link rel="alternate" hreflang="${o.lang}" href="${D.site.url}${o.dir}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${D.site.url}en/">`;
  const linguas = LS.map((o) => `<a href="${b}${o.dir || './'}" data-lingua="${o.id}" lang="${o.lang}" hreflang="${o.lang}"${o.id === L.id ? ' aria-current="page"' : ''}>${o.id.toUpperCase()}</a>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'MusicGroup', name: 'MHAVCK', url, genre: ['Melodic Techno', 'Afro House', 'Progressive House', 'Tech House'], sameAs: D.redes.map((r) => r[1]) };
  return `<!DOCTYPE html>
<html lang="${L.lang}" data-idioma="${L.id}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'sha256-${HASH}'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com; base-uri 'none'; form-action 'none'">
<script>${IDIOMA}</script>
<title>${esc(T.titulo)}</title>
<meta name="description" content="${esc(T.descricao)}">
${D.site.indexar ? '' : '<meta name="robots" content="noindex">\n'}<meta name="theme-color" content="#050505">
<link rel="canonical" href="${url}">
${alt}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(T.titulo)}"><meta property="og:description" content="${esc(T.descricao)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${D.site.url}assets/img/compartilhar.jpg"><meta property="og:locale" content="${T.og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${b}assets/img/icone.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${b}assets/img/icone-180.png">
<link rel="preload" href="${b}fonts/Sora-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${b}css/site.css?v=${V}"><link rel="stylesheet" href="${b}css/gerado.css?v=${V}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="module" src="${b}js/app.js?v=${V}"></script>
</head>
<body data-base="${b}">
${simbolos}
<a class="pular" href="#sobre">${esc(T.pular)}</a>
<header class="topo">
  <a class="topo__logo" href="#inicio" aria-label="MHAVCK">${usa('l-core')}</a>
  <nav class="topo__nav" aria-label="MHAVCK">${Object.entries(T.nav).map(([k, v]) => `<a href="#${k}">${esc(v)}</a>`).join('')}</nav>
  <div class="topo__linguas" role="group" aria-label="${esc(T.idiomas)}">${linguas}</div>
</header>
<main>
<section class="hero" id="inicio">
  <picture class="hero__capa"><source media="(max-aspect-ratio: 1/1)" srcset="${b}assets/img/palco-v.webp"><img src="${b}assets/img/palco.webp" alt="" width="1920" height="1080"></picture>
  <video class="hero__video" muted playsinline preload="none" tabindex="-1" aria-hidden="true" data-deitado="${b}assets/video/palco.mp4" data-pe="${b}assets/video/palco-v.mp4"></video>
  <h1 class="hero__logo">${usa('l-primary', 'hero__marca', 'MHAVCK')}</h1>
  <div class="hero__pe">
    <p class="hero__sub">${esc(T.hero.sub)}</p>
    <button class="botao" type="button" data-acao="drop" aria-label="${esc(T.hero.somAria)}">${usa('i-play')}<span>${esc(T.hero.som)}</span></button>
  </div>
</section>

<section class="sobre" id="sobre">
  <div class="sobre__foto luz" data-acende>${foto(b, 'ciano', T.sobre.alt, '100vw')}</div>
  <div class="sobre__texto">
    <h2>${esc(T.sobre.frase)}</h2>
    ${T.sobre.texto.map((p) => `<p>${esc(p)}</p>`).join('\n    ')}
    <p>${esc(T.sobre.generos)}</p>
  </div>
</section>

<section class="estudio" id="estudio">
  <canvas class="orbitas" aria-hidden="true"></canvas>
  <div class="estudio__topo">
    <div><h2>${esc(T.estudio.titulo)}</h2><p>${esc(T.estudio.texto)}</p>
      <div class="linha-botoes"><button class="botao" type="button" data-acao="tocar">${usa('i-play')}<span>${esc(T.estudio.tocar)}</span></button><button class="botao botao--fio" type="button" data-acao="drop-aqui">${esc(T.estudio.drop)}</button></div></div>
    <figure class="cam"><video muted playsinline preload="none" poster="${b}assets/img/estudio.webp" data-src="${b}assets/video/estudio.mp4" width="590" height="332" tabindex="-1" aria-label="${esc(T.estudio.cam)}"></video></figure>
  </div>
  <div class="arr">
    <div class="arr__regua"><span>${esc(T.estudio.marcos[0])}</span><span class="arr__drop">${esc(T.estudio.marcos[1])}</span></div>
    <ul class="arr__nomes" aria-hidden="true">${P.pistas.map(([n]) => `<li>${esc(n)}</li>`).join('')}</ul>
    <div class="arr__campo" data-campo title="${esc(T.estudio.aria)}">${arranjo(L)}<i class="arr__cursor"></i></div>
  </div>
  <p class="arr__dados"><b>${esc(P.nome)}</b> ${P.bpm} BPM, ${P.tom}</p>
</section>

<section class="globo" id="globo">
  <canvas class="globo__tela" role="img" aria-label="${esc(T.globo.aria)}" data-video="${b}assets/video/globo.mp4" data-video-m="${b}assets/video/globo-m.mp4"></canvas>
  <div class="globo__texto"><h2>${esc(T.globo.titulo)}</h2><p>${esc(T.globo.texto)}</p></div>
  <ul class="tira" aria-label="${esc(T.globo.lista)}">${Array.from({ length: D.clipes }, (_, i) => `<li><button type="button" data-clipe="${i + 1}" aria-label="${esc(T.globo.video)} ${i + 1}"><img src="${b}assets/img/quadros/${dois(i + 1)}.webp" alt="" width="270" height="480" loading="lazy" decoding="async"></button></li>`).join('')}</ul>
</section>

<section class="luzes" id="luz">
  <h2>${esc(T.luz.titulo)}</h2>
  <div class="gelatinas">${D.luzes.map((n, i) => `<button type="button" class="gel gel--${n}" aria-pressed="${i === 2}" aria-label="${esc(T.luz.acender)}: ${esc(T.luz.cores[n])}">${foto(b, n, '', '(max-width: 760px) 100vw, 60vw')}<span>${esc(T.luz.cores[n])}</span></button>`).join('')}</div>
  <div class="galeria">${D.galeria.map((n) => `<button type="button" class="g g-${n}" data-foto="${b}assets/img/fotos/${n}.webp" aria-label="${esc(T.luz.ampliar)}">${foto(b, n, T.luz.foto, '(max-width: 760px) 50vw, 30vw')}</button>`).join('')}<i class="galeria__fim"></i></div>
  <p class="credito">${esc(T.luz.credito)} <a href="https://www.instagram.com/luansloboda/" target="_blank" rel="noopener">@luansloboda</a></p>
</section>

<section class="faixas" id="faixas">
  <h2>${esc(T.faixas.titulo)}</h2>
  <ul class="discos">${D.faixas.map((f) => `<li><button type="button" data-yt="${f.yt}" data-nome="${esc(f.nome)}"><span class="discos__nome">${esc(f.nome)}</span><span class="discos__info">${esc([f.selo, f.dur].filter(Boolean).join(', '))}</span>${usa('i-play', 'discos__play')}</button></li>`).join('')}
    <li class="discos__breve"><span class="discos__nome">Valiryan</span><span class="discos__info">${esc(T.faixas.breve)}</span></li></ul>
  <div class="redes"><p>${esc(T.faixas.onde)}</p>${D.redes.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>
</section>

<section class="booking" id="booking">
  <canvas class="orbitas" aria-hidden="true"></canvas>
  <div class="booking__texto"><h2>${esc(T.booking.titulo)}</h2><p>${esc(T.booking.texto)}</p>
    <p class="booking__contato"><a href="mailto:${D.contato.email}">${D.contato.email}</a><a href="https://wa.me/${D.contato.whatsapp}" target="_blank" rel="noopener">${D.contato.whatsappMostra}</a><a href="${b}assets/press/mhavck-presskit-2025.pdf" download>${esc(T.booking.presskit)}</a></p></div>
  <form novalidate data-email="${D.contato.email}" data-whats="${D.contato.whatsapp}" data-ola="${esc(T.booking.ola)}" data-assunto="${esc(T.booking.assunto)}" data-falta="${esc(T.booking.falta)}">
    ${[['nome', 'text', 'name'], ['evento', 'text', 'organization'], ['cidade', 'text', 'off'], ['data', 'date', 'off']].map(([k, t, a]) => `<label><span>${esc(T.booking[k])}</span><input type="${t}" name="${k}" autocomplete="${a}" required maxlength="120"></label>`).join('\n    ')}
    <label class="larga"><span>${esc(T.booking.msg)}</span><textarea name="msg" rows="3" maxlength="900"></textarea></label>
    <div class="linha-botoes larga"><button class="botao" type="submit" value="email">${esc(T.booking.email)}</button><button class="botao botao--fio" type="submit" value="whats">${esc(T.booking.whats)}</button></div>
  </form>
</section>
</main>
<footer class="rodape">
  <a href="#inicio" class="rodape__logo" aria-label="${esc(T.rodape.topo)}">${usa('l-primary')}</a>
  <nav aria-label="${esc(T.idiomasNav || "MHAVCK")}">${Object.entries(T.nav).map(([k, v]) => `<a href="#${k}">${esc(v)}</a>`).join('')}</nav>
  <p>${esc(T.rodape.feito)} <a class="link-amplitude" href="https://amplitudelab.github.io/lab/" target="_blank" rel="noopener">Amplitude Lab</a></p>
</footer>
<div class="player" data-tocar="${esc(T.player.tocar)}" data-pausar="${esc(T.player.pausar)}">
  <button type="button" class="player__botao" data-acao="tocar" aria-label="${esc(T.player.tocar)}">${usa('i-play', 'ic-play')}${usa('i-pausa', 'ic-pausa')}</button>
  <p class="player__nome">${esc(P.nome)} <span>${esc(T.player.inedita)}</span></p>
  <div class="player__onda"><svg viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="corte"><rect class="player__corte" width="1000" height="40"/></clipPath></defs><path class="player__fundo" d="${onda()}"/><path class="player__cheio" clip-path="url(#corte)" d="${onda()}"/></svg>
    <input type="range" min="0" max="1000" value="0" step="1" aria-label="${esc(T.player.posicao)}"></div>
</div>
<audio preload="none" src="${b}assets/audio/1st-2027.m4a" loop></audio>
<dialog class="visor" aria-label="${esc(T.globo.video)}"><div class="visor__palco"></div><p class="visor__conta" aria-live="polite"></p>
  <button type="button" class="visor__x" data-visor="x" aria-label="${esc(T.globo.fechar)}">${usa('i-x')}</button><button type="button" class="visor__ant" data-visor="-1" aria-label="${esc(T.globo.ant)}">${usa('i-seta')}</button><button type="button" class="visor__prox" data-visor="1" aria-label="${esc(T.globo.prox)}">${usa('i-seta')}</button></dialog>
</body>
</html>
`;
}
for (const L of LS) { fs.mkdirSync(path.join(R, L.dir), { recursive: true }); fs.writeFileSync(path.join(R, L.dir, 'index.html'), pagina(L)); }
// proporção de cada foto da galeria (a CSP não deixa pôr style no HTML)
fs.writeFileSync(path.join(R, 'css/gerado.css'), '/* gerado por gerar.js */\n' + D.galeria.map((n) => { const [w, h] = FOTOS[n], a = (w / h).toFixed(4); return `.g-${n}{--a:${a}}`; }).join('\n') + `\n.arr__regua .arr__drop{left:${((P.drop - P.de) / TOT * 100).toFixed(3)}%}\n`);
fs.writeFileSync(path.join(R, 'assets/img/icone.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="270 132 384 384"><rect x="270" y="132" width="384" height="384" fill="#050505"/><path fill="#F1F0EC" d="${LETRAS.M}"/></svg>`);
fs.writeFileSync(path.join(R, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${LS.map((l) => `<url><loc>${D.site.url}${l.dir}</loc></url>`).join('')}</urlset>\n`);
fs.writeFileSync(path.join(R, 'robots.txt'), D.site.indexar ? `User-agent: *\nAllow: /\nSitemap: ${D.site.url}sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
console.log('gerado', V);
