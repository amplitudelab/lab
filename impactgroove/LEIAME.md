# Impact Groove · site oficial

Site do DJ e produtor **Impact Groove** (Marcello Souza), no grupo "Sites de clientes" da
Amplitude Lab: `amplitudelab.github.io/lab/impactgroove/` (português) e `.../impactgroove/en/`
(inglês). Tudo fica nesta pasta (fontes, fotos, vídeos, áudio), sem CDN e sem biblioteca. A única
coisa de fora é o player do SoundCloud, que só carrega quando a pessoa pede.

**A ideia:** o site é um live do Impact Groove do começo ao fim. A entrada é o bordão dele
("3, 2, 1... preparar para o impacto!"); o toque para entrar liga a música, que é o maior
sucesso dele, "Ciranda pra Janaina"; a abertura explode junto com o primeiro drop; e, a partir daí,
a rolagem é o tempo do set: o groove (história e números), o pico (live e retratos), a pista de
dentro (parede de fotos e música) e o fim da noite (booking e press kit). Tudo pulsa no bumbo e no
baixo da faixa.

## Como mexer

| Quero mudar… | Onde |
|---|---|
| Links, faixas, noites, fotos de cada trecho, contato, mídia | `dados.json` |
| Textos em português | `locales/pt-BR.json` |
| Textos em inglês | `locales/en.json` |
| Estrutura da página (HTML) | `gerar.js` |
| Visual | `css/site.css` |
| Comportamento (entrada, som, cenas, parede, player, booking) | `js/app.js` |
| Escolha de idioma na chegada | `js/idioma.js` |
| Forma da onda do lançamento (180 fatias iguais da faixa) | `onda.json` |

Depois de mudar `dados.json`, `locales/`, `onda.json` ou `gerar.js`, rode:

```bash
node impactgroove/gerar.js
```

Rode também **depois de mudar `css/site.css` ou `js/app.js`**: o gerador põe no endereço deles uma
versão tirada do conteúdo (`?v=`). Sem isso, quem já visitou o site junta a página nova com o CSS
velho do cache e vê tudo cortado (aconteceu em 27/12/2026).

Ele reescreve `index.html`, `en/index.html`, `sitemap.xml` e `robots.txt`. **Não edite os
`index.html` à mão**: a próxima geração apaga. O único script inline é o `js/idioma.js`, que o
gerador embute no `<head>` e cujo hash ele mesmo calcula para a CSP. A CSP é `style-src 'self'`,
então o HTML não pode ter `style=""`: valores por elemento vão em `data-*` e o `app.js` os passa
para variáveis CSS.

Regras de conteúdo: campo vazio não aparece, e nada é inventado. Nomes de faixas, festas, selos e
pessoas não se traduzem.

## De onde veio cada coisa

- **Release, fotos, logos e vídeos**: press kit "Impact Groove.zip" (1,7 GB, recebido em
  28/11/2026). Inventário completo em `INVENTARIO.md`.
- **Bio do Instagram** `@impactgroove` (lida em 28/11/2026, sem login): "DJ/Producer",
  "@infectedmushroom Remix Contest Winner", "15Mi+ Plays on Streaming", "Label: @psyfeature" e o
  novo remix "My LSD Song" com o link do SoundCloud. O resto dos links da bio ("e mais 6") pede
  login e não foi lido.
- **SoundCloud** `soundcloud.com/impactgroove` (lido em 28/11/2026): lista de faixas mais tocadas,
  data do lançamento (30/09/2026), links do Facebook, Instagram e YouTube, e o link de download
  grátis do lançamento (pasta do Google Drive do artista).
- **Música da página** (desde 27/12/2026, pedido do artista): "Ciranda pra Janaina", **a faixa inteira**
  (4:56), do WAV que o Marcello mandou em 27/12/2026. O site usa a versão para web,
  `assets/audio/ciranda-pra-janaina-inteira.m4a` (AAC 192 kbps); o WAV não vai para o repositório. Se
  trocar o áudio, dê outro nome ao arquivo (o cache guarda o antigo) e refaça os tempos em `destaque`
  (`dados.json`) e `onda.json`.
- **Demons of Pain**: desde 27/12/2026 o player abre a versão inteira (7:46), do perfil do Kova,
  parceiro no remix (pedido do artista). Para trocar: `demons.soundcloud` em `dados.json`.
- **WhatsApp de booking**: (82) 9 9817-4761, confirmado pelo artista em 27/12/2026
  (`contato.whatsapp`). O formulário abre o WhatsApp com o pedido escrito.
