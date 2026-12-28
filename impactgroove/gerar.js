#!/usr/bin/env node
// Gera as duas versões do site do Impact Groove a partir de dados.json, onda.json e locales/*.json:
//   impactgroove/index.html (português) e impactgroove/en/index.html (inglês),
//   mais sitemap.xml e robots.txt.
// Rode de novo sempre que mudar dados, textos ou este arquivo:  node impactgroove/gerar.js
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = __dirname;
const D = JSON.parse(fs.readFileSync(path.join(RAIZ, 'dados.json'), 'utf8'));
const ONDA = JSON.parse(fs.readFileSync(path.join(RAIZ, D.destaque.onda), 'utf8'));
// O script de idioma roda antes de tudo: vai embutido no <head> e a CSP libera só o hash dele.
const IDIOMA_JS = fs.readFileSync(path.join(RAIZ, 'js/idioma.js'), 'utf8').trim();
const IDIOMA_HASH = crypto.createHash('sha256').update(IDIOMA_JS, 'utf8').digest('base64');
const IDIOMAS = ['pt-BR', 'en'].map((l) => JSON.parse(fs.readFileSync(path.join(RAIZ, 'locales', l + '.json'), 'utf8')));
const PT = IDIOMAS[0];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Versão pelo conteúdo do arquivo: página nova nunca se junta com CSS ou JS velho do cache.
const versao = (rel) => `${rel}?v=${crypto.createHash('sha256').update(fs.readFileSync(path.join(RAIZ, rel))).digest('hex').slice(0, 8)}`;
// Vídeos com "midia:" moram em outro repositório (amplitudelab/media-impactgroove): o lab não recebe mais nada pesado.
const deFora = (rel) => rel.startsWith('midia:');
const ende = (R, rel) => (deFora(rel) ? D.site.midia + rel.slice(6) : R + rel);
const existe = (rel) => fs.existsSync(path.join(RAIZ, rel));
const tamanho = (rel) => {
  if (!existe(rel)) return '';
  const b = fs.statSync(path.join(RAIZ, rel)).size;
  return b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.round(b / 1024) + ' KB';
};
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const fora = () => 'target="_blank" rel="noopener"';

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
const quadro = (id) => `assets/img/quadros/${id}.webp`;

const ICONE = {
  play: '<svg class="i i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pausa: '<svg class="i i-pausa" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></svg>',
  seta: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  baixar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  fora: '<svg class="i i-fora" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10v10M19 5 6 18" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  fechar: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  fone: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
};
const BARRAS = '<span class="barras" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
// Divisória entre trechos: duas fitas de isolamento que se cruzam e correm com a rolagem.
const FITAS = (txt) => `<div class="fitas" aria-hidden="true"><div class="fita fita--a"><span>${esc((txt + '  ▲  ').repeat(8))}</span></div><div class="fita fita--b"><span>${esc(('IMPACT GROOVE  ▲  ').repeat(10))}</span></div></div>`;

