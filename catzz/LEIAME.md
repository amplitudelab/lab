# Catzz · site oficial

Site do DJ **Catzz** (Gabriel Catão, Hard Dance e Hard Bounce), no grupo "Sites de clientes" da
Amplitude Lab: `amplitudelab.github.io/lab/catzz/` (português) e `.../catzz/en/` (inglês). Tudo
fica nesta pasta (fontes, fotos, vídeos, áudio), sem CDN e sem nada de fora.

**A ideia:** a faixa da página se chama "Dark Carnival", então o site é um parque de diversões
sombrio onde cada seção é uma atração: a **bilheteria** (o ingresso que se rasga para entrar), o
**picadeiro** (a primeira tela), a **montanha-russa** (a própria música), o **apresentador** (a bio),
os **sons do Catzz** (o SoundCloud dele), as **fotos**, as **cidades** (ingressos), o **trem
fantasma** (os vídeos) e o **letreiro** "Let's Hard Dance!!". Atrás da página inteira, os vídeos
dele passam um atrás do outro (o **fundo vivo**). Como o material é pouco (3 fotos, 5 vídeos de celular, o
logo e a bio), quase tudo o que preenche a página é grafismo feito aqui: a lona girando, os
holofotes, as lâmpadas que correm, o confete e a montanha-russa. E tudo
**quica** no kick de 168 BPM: o logo, os botões e os cartazes achatam e esticam a cada batida.

## Como mexer

| Quero mudar… | Onde |
|---|---|
| Contatos, redes, cidades, estilos, vídeos do trem e do fundo, fotos, faixas do SoundCloud | `dados.json` |
| Textos em português | `locales/pt-BR.json` |
| Textos em inglês | `locales/en.json` |
| Estrutura da página (HTML) | `gerar.js` |
| Visual | `css/site.css` |
| Comportamento (ingresso, som, montanha-russa, trem, fundo vivo, SoundCloud, confete) | `js/app.js` |
| Escolha de idioma na chegada | `js/idioma.js` |
| Perfil da montanha-russa (um valor por compasso) | `onda.json` |

Depois de mudar `dados.json`, `locales/`, `onda.json` ou `gerar.js`, rode:

```bash
node catzz/gerar.js
```

Ele reescreve `index.html`, `en/index.html`, `sitemap.xml` e `robots.txt`. **Não edite os
`index.html` à mão.** O único script inline é o `js/idioma.js`, embutido pelo gerador, que calcula
o hash da CSP sozinho. CSP `style-src 'self'`: nada de `style=""` no HTML; valores vão em `data-*`.

Regras de conteúdo: campo vazio não aparece, nada é inventado. Todo texto sai da bio.

## O que falta do artista

1. **Contato de booking** (e-mail, WhatsApp ou Instagram). Sem nenhum, o formulário só monta e
   copia o pedido. Preencha `contato` em `dados.json`.
2. **Outras redes** (Instagram…): `redes` em `dados.json`, aparecem no rodapé. O SoundCloud já está.
3. **Nomes dos eventos** dos vídeos (hoje os títulos descrevem o que aparece).

## Som

- **A faixa**: `assets/audio/dark-carnival.m4a`. 168 BPM, bumbo em 0,042 s, drops em 51,471 ·
  65,756 · 142,899 · 191,471 · 237,185 s (`faixa` em `dados.json`).
- **A entrada**: o navegador não deixa música tocar sem um toque. A página abre na bilheteria, com
  o ingresso "Admite um · Dark Carnival"; o botão "Rasgar o ingresso" rasga o ingresso, liga a
  faixa em 45,757 s (16 batidas antes do primeiro drop) e, no mesmo instante, começa a abertura do
  Remotion, que segue o relógio da faixa: o logo cai e explode junto com o drop. "Entrar sem som"
  também existe. `?semabertura` pula tudo (para testes), e quem chega por um link com `#seção`
  entra direto.
- No fim da faixa, ela volta para o primeiro drop.
- **Pulso**: um `AnalyserNode` lê os graves; a posição na grade de 168 BPM diz se é kick
  (`--bumbo`) ou o resto (`--baixo`). Sem som, um pulso sintético. A transformação `--quica` (achata
  e estica) usa esse valor.