- **Press kit**: link do Dropbox mandado pelo artista em 27/12/2026 (`press.link`).
- **Novo aftermovie**: All Trip, Francisco Beltrão/PR (nome dado pelo artista em 27/12/2026).
- **Spotify**: a busca pede login, então o site não tem link do Spotify. Falta o link do artista.
- **Agência**: a pasta "logos agencia m4bookings (OBRIGATÓRIO)" do press kit. Não há contato da
  agência no material.

## Idioma

Igual ao ARCANNE: duas páginas estáticas (`/impactgroove/` e `/impactgroove/en/`), texto já no
HTML. A escolha manual (PT/EN no topo) fica em `localStorage` (`impactgroove:idioma`). Sem escolha,
a raiz em português redireciona conforme o idioma do navegador, com o fuso só de desempate.
`?idioma=fixo` desliga o redirecionamento (para testes).

## Som e pulso

- **A entrada**: o navegador não deixa música começar sem um toque da pessoa. Por isso a página
  abre na tela "3, 2, 1... preparar para o impacto" com um botão em forma da explosão do logo.
  O toque liga a faixa em 36,147 s (a abertura estoura no drop, em 39,457 s) e dispara a abertura, que
  segue o relógio da faixa: a explosão cai junto com o drop. "Entrar sem som" também existe.
- A entrada não prende a rolagem: quem rola já cai no site, sem som.
- Se a abertura não começar em 4 s, a página abre; nunca passa de 10 s. Clique, tecla ou rolagem
  pulam a abertura. `?semabertura` tira a entrada e a abertura (para testes), e quem chega por um
  link com `#seção` também entra direto.
- **Pulso**: um `AnalyserNode` lê os graves. Como no psytrance o bumbo cai na cabeça da batida e o
  baixo nas três semicolcheias seguintes, a posição na grade da faixa (146 BPM, bumbo em 0,005 s)
  diz se o grave daquele instante é bumbo ou baixo. Isso vira `--bumbo` e `--baixo` (0 a 1) no
  `<html>`: logo, estrelas, fotos, barras do som e HUD respiram juntos. Sem som, um pulso sintético
  a 146 BPM faz o mesmo.
- **Filtro por trecho**: um `BiquadFilterNode` passa-baixa abafa um pouco a faixa nas partes
  calmas (`data-filtro` na seção: história 2400 Hz, press kit 3200 Hz) e abre de novo no resto.
- **HUD** (embaixo à esquerda): BPM, faixa, tempo e um botão que **toca e para a música**, igual ao
  do topo. O botão que para o movimento fica no rodapé (antes ele ficava no HUD com o ícone de
  pausa, e o artista tentou parar a música por ali sem conseguir).
- No fim, a faixa volta para a subida do primeiro drop (26,306 s).
- Tocar a música da página fecha o player do SoundCloud aberto: nunca tocam dois sons juntos.
- Filmes com som e o player do SoundCloud pausam a música da página; ao fechar o filme, ela volta.

## Trechos da página

**Nada prende a rolagem** (pedido do artista, 27/12/2026): sem `position: sticky`, sem cena presa e
sem caixa com rolagem própria. As animações
começam quando a seção aparece e tocam no próprio tempo; nenhuma é movida pela posição da rolagem.
Não volte com isso.

| Trecho | O que acontece |
|---|---|
| Entrada | Contagem, botão-explosão, aviso de fone |
| Abertura (vídeo) | 3 · 2 · 1 · pavio · BOOM no drop · logo montado à força |
| Primeira tela | Janela em forma de explosão aberta para os aftermovies (vídeo em loop), logo HTML pulsando, figurinha pendurada, fita de isolamento correndo, luz que segue o mouse |
| Ciranda pra Janaina | Fundo da viagem (vídeo no tempo da faixa), letras vindo do fundo, três figurinhas em órbita, painel com a onda da faixa inteira (marcas em três drops: 39,457 · 65,758 · 210,416 s), SoundCloud (sem download, a pedido do dono) |
| Números (campo amarelo) | 10 mi, +15 mi, 2014, +10 anos, contando e explodindo |
| História | "3, 2, 1" (uma batida por número) e o Marcello explode. A cada foto a cor dela (`fotos.historia` em `dados.json`) invade a seção em forma de estrela e a frase da vez acende. Troca sozinha a cada 3,3 s; com som, a cada 8 batidas; no toque também. Só roda com a seção na tela e não depende da rolagem. As fotos nascem do chão da seção, para a borda reta dos recortes não aparecer |
| Live | 14 vídeos lado a lado (cinco por linha no desktop, dois no celular), nome da festa pequeno embaixo; o toque abre o filme com som. Vídeo novo: acrescente em `noites` (`dados.json`); os vídeos vão para o repositório de mídia, não para cá |
| Retratos | Sete retratos que trocam sozinhos enquanto a seção está na tela; toque, setas ou deslize para o lado trocam a foto pela janela em explosão |
| Parede de impacto | As 15 fotos e 18 quadros dos vídeos se montam em explosão; o toque abre no tamanho original |
| Música | Demons of Pain em destaque, faixas do SoundCloud, fundo de retícula que respira (vídeo do Remotion) |
| Collab (campo azul) | Parceria com a Phenyx & Co. (pedido do dono, 27/12/2026): quatro fotos dele com a regata e as duas peças com preço, regata R$ 119,90 e oversized R$ 139,90. A miniatura abre a loja oficial. Preços e links em `collab` (`dados.json`): se a loja mudar o preço, mude aqui |
| Selos (campo amarelo) | Psyfeature, Monkey Melodic Records, M4 Bookings |
| Booking (campo de fogo) | Formulário que copia o pedido e abre o WhatsApp com ele escrito |
| Press kit (campo de estúdio) | ZIP (ou o link do artista, se `press.link` em `dados.json` estiver preenchido), bios PT/EN para copiar, logos |