function pagina(L) {
  const R = L.caminho ? '../' : '';
  const url = D.site.base + L.caminho;
  const outro = IDIOMAS.find((x) => x !== L);
  const lanc = D.destaque;
  const contato = D.contato;

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'MusicGroup',
    name: 'Impact Groove',
    url,
    image: D.site.base + 'assets/img/compartilhar-2.jpg',
    logo: D.site.base + 'assets/img/icone-512.png',
    description: L.meta.descricao,
    member: { '@type': 'Person', name: D.artista.pessoa },
    sameAs: D.redes.map((r) => r.url),
    track: { '@type': 'MusicRecording', name: lanc.titulo, datePublished: lanc.data, url: lanc.soundcloud },
  };

  // Onda da faixa: 180 fatias iguais, alturas medidas no áudio.
  const ondaW = ONDA.length * 6;
  const barras = ONDA.map((v, i) => { const h = Math.max(4, Math.round(v * 92)); return `<rect x="${i * 6}" y="${(100 - h) / 2}" width="4" height="${h}" rx="1"/>`; }).join('');
  const marcas = lanc.drops.map((t, i) => {
    const x = ((t / lanc.duracao) * 100).toFixed(2);
    return `<button class="onda-drop" type="button" data-ir="${t}" data-x="${x}" aria-label="${esc(L.lancamento.drop)} ${i + 1} · ${mmss(t)}"><span><i>${esc(L.lancamento.drop)} </i>${i + 1}</span></button>`;
  }).join('');
  let letraN = 0;
  const titulo = lanc.titulo.toUpperCase().split(' ').map((p) => `<span class="lanc-palavra">${p.split('').map((c) => `<span class="letra" data-i="${letraN++}">${esc(c)}</span>`).join('')}</span>`).join(' ');

  const numeros = L.numeros.itens.map((n, i) => `
      <li class="numero" data-n="${i}">
        <span class="numero-estrela" aria-hidden="true"></span>
        <p class="numero-valor"><span class="numero-pre">${esc(n.prefixo)}</span><span class="numero-conta" data-alvo="${n.valor}">${n.valor}</span><span class="numero-suf">${esc(n.sufixo)}</span></p>
        <p class="numero-texto">${esc(n.texto)}</p>
      </li>`).join('');

  const herois = D.fotos.historia.map((f, i) => `
          <figure class="heroi" data-k="${i}" data-fundo="${f.fundo}" data-estrela="${f.estrela}">${img(R, foto(f.id), L.fotos[f.id], 'heroi-img', '(min-width: 900px) 46vw, 92vw')}</figure>`).join('');
  const frases = L.historia.frases.map((f, i) => `<p class="frase" data-f="${i}">${f.split(' ').map((w) => `<span class="palavra">${esc(w)}</span>`).join(' ')}</p>`).join('\n          ');

  const noites = D.noites.map((n) => {
    const sub = n.subtitulo_id ? L.live[n.subtitulo_id] : '';
    const meta = [n.lugar, n.ano, sub, n.duracao ? (n.duracao < 60 ? n.duracao + ' ' + L.live.s : Math.round(n.duracao / 60) + ' ' + L.live.min) : '', n.credito ? `${L.live.filmado_por} ${n.credito}` : ''].filter(Boolean).join(' · ');
    const nome = n.titulo;
    const video = `<video class="noite-video" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" poster="${R}${n.capa}" data-src="${ende(R, n.loop)}" data-src-m="${ende(R, n.loop_m)}"></video>`;
    return `
        <article class="noite" id="noite-${n.id}" aria-labelledby="noite-t-${n.id}">
          ${n.filme && (deFora(n.filme) || existe(n.filme)) ? `<button class="noite-midia noite-abrir" type="button" aria-label="${esc(L.live.assistir)} · ${esc(nome)}" data-filme="${ende(R, n.filme)}" data-capa="${R}${n.capa}" data-formato="${n.formato}" data-titulo="${esc(nome)}">${video}<span class="noite-play">${ICONE.play}</span></button>` : `<div class="noite-midia">${video}</div>`}
          <h3 class="noite-titulo" id="noite-t-${n.id}">${esc(nome)}</h3>
          <p class="noite-meta">${esc(meta)}</p>
        </article>`;
  }).join('');

  const retratos = D.fotos.retratos.map((r, i) => `
        <figure class="retrato" data-r="${i}" data-fundo="${r.fundo}" data-tinta="${r.tinta}">
          <span class="retrato-som" aria-hidden="true">${esc(r.som)}</span>
          ${img(R, foto(r.id), L.fotos[r.id], 'retrato-img', '(min-width: 900px) 46vw, 92vw')}
          <figcaption class="retrato-n">${String(i + 1).padStart(2, '0')} / ${String(D.fotos.retratos.length).padStart(2, '0')}</figcaption>
        </figure>`).join('');

  const todasFotos = Array.from({ length: 15 }, (_, i) => String(i + 1).padStart(2, '0'));
  const pecasParede = [];
  // Intercala as fotos com os quadros: uma foto a cada dois ou três quadros.
  let q = 0;
  todasFotos.forEach((id, i) => {
    pecasParede.push({ tipo: 'foto', id, alt: L.fotos[id], src: foto(id) });
    const n = i % 2 === 0 ? 2 : 3;
    for (let k = 0; k < n && q < D.quadros.length; k++, q++) {
      const [qid, grupo] = D.quadros[q];
      pecasParede.push({ tipo: 'quadro', id: qid, alt: L.parede.grupos[grupo], src: quadro(qid) });
    }
  });
  while (q < D.quadros.length) { const [qid, grupo] = D.quadros[q++]; pecasParede.push({ tipo: 'quadro', id: qid, alt: L.parede.grupos[grupo], src: quadro(qid) }); }
  const parede = pecasParede.filter((p) => existe(p.src)).map((p, i) => {
    const [w, h] = dimensoes(p.src);
    const forma = h > w * 1.2 ? 'alta' : w > h * 1.2 ? 'larga' : 'quadrada';
    return `<li class="peca peca--${p.tipo} peca--${forma}" data-p="${i}"><button type="button" class="peca-botao" data-cheia="${R}${p.src}" data-w="${w}" data-h="${h}" aria-label="${esc(p.alt)}">${img(R, p.src, p.alt, 'peca-img', '(min-width: 900px) 18vw, 45vw')}</button></li>`;
  }).join('\n        ');

  const faixas = D.faixas.map((f, i) => `
        <li class="faixa-sc"><a href="${esc(f.url)}" ${fora()}>
          <span class="faixa-n">${String(i + 1).padStart(2, '0')}</span>
          <span class="faixa-nome notranslate" translate="no">${esc(f.titulo)}</span>
          <span class="faixa-cred notranslate" translate="no">${esc(f.creditos.replace('set gravado ao vivo', L.musica.notas.set))}</span>
          ${f.nota_id ? `<span class="faixa-nota">${esc(L.musica.notas[f.nota_id])}</span>` : '<span class="faixa-nota"></span>'}
          ${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span>
        </a></li>`).join('');

  const redes = D.redes.map((r) => `<li><a href="${esc(r.url)}" ${fora()}><span class="rede-nome">${esc(r.nome)}</span><span class="rede-rotulo">${esc(r.rotulo)}</span>${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a></li>`).join('\n          ');
  const selos = D.selos.map((s) => `<li class="selo"><img src="${R}${s.img}" width="${dimensoes(s.img)[0]}" height="${dimensoes(s.img)[1]}" alt="${esc(s.nome)}" loading="lazy" decoding="async"><span class="selo-nome notranslate" translate="no">${esc(s.nome)}</span><span class="selo-papel">${esc(L.selos[s.papel_id])}</span></li>`).join('\n        ');

  // Collab de roupa: fotos dele com a peça e, embaixo, as peças com preço. A miniatura leva à loja oficial.
  const C = D.collab;
  const preco = (v) => 'R$ ' + v.toFixed(2).replace('.', ',');
  const collabFotos = C.fotos.map((id) => `<li class="collab-foto">${img(R, `assets/img/collab/${id}.webp`, L.collab.fotos[id], 'collab-img', '(min-width: 900px) 23vw, 46vw')}</li>`).join('\n        ');
  const collabPecas = C.pecas.map((p) => `<li><a class="collab-peca" href="${esc(p.url)}" ${fora()}>
          <span class="collab-mini${p.recorte ? ' collab-mini--recorte' : ''}">${img(R, p.img, '', '', '(min-width: 900px) 200px, 38vw')}</span>
          <span class="collab-dados">
            <span class="collab-nome">${esc(L.collab.pecas[p.id])}</span>
            <span class="collab-preco">${preco(p.preco)}</span>
            <span class="collab-ver">${esc(L.collab.ver)}${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></span>
          </span>
        </a></li>`).join('\n        ');

  const contatos = [
    contato.email && `<a class="botao botao--tinta" href="mailto:${esc(contato.email)}">${esc(contato.email)}${ICONE.seta}</a>`,
    contato.whatsapp && `<a class="botao botao--tinta" href="https://wa.me/${esc(contato.whatsapp.replace(/\D/g, ''))}" ${fora()}>WhatsApp${ICONE.seta}</a>`,
    contato.instagram_dm && `<a class="botao botao--tinta" href="${esc(contato.instagram_dm)}" ${fora()}>${esc(L.booking.instagram)}${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a>`,
  ].filter(Boolean).join('\n          ');
  const canalPrincipal = contato.email ? `mailto:${contato.email}` : contato.whatsapp ? `https://wa.me/${contato.whatsapp.replace(/\D/g, '')}` : contato.instagram_dm;

  // Press kit: o link do artista (press.link) vence; sem ele, baixa o ZIP do site.
  const pressAttr = D.press.link ? `href="${esc(D.press.link)}" ${fora()}` : `href="${R}${D.press.zip}" download`;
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
    `media-src 'self' ${new URL(D.site.midia).origin}`,
    "font-src 'self'",
    "connect-src 'self'",
    'frame-src https://w.soundcloud.com',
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
<meta name="theme-color" content="#0a0a0b">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Impact Groove">
<meta property="og:title" content="${esc(L.meta.titulo)}">
<meta property="og:description" content="${esc(L.meta.descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${L.og_locale}">
<meta property="og:locale:alternate" content="${outro.og_locale}">
<meta property="og:image" content="${D.site.base}assets/img/compartilhar-2.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(L.meta.og_alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${R}assets/img/favicon.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="${R}assets/img/icone-180.png">
<link rel="preload" href="${R}fonts/Archivo-VF.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" as="image" href="${R}assets/img/logo.webp" imagesrcset="${R}assets/img/logo-m.webp 640w, ${R}assets/img/logo.webp 1052w" imagesizes="(max-width: 899px) 86vw, 47vw" fetchpriority="high">
<link rel="stylesheet" href="${R}${versao('css/site.css')}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body data-cor="tinta">
<a class="pular sr-foco" href="#conteudo">${esc(L.ui.pular_conteudo)}</a>