- **Confete e estrobo**: cada vez que a faixa passa por um drop, cai confete e a tela pisca.
- **Montanha-russa**: o trilho é o perfil de energia da faixa (`onda.json`); o carrinho (a mão do
  logo) anda no tempo do que está tocando e o trilho acende atrás dele. As bolinhas magenta são os
  drops: tocar numa pula para 4 batidas antes dela. No celular o trilho é mais largo que a tela e a
  janela acompanha o carrinho.
- **SoundCloud**: o perfil do Catzz é `soundcloud.com/gabriel-catao-357482104` (o da
  `soundcloud.com/gabrielcatao` é o BigCato, o projeto de House dele; `soundcloud.com/catzz` é de
  outra pessoa, vazio). "Dark Carnival" saiu lá em 30/09/2026. A lista de sets e contests fica em
  `soundcloud.faixas` de `dados.json` (lida em 29/11/2026, a mais nova primeiro): para incluir um
  set novo, acrescente uma linha e rode o gerador. O player do SoundCloud só carrega quando a
  pessoa aperta "ouvir aqui" (CSP `frame-src https://w.soundcloud.com`), e a música da página para.
- **Fundo vivo**: os cinco cortes do trem (`assets/video/trem/`, versão `-m` no celular) passam
  atrás da página inteira, dois elementos `<video>` se revezando com corte cruzado. Começa depois
  da entrada, para com a aba escondida ou com o movimento parado e não existe com
  `prefers-reduced-motion`. As seções têm fundo translúcido (`--veu`) para os vídeos aparecerem.
- **Parar o movimento** (botão do HUD) congela pulso, animações e vídeos.

## Remotion

Duas peças em `remotion/`, no mesmo esquema dos outros sites:

| Composição | Tamanho | O que é | No site |
|---|---|---|---|
| `Abertura` / `AberturaVertical` | 1920×1080 / 1080×1920, 24 batidas (8,6 s) | Lâmpadas acendendo uma volta, "DARK" e "CARNIVAL" no kick, lona girando cada vez mais rápido, estrobo, e no drop o logo caindo e quicando com confete e ondas de choque | `abertura.mp4`, `abertura-v.mp4` |
| `Picadeiro` / `PicadeiroVertical` | 1920×1080 / 720×1280, 32 batidas (11,4 s) | A lona vista de baixo girando, dois holofotes, lâmpadas correndo e confete, em laço sem emenda | Fundo da primeira tela |

`remotion/public/` precisa de `logo.webp`, `mao.webp`, `Bungee-Regular.ttf` e
`BungeeShade-Regular.ttf` (copie de `assets/img/` e `fonts/`). Depois:

```bash
cd catzz/remotion
node render.mjs stills
node render.mjs videos
node finalizar.js
```

Converta as capas `picadeiro.jpg` e `picadeiro-m.jpg` para `.webp` com o sharp.

## Fontes

Bungee e Bungee Shade (letreiro de parque, SIL OFL), Rye (circo, OFL), Barlow (texto) e IBM Plex
Mono (rótulos). Licenças em `fonts/`.

## Testes

Sempre em 1440 px e 390 px: sem rolagem lateral, sem erro de script. Resultados em "Medições".

## Medições

Rodada de 29/11/2026, servidor local, Playwright e Lighthouse (Chromium do Playwright):

- 1440 px e 390 px: sem rolagem lateral e sem erro de script, com e sem a entrada.
- Abertura contra a faixa: no desktop o vídeo fica 0,1 a 0,2 s à frente do relógio da faixa; no
  celular emulado (sem decodificação por hardware) chega a ficar 0,5 s atrás e é corrigido no
  máximo uma vez por segundo.
- Lighthouse (variou bastante entre rodadas nesta máquina): celular 63 a 70 de desempenho,
  desktop 58 a 76; acessibilidade 100 e boas práticas 100 nos dois; SEO 66 pelo `noindex`.
- Lições desta rodada: (1) `filter` em elemento que muda a cada quadro (o brilho do logo ligado a
  `--bumbo`, a sombra do ingresso que balança, o brilho do trilho que acende) derrubava o celular
  para 33; (2) `content-visibility: auto` nas seções fora da tela tirou 1,4 s do primeiro desenho;
  (3) sem som, o pulso sintético roda a 30 quadros por segundo, e no celular nem roda.
- Peso no repositório: cerca de 65 MB, quase tudo vídeo (os filmes com som só carregam no
  "Assistir"). Fica de fora: `remotion/public/` e `remotion/out/`.