Entre os trechos, duas fitas de isolamento "IMPACT GROOVE" se cruzam e correm sozinhas.

## Peso por aparelho e movimento reduzido

- Vídeos só carregam perto da tela, pausam fora dela e com a aba escondida. Até 899 px entram as
  versões `-m` (verticais e mais leves) e as imagens `-m`.
- Abertura: vídeo horizontal no desktop, vertical (`abertura-v.mp4`) em tela em pé.
- Com economia de dados: sem vídeos de fundo e sem abertura (ficam as capas).
- Com `prefers-reduced-motion`: sem abertura, sem pulso, sem vídeo tocando sozinho; o texto
  já aparece inteiro e os retratos trocam sem animação. A entrada continua (é o botão do
  som), sem animação.
- Sem WebGL: as camadas em profundidade são CSS 3D.

## Peso e medições (28/11/2026)

- Lighthouse (servidor local, página em português, com a entrada): celular desempenho 75 a 77,
  acessibilidade 100, boas práticas 100; desktop 96 / 100 / 96. SEO 66 por causa do `noindex`, de
  propósito. LCP no celular entre 3,2 e 5,2 s (4G simulado), CLS 0.
- Na entrada só os metadados da faixa carregam; a abertura começa a carregar depois do `load`. Com
  as duas carregando junto com a primeira imagem, o LCP do celular ia a 16 s.
- Peso da primeira visita no celular: cerca de 4,4 MB. Pasta `assets/` inteira: cerca de 121 MB
  (vídeos 79 MB, dos quais 57 MB são os quatro filmes inteiros; press kit 28 MB; fotos e quadros
  7 MB; faixa 7 MB).
- Sincronia da abertura com a faixa, medida no Playwright: até 0,07 s de diferença em 1440 px e 390 px.
- Sem rolagem lateral em 1440 px e 390 px; nenhum erro de script.

## Mídia

| Arquivo | O que é |
|---|---|
| `assets/video/abertura.mp4`, `abertura-v.mp4` | Abertura (Remotion, 16 batidas, 6,6 s) |
| `assets/video/impacto.mp4`, `impacto-m.mp4` | Fundo da primeira tela (Remotion, loop de 16 batidas) |
| `assets/video/viagem.mp4`, `viagem-m.mp4` | Fundo do lançamento (Remotion, loop de 32 batidas, alinhado com a faixa) |
| `assets/video/groove.mp4` | Fundo da seção Música (Remotion, entra com `mix-blend-mode: screen`) |
| `assets/video/noites/<id>.mp4`, `-m.mp4` | Cortes de 6 s das noites (sem som) |
| `assets/video/after/<id>.mp4` | Filmes inteiros com som (principal, lotus, psymind, psyclub) |
| `midia:video/filmes/<id>.mp4`, `midia:video/noites/<id>.mp4` | Os 9 vídeos de 27/12/2026, no repositório **`amplitudelab/media-impactgroove`** (`site.midia` em `dados.json`; a CSP libera o endereço). Saem de `node impactgroove/midia.js`: 1080p, H.264 crf 22, som original, HDR convertido e metadados removidos |
| `assets/audio/ciranda-pra-janaina-inteira.m4a` | A faixa da página, inteira (4:56) |
| `assets/img/fotos/NN.webp`, `-m.webp` | As 15 fotos (recortes com alfa) |
| `assets/img/quadros/<id>.webp`, `-m.webp` | 18 quadros tirados dos vídeos; `capa-<id>.jpg` são as capas dos cortes |
| `assets/img/` | Logo, estrela (e máscara), selos, M4B, ícones, `compartilhar-2.jpg` (miniatura do link, 1200×630; ao trocar a arte, trocar o nome, porque o WhatsApp guarda a antiga), capas dos vídeos do Remotion |
| `assets/img/collab/` | Collab com a Phenyx & Co.: quatro fotos (e as `-m`) e a miniatura da oversized |
| `assets/press/` | `impactgroove-presskit.zip` (15 fotos PNG, logos do Impact Groove e dos selos, release PT/EN) e os logos em PNG |