<div class="entrada" id="entrada" hidden role="dialog" aria-modal="true" aria-labelledby="entrada-t">
  <div class="entrada-fitas" aria-hidden="true">${FITAS(L.inicio.fita)}</div>
  <img class="entrada-estrela" src="${R}assets/img/estrela.webp" width="512" height="512" alt="" aria-hidden="true">
  <div class="entrada-corpo">
    <p class="entrada-contagem" aria-hidden="true">${esc(L.entrada.contagem)}</p>
    <h2 class="entrada-titulo" id="entrada-t">${esc(L.entrada.titulo)}</h2>
    <button class="entrada-botao" type="button" data-entrar="som"><span class="entrada-botao-txt">${esc(L.entrada.botao)}</span><span class="entrada-botao-sub">${esc(L.entrada.botao_sub)}</span></button>
    <p class="entrada-fone">${ICONE.fone}<span>${esc(L.entrada.fone)}</span></p>
    <p class="entrada-faixa notranslate" translate="no">${esc(L.entrada.faixa)}</p>
    <button class="entrada-sem-som" type="button" data-entrar="mudo">${esc(L.entrada.sem_som)}</button>
  </div>
</div>

<div class="abertura" id="abertura" hidden data-src="${R}${D.midia.abertura}" data-src-v="${R}${D.midia.abertura_v}">
  <video class="abertura-video" muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