Quadros da parede (id · vídeo · segundo): after-49/97 (novo aftermovie,
49,4 · 97,4 s); lotus-16/46/66/76/111
(16,2 · 46,3 · 66,2 · 76,2 · 111,3 s); psyclub-04/28; psymind-33/53 (vídeo
"JANAINA"); palco-09/29/53 (vídeo "ANISHA PSYMIND"); festival-09/29 (vídeo de 18/03/2024);
cabine-01 (vídeo de 24/04/2024); cogumelos-09 (IMG_2316). O número do id é o segundo
(arredondado para baixo).

As imagens saíram com o `sharp`; os vídeos com o ffmpeg que vem no Remotion
(`remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe`; ele não tem os filtros
`fps` nem `tile`, então a troca de quadros por segundo vai com `-r 30` na saída). Cortes em H.264
CRF 27 (celular CRF 29), filmes CRF 28 com teto de 1,1 Mbps e AAC 128 kbps, `+faststart`.

## Remotion (`remotion/`)

Só o código vai para o repositório (`node_modules/`, `public/` e `out/` estão no `.gitignore`).

- `src/ritmo.js`: 145 BPM, os momentos da faixa (drops, entrada, viagem), `bumbo()` e `baixo()`
  (o padrão bumbo-baixo-baixo-baixo do psytrance), cores.
- `src/pecas.js`: as quatro peças do logo (IMPACT, pavio, estrela, GROOVE) em recorte por
  `clip-path`, medidas no alfa do PNG.
- `src/comum.jsx`: janela em forma da estrela (máscara), retícula, ondas de choque, raios,
  estilhaços, fita de isolamento, tremor de câmera.
- Estes vídeos foram feitos com "My LSD Song", a 145 BPM; o site acelera a viagem para 146 BPM.
- `src/Abertura.jsx`: 3 · 2 · 1 · pavio · estouro. O último quadro é o primeiro da primeira tela.
- `src/Impacto.jsx`: fundo da primeira tela.
- `src/Viagem.jsx`: caleidoscópio de 8 gomos das festas com a cor girando, túnel de estrelas
  (uma por batida), o balão da foto 15 com as cores separadas; graves, médios e agudos lidos da
  própria faixa (`visualizeAudio`) a partir de 81,029 s.
- `src/Groove.jsx`: grade de pontos de retícula que respira com a faixa (a partir do segundo drop).
- `src/Teaser.jsx`: teaser vertical de divulgação (36 batidas, 14,9 s, com som). Não vai para o
  site; `finalizar.js` deixa em `out/impactgroove-my-lsd-song-teaser.mp4`.

Para renderizar de novo:

1. `cd impactgroove/remotion && npm install`
2. Ponha em `public/`: `faixa.wav` (o master do lançamento), `logo-branco.png` e
   `estrela-mascara.png` (gerados do PNG branco do press kit), `foto-15.png`, `Archivo-VF.woff2`
   e `Bangers-Regular.ttf` (de `../fonts/`), e as cópias de trabalho dos vídeos em H.264 30 fps
   sem som: `after.mp4` (aftermovie principal, 720 px), `lotus.mp4`, `psymind.mp4` (o `.mov`
   "JANAINA"), `palco.mp4` (o `.mov` "ANISHA PSYMIND"). O Chrome do render não lê HEVC.
3. `node render.mjs stills` (quadros de conferência em `out/`) e `node render.mjs videos`.
   `--so=Abertura,Impacto` renderiza só essas; `--novo-bundle` depois de mudar `src/` ou
   `public/`. Se o Chrome do Remotion não abrir, aponte outro em `REMOTION_CHROME` (o
   `chrome-headless-shell` do Playwright funciona).
4. `node finalizar.js` recodifica para `../assets/video/` e tira as capas.

`npx remotion studio src/index.jsx` abre o editor visual.

Licença do Remotion: gratuita para pessoa física e empresas de até 3 pessoas; acima disso,
precisa de licença paga (remotion.pro).

## O que falta do artista

- **E-mail de booking** e o contato da M4 Bookings.
- Link do Spotify e das outras plataformas da bio.
- Datas do Psymind e do Psy Festival de Campinas (o arquivo veio como "Psyclub"; ele corrigiu o nome em 28/12/2026).
- Gênero musical como ele se apresenta (o site não diz um gênero porque o material não diz).
- Release em inglês revisado por ele (o do site foi escrito a partir do português).
- Domínio próprio, para tirar o `noindex` (`site.indexar` e `site.base` em `dados.json`).