</div>

<header class="topo" id="topo">
  <a class="topo-marca" href="#inicio" aria-label="Impact Groove · ${esc(L.ui.topo)}"><img src="${R}assets/img/logo-m.webp" width="${dimensoes('assets/img/logo-m.webp')[0]}" height="${dimensoes('assets/img/logo-m.webp')[1]}" alt=""></a>
  <nav class="topo-nav" id="menu" aria-label="${esc(L.ui.nav_aria)}">
    <ul>
      <li><a href="#lancamento">${esc(L.nav.lancamento)}</a></li>
      <li><a href="#live">${esc(L.nav.live)}</a></li>
      <li><a href="#retratos">${esc(L.nav.retratos)}</a></li>
      <li><a href="#musica">${esc(L.nav.musica)}</a></li>
      <li><a href="#collab">${esc(L.nav.collab)}</a></li>
      <li><a href="#press">${esc(L.nav.press)}</a></li>
      <li><a class="topo-booking" href="#booking">${esc(L.nav.booking)}</a></li>
    </ul>
  </nav>
  <div class="topo-acoes">
    <button class="som" type="button" aria-pressed="false" aria-label="${esc(L.ui.som_ligar)} · ${esc(lanc.titulo)}" data-ligar="${esc(L.ui.som_ligar)}" data-desligar="${esc(L.ui.som_desligar)}">${BARRAS}<span class="som-texto">${esc(L.ui.som_ligar)}</span></button>
    <div class="idiomas" role="group" aria-label="${esc(L.ui.idioma_aria)}">
      ${IDIOMAS.map((x) => x === L ? `<span class="idioma idioma--atual" aria-current="true" lang="${x.lang}">${x.lang === 'en' ? 'EN' : 'PT'}</span>` : `<a class="idioma" href="${R}${x.caminho}" hreflang="${x.lang}" lang="${x.lang}" data-idioma-para="${x.lang}" aria-label="${x.lang === 'en' ? 'EN · English' : 'PT · Português'}">${x.lang === 'en' ? 'EN' : 'PT'}</a>`).join('<span class="idioma-sep" aria-hidden="true">/</span>')}
    </div>
    <button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu" data-abrir="${esc(L.ui.menu)}" data-fechar="${esc(L.ui.fechar_menu)}"><span class="menu-botao-linhas" aria-hidden="true"></span><span class="sr">${esc(L.ui.menu)}</span></button>
  </div>
</header>

<div class="hud" role="group" aria-label="${esc(L.ui.hud_aria)}">
  <span class="hud-bpm" aria-hidden="true"><i></i><b>${lanc.bpm}</b> ${esc(L.lancamento.bpm)}</span>
  <span class="hud-faixa notranslate" translate="no">${esc(lanc.titulo)}</span>
  <span class="hud-tempo" aria-hidden="true">0:00</span>
  <span class="hud-barra" aria-hidden="true"><i></i></span>
  <button class="hud-som" type="button" data-tocar="${esc(L.ui.som_ligar)}" data-pausar="${esc(L.ui.som_desligar)}"><span class="sr">${esc(L.ui.som_ligar)}</span>${ICONE.pausa}${ICONE.play}</button>
</div>

<main id="conteudo">

  <section class="inicio" id="inicio" data-cor="tinta" aria-labelledby="inicio-t">
    <div class="cena" aria-hidden="true">
      <picture><source media="(max-width: 899px)" srcset="${R}${D.midia.inicio_capa_m}" width="720" height="1280"><img class="cena-capa" src="${R}${D.midia.inicio_capa}" width="1920" height="1080" alt="" fetchpriority="high" decoding="async"></picture>
      <video class="cena-video" muted loop playsinline preload="none" tabindex="-1" data-src="${R}${D.midia.inicio}" data-src-m="${R}${D.midia.inicio_m}"></video>
    </div>
    <div class="inicio-luz" aria-hidden="true"></div>
    <figure class="inicio-figurinha" aria-hidden="true" data-prof="0.6">${img(R, foto(D.fotos.inicio), '', 'figurinha', '(min-width: 900px) 24vw, 40vw')}</figure>
    <div class="inicio-corpo">
      <p class="rotulo">${esc(L.inicio.rotulo)}</p>
      <h1 class="inicio-titulo" id="inicio-t"><span class="sr">Impact Groove</span><img class="inicio-logo" src="${R}assets/img/logo.webp" srcset="${R}assets/img/logo-m.webp 640w, ${R}assets/img/logo.webp 1052w" sizes="(max-width: 899px) 86vw, 47vw" width="${dimensoes('assets/img/logo.webp')[0]}" height="${dimensoes('assets/img/logo.webp')[1]}" alt="" fetchpriority="high"></h1>
      <p class="inicio-linhas"><span>${esc(L.inicio.linha1)}</span><span>${esc(L.inicio.linha2)}</span></p>
      <div class="acoes">
        <a class="botao botao--fogo" href="#lancamento">${esc(L.inicio.lancamento)}${ICONE.seta}</a>
        <a class="botao botao--linha" href="#booking">${esc(L.inicio.booking)}</a>
      </div>
    </div>
    <div class="fita-corrida" aria-hidden="true"><span>${esc((L.inicio.fita + '  ▲  IMPACT GROOVE  ▲  ').repeat(6))}</span></div>
    <p class="inicio-rolar" aria-hidden="true">${esc(L.inicio.rolar)}</p>
  </section>

  ${FITAS(lanc.titulo)}

  <section class="lancamento" id="lancamento" data-cor="acido" aria-labelledby="lanc-t">
    <div class="palco">
      <div class="lanc-fundo" aria-hidden="true">
        <picture><source media="(max-width: 899px)" srcset="${R}${D.midia.viagem_capa_m}" width="720" height="1280"><img class="cena-capa" src="${R}${D.midia.viagem_capa}" width="1600" height="900" alt="" loading="lazy" decoding="async"></picture>
        <video class="cena-video lanc-video" muted loop playsinline preload="none" tabindex="-1" data-src="${R}${D.midia.viagem}" data-src-m="${R}${D.midia.viagem_m}" data-sinc="${lanc.viagem}" data-loop="${lanc.loop_viagem}" data-ritmo="${(lanc.bpm / lanc.bpm_viagem).toFixed(5)}"></video>
      </div>
      <div class="lanc-orbita" aria-hidden="true">
        ${D.fotos.lancamento.map((id, i) => `<figure class="orbita-foto" data-o="${i}">${img(R, foto(id), '', 'figurinha', '(min-width: 900px) 22vw, 40vw')}</figure>`).join('\n        ')}
      </div>
      <div class="lanc-corpo">
        <p class="rotulo lanc-rotulo">${esc(L.lancamento.rotulo)}</p>
        <h2 class="lanc-titulo notranslate" id="lanc-t" translate="no" aria-label="${esc(lanc.titulo)}"><span aria-hidden="true">${titulo}</span></h2>
        <p class="lanc-versao notranslate" translate="no">${esc(lanc.creditos)}</p>
        <div class="lanc-painel">
          <p class="lanc-chamada"><span class="so-com-som">${esc(L.lancamento.chamada)}</span><span class="so-sem-som">${esc(L.lancamento.chamada_mudo)}</span></p>
          <p class="lanc-texto">${esc(L.lancamento.texto)}</p>
          <div class="onda" data-duracao="${lanc.duracao}">
            <p class="onda-titulo">${esc(L.lancamento.onda_titulo)} <span class="onda-bpm">${lanc.bpm} ${esc(L.lancamento.bpm)}</span></p>
            <div class="onda-caixa">
              <button class="onda-play" type="button" aria-label="${esc(L.ui.tocar)} · ${esc(lanc.titulo)}" data-tocar="${esc(L.ui.tocar)} · ${esc(lanc.titulo)}" data-pausar="${esc(L.ui.pausar)} · ${esc(lanc.titulo)}">${ICONE.play}${ICONE.pausa}</button>
              <div class="onda-trilha">
                <svg class="onda-svg" viewBox="0 0 ${ondaW} 100" preserveAspectRatio="none" aria-hidden="true"><g class="onda-fundo">${barras}</g></svg>
                <svg class="onda-svg onda-cheia" viewBox="0 0 ${ondaW} 100" preserveAspectRatio="none" aria-hidden="true"><g>${barras}</g></svg>
                <input class="onda-pos" type="range" min="0" max="${lanc.duracao}" step="0.1" value="0" aria-label="${esc(L.ui.posicao)} · ${esc(lanc.titulo)}" aria-valuetext="0:00">
                ${marcas}
              </div>
              <p class="onda-tempo" aria-hidden="true"><span class="onda-agora">0:00</span> / ${mmss(lanc.duracao)}</p>
            </div>
            <p class="nota">${esc(L.lancamento.onda_nota)}</p>
          </div>
          <div class="acoes">
            <a class="botao botao--fogo" href="${esc(lanc.soundcloud)}" ${fora()}>${esc(L.lancamento.ouvir)}${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a>
            ${lanc.download ? `<a class="botao botao--linha" href="${esc(lanc.download)}" ${fora()}>${ICONE.baixar}${esc(L.lancamento.baixar)}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a>` : ''}
            <button class="botao botao--linha" type="button" data-soundcloud="${esc(lanc.soundcloud)}" data-titulo="${esc(lanc.titulo)}">${ICONE.play}<span>${esc(L.lancamento.player)}</span></button>
          </div>
          <p class="nota">${esc(L.lancamento.player_aviso)}</p>
          <div class="sc-caixa" hidden></div>
        </div>
      </div>
    </div>
  </section>

  <section class="numeros" id="numeros" data-cor="fita" aria-labelledby="numeros-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.numeros.rotulo)}</p>
      <h2 class="secao-titulo" id="numeros-t">${esc(L.numeros.titulo)}</h2>
    </header>
    <ul class="numeros-lista">${numeros}
    </ul>
  </section>

  <section class="historia" id="historia" data-cor="papel" data-filtro="2400" aria-labelledby="historia-t">
    <span class="historia-onda" aria-hidden="true"></span>
    <span class="historia-raios" aria-hidden="true"></span>
    <div class="palco">
      <div class="palco3">
        <span class="palco3-estrela" aria-hidden="true"></span>
        <div class="palco3-fotos">${herois}
        </div>
        <span class="palco3-conta" aria-hidden="true"></span>
        <button class="palco3-troca" type="button" aria-label="${esc(L.historia.trocar)}"></button>
      </div>
      <div class="historia-corpo">
        <header class="secao-cab">
          <p class="rotulo">${esc(L.historia.rotulo)}</p>
          <h2 class="secao-titulo" id="historia-t">${esc(L.historia.titulo)}</h2>
        </header>
        <div class="frases">
          ${frases}
        </div>
        <p class="historia-fecho">${esc(L.historia.fecho)}</p>
      </div>
    </div>
  </section>

  ${FITAS('LIVE')}

  <section class="live" id="live" data-cor="tinta" aria-labelledby="live-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.live.rotulo)}</p>
      <h2 class="secao-titulo" id="live-t">${esc(L.live.titulo)}</h2>
      <p class="secao-intro">${esc(L.live.intro)}</p>
    </header>
    <div class="noites">
${noites}
    </div>
  </section>

  <section class="retratos" id="retratos" data-cor="retrato" aria-labelledby="retratos-t">
    <div class="palco">
      <header class="retratos-cab">
        <p class="rotulo">${esc(L.retratos.rotulo)}</p>
        <h2 class="secao-titulo" id="retratos-t">${esc(L.retratos.titulo)}</h2>
        <p class="nota retratos-dica">${esc(L.retratos.dica)}</p>
      </header>
      <div class="retratos-pilha">${retratos}
      </div>
      <div class="retratos-setas">
        <button class="retratos-ir retratos-ir--ant" type="button" aria-label="${esc(L.ui.anterior)}">${ICONE.seta}</button>
        <button class="retratos-ir retratos-ir--prox" type="button" aria-label="${esc(L.ui.proxima)}">${ICONE.seta}</button>
      </div>
    </div>
  </section>

  <section class="parede" id="parede" data-cor="tinta" aria-labelledby="parede-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.parede.rotulo)}</p>
      <h2 class="secao-titulo" id="parede-t">${esc(L.parede.titulo)}</h2>
      <p class="secao-intro">${esc(L.parede.nota)}</p>
    </header>
    <ul class="parede-grade">
        ${parede}
    </ul>
  </section>

  ${FITAS(L.nav.musica)}

  <section class="musica" id="musica" data-cor="tinta" aria-labelledby="musica-t">
    <video class="musica-groove" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-src="${R}${D.midia.groove}"></video>
    <header class="secao-cab">
      <p class="rotulo">${esc(L.musica.rotulo)}</p>
      <h2 class="secao-titulo" id="musica-t">${esc(L.musica.titulo)}</h2>
    </header>
    <div class="musica-grade">
      <div class="demons">
        <p class="rotulo">Infected Mushroom · remix contest</p>
        <h3 class="demons-titulo notranslate" translate="no">${esc(L.musica.destaque_titulo)}</h3>
        <p>${esc(L.musica.destaque_texto)}</p>
        ${D.demons.soundcloud ? `<button class="botao botao--linha" type="button" data-soundcloud="${esc(D.demons.soundcloud)}" data-titulo="${esc(L.musica.destaque_titulo)}">${ICONE.play}<span>${esc(L.musica.player)}</span></button>
        <p class="nota">${esc(L.musica.player_aviso)}</p>
        <div class="sc-caixa" hidden></div>` : ''}
      </div>
      <div class="faixas">
        <h3 class="sub-titulo">${esc(L.musica.lista_titulo)}</h3>
        <p class="nota">${esc(L.musica.lista_nota)}</p>
        <ol class="faixas-lista">${faixas}
        </ol>
      </div>
    </div>
  </section>

  <section class="collab" id="collab" data-cor="tinta" aria-labelledby="collab-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.collab.rotulo)}</p>
      <h2 class="secao-titulo" id="collab-t">${esc(L.collab.titulo)}</h2>
      <p class="collab-marcas notranslate" translate="no">Impact Groove <span aria-hidden="true">×</span> ${esc(C.marca)}</p>
      <p class="secao-intro">${esc(L.collab.texto)}</p>
    </header>
    <ul class="collab-fotos">
        ${collabFotos}
    </ul>
    <p class="nota collab-dica">${esc(L.collab.dica)}</p>
    <ul class="collab-pecas">
        ${collabPecas}
    </ul>
    <div class="collab-fim">
      <a class="botao botao--fita" href="${esc(C.loja)}" ${fora()}>${esc(L.collab.loja)}${ICONE.fora}<span class="sr">(${esc(L.ui.abrir_nova)})</span></a>
      <p class="nota">${esc(L.collab.nota)}</p>
    </div>
  </section>

  <section class="selos" id="selos" data-cor="fita" aria-labelledby="selos-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.selos.rotulo)}</p>
      <h2 class="secao-titulo" id="selos-t">${esc(L.selos.titulo)}</h2>
    </header>
    <ul class="selos-lista">
        ${selos}
        <li class="selo selo--agencia"><img src="${R}assets/img/m4b-cor.webp" width="${dimensoes('assets/img/m4b-cor.webp')[0]}" height="${dimensoes('assets/img/m4b-cor.webp')[1]}" alt="M4 Bookings" loading="lazy" decoding="async"><span class="selo-nome notranslate" translate="no">M4 Bookings</span><span class="selo-papel">${esc(L.selos.agencia)}</span></li>
    </ul>
  </section>

  <section class="booking" id="booking" data-cor="fogo" aria-labelledby="booking-t">
    <div class="booking-grade">
      <div class="booking-texto">
        <p class="rotulo">${esc(L.booking.rotulo)}</p>
        <h2 class="booking-titulo" id="booking-t">${esc(L.booking.titulo)}</h2>
        <p class="booking-lead">${esc(L.booking.texto)}</p>
        <p class="booking-agencia"><span>${esc(L.booking.agencia)}</span><img src="${R}assets/img/m4b-branco.webp" width="${dimensoes('assets/img/m4b-branco.webp')[0]}" height="${dimensoes('assets/img/m4b-branco.webp')[1]}" alt="M4 Bookings" loading="lazy" decoding="async"></p>
        <div class="acoes">
          ${contatos}
          <a class="botao botao--linha" ${pressAttr}>${esc(D.press.link ? L.press.abrir : L.booking.press)}</a>
        </div>
      </div>
      <form class="pedido" data-canal="${esc(canalPrincipal)}" data-ola="${esc(L.booking.msg_ola)}" data-ok="${esc(L.booking.enviado)}" data-ok-sem-copia="${esc(L.booking.enviado_sem_copia)}" novalidate>
        <h3 class="sub-titulo">${esc(L.booking.form_titulo)}</h3>
        <p class="nota">${esc(L.booking.form_nota)}</p>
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

  <section class="press" id="press" data-cor="papel" data-filtro="3200" aria-labelledby="press-t">
    <header class="secao-cab">
      <p class="rotulo">${esc(L.press.rotulo)}</p>
      <h2 class="secao-titulo" id="press-t">${esc(L.press.titulo)}</h2>
    </header>
    ${D.press.link || existe(D.press.zip) ? `<a class="press-zip" ${pressAttr}>
      <span class="press-zip-texto"><span class="press-zip-titulo">${esc(L.press.zip)}</span><span class="press-zip-inclui">${esc(D.press.link ? L.press.link_inclui : L.press.zip_inclui)}</span></span>
      <span class="press-dados">${D.press.link ? ICONE.fora + esc(L.press.abrir) : `${ICONE.baixar}ZIP · ${tamanho(D.press.zip)}`}</span>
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

<footer class="rodape" data-cor="tinta">
  <div class="rodape-fita" aria-hidden="true"><span>${esc(('3, 2, 1...  ▲  IMPACT GROOVE  ▲  ').repeat(8))}</span></div>
  <img class="rodape-logo" src="${R}assets/img/logo.webp" srcset="${R}assets/img/logo-m.webp 640w, ${R}assets/img/logo.webp 1052w" sizes="(max-width: 700px) 88vw, 560px" alt="Impact Groove" loading="lazy" decoding="async" width="${dimensoes('assets/img/logo.webp')[0]}" height="${dimensoes('assets/img/logo.webp')[1]}">
  <ul class="rodape-redes">
          ${redes}
  </ul>
  <div class="rodape-selos" aria-label="${esc(L.rodape.selos)}">
    ${D.selos.map((s) => `<img src="${R}${s.img}" alt="${esc(s.nome)}" loading="lazy" decoding="async" width="${dimensoes(s.img)[0]}" height="${dimensoes(s.img)[1]}">`).join('\n    ')}
    <img src="${R}assets/img/m4b-branco.webp" alt="M4 Bookings" loading="lazy" decoding="async" width="${dimensoes('assets/img/m4b-branco.webp')[0]}" height="${dimensoes('assets/img/m4b-branco.webp')[1]}">
  </div>
  <div class="rodape-fim">
    <p>${esc(L.rodape.direitos)}</p>
    <button class="movimento" type="button" aria-pressed="false" data-pausar="${esc(L.ui.hud_pausar)}" data-seguir="${esc(L.ui.hud_seguir)}">${esc(L.ui.hud_pausar)}</button>
    <p class="rodape-ass">${esc(L.rodape.feito)} <a class="link-amplitude" href="https://amplitudelab.github.io/lab/" target="_blank" rel="noopener">Amplitude Lab</a></p>
  </div>
</footer>

<dialog class="player" id="player" aria-labelledby="player-t">
  <div class="player-cab">
    <p class="player-titulo" id="player-t">${esc(L.live.player_titulo)}</p>
    <button class="player-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  </div>
  <div class="player-palco"></div>
</dialog>

<dialog class="lente" id="lente" aria-label="${esc(L.parede.titulo)}">
  <button class="lente-fechar" type="button" aria-label="${esc(L.ui.fechar)}">${ICONE.fechar}</button>
  <button class="lente-ir lente-ir--ant" type="button" aria-label="${esc(L.ui.anterior)}">${ICONE.seta}</button>
  <figure class="lente-figura"><img class="lente-img" src="data:," alt=""><figcaption class="lente-legenda"></figcaption></figure>
  <button class="lente-ir lente-ir--prox" type="button" aria-label="${esc(L.ui.proxima)}">${ICONE.seta}</button>
</dialog>

<audio id="audio" preload="none" data-src="${R}${lanc.audio}" data-entrada="${lanc.entrada}" data-drop="${lanc.drops[0]}" data-volta="${lanc.volta}" data-bpm="${lanc.bpm}" data-fase="${lanc.fase}"></audio>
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
