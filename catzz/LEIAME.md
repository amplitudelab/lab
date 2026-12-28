# Catzz · site oficial

Site do DJ **Catzz** (Gabriel Catão, Hard Dance e Hard Bounce), no grupo "Sites de clientes" da
Amplitude Lab: `amplitudelab.github.io/lab/catzz/` (português) e `.../catzz/en/` (inglês). Tudo
fica nesta pasta (fontes, fotos, vídeos, áudio), sem CDN e sem nada de fora.

**A ideia:** a faixa da página se chama "Dark Carnival", então o site é um parque de diversões à noite.
**Identidade (reforma de 28/12/2026):** campos de cor chapada (roxo, papel, magenta, ouro, ácido e breu),
lona listrada, aro de lâmpadas, sombra dura e o Catzz **recortado do fundo** no centro das cenas. Títulos em
**Grenze Gotisch** (gótica, conversa com a letra do logo); botões e rótulos em **Bungee**; Rye só no
ingresso e no cartaz.

| Trecho | O que é |
|---|---|
| Bilheteria | O ingresso que se rasga e liga o som |
| Primeira tela | Catzz (foto 03 recortada) no aro de lâmpadas, com o logo na frente |
| Dark Carnival | Parque ao anoitecer; o trilho é a energia da faixa e o carrinho anda no tempo do som |
| Quem é | Cartaz com a foto 01 saindo da moldura; as palavras acendem sozinhas, no tempo |
| Eventos | Um carrossel de verdade: teto de lona, varas torcidas e um "cavalinho" por evento, com nome e cidade |
| Cidades | Um ingresso por cidade |
| Sons | SoundCloud, com o disco que gira quando há som |
| Vídeos | O telão do YouTube (`@putscatzz`) |
| Fotos | Os três retratos originais, de borda a borda |
| Letreiro | "Let's Hard Dance!!" numa janela para os vídeos dele |
| Booking | A foto 02 na janela da bilheteria e o pedido como balcão |

**Nada prende a rolagem** (pedido do dono, igual ao Impact Groove): sem `position: sticky`, sem cena
presa e sem animação movida pela posição da página. O que se mexe, mexe no próprio tempo. O pulso
(`--bumbo`) é escrito **só nos elementos `.quica` que estão na tela**: na raiz, ele recalculava a página
inteira a cada quadro e engasgava a rolagem. Não volte com nenhum dos dois.

## Como mexer

| Quero mudar… | Onde |
|---|---|
| Contatos, redes, cidades, estilos, **eventos do carrossel**, vídeos do YouTube, fotos, faixas do SoundCloud | `dados.json` |
| Textos em português | `locales/pt-BR.json` |
| Textos em inglês | `locales/en.json` |
| Estrutura da página (HTML) | `gerar.js` |
| Visual | `css/site.css` |
| Comportamento (ingresso, som, montanha-russa, carrossel, janela do letreiro, players, confete) | `js/app.js` |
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

### Eventos (o carrossel)

Cada item de `eventos` em `dados.json` é um cartão: `evento` (nome), `lugar` (`Cidade/UF`) e `ano`. Com
`loop`/`filme`, o vídeo da noite passa na moldura e abre com som no toque. Sem vídeo, vira cartaz na cor
`cor` (`acido`, `ouro`, `neon`); com `youtube` (o código do vídeo), o cartaz abre o set. **`evento` vazio**
mostra o título descritivo de `eventos.filmes` (em `locales/`), e `lugar` vazio mostra "Ao vivo".

## O que falta do artista

1. **Nome e cidade dos eventos de quatro vídeos**: `roxo`, `parede`, `neon` e `balcao`; e a **cidade** do
   `telao` (Kalix). `roxo` e `neon` parecem ser a mesma casa. É só preencher em `eventos`.
2. **Vídeos** do Trance in Gru, da Síncope e do Psytrack, que hoje são cartazes.
3. Confirmar o booking pela DM do Instagram, ou mandar WhatsApp ou e-mail (`contato`).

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
- **Pulso**: um `AnalyserNode` lê os graves; a posição na grade de 168 BPM diz se é kick. Sem som, um
  pulso sintético (no computador). Vai para `--bumbo` nos elementos `.quica` visíveis, que achatam e
  esticam. `--bumbo` não é herdado (`@property`).
- **Confete e estrobo**: cada vez que a faixa passa por um drop, cai confete e a tela pisca.
- **Montanha-russa**: o trilho é o perfil de energia da faixa (`onda.json`); o carrinho (a mão do
  logo) anda no tempo do que está tocando e o trilho acende atrás dele. As bolinhas numeradas são os
  drops: tocar numa pula para 4 batidas antes dela. No celular elas viram fichas embaixo do trilho.
- **SoundCloud**: o perfil do Catzz é `soundcloud.com/gabriel-catao-357482104` (o da
  `soundcloud.com/gabrielcatao` é o BigCato, o projeto de House dele; `soundcloud.com/catzz` é de
  outra pessoa, vazio). "Dark Carnival" saiu lá em 30/09/2026. A lista de sets e contests fica em
  `soundcloud.faixas` de `dados.json` (lida em 29/11/2026, a mais nova primeiro): para incluir um
  set novo, acrescente uma linha e rode o gerador. O player do SoundCloud só carrega quando a
  pessoa aperta "ouvir aqui" (CSP `frame-src https://w.soundcloud.com`), e a música da página para.
- **YouTube**: o player (`youtube-nocookie.com`, liberado no `frame-src`) só carrega no toque, e a música
  da página para. As telas são desenhadas em CSS, sem a miniatura do YouTube.
- **Janela do letreiro**: os cortes dos eventos passam atrás da página (fixos) e só aparecem na seção do
  letreiro, que é translúcida; só carregam e tocam com ela perto da tela.
- **Parar o movimento** (botão do HUD) congela pulso, animações e vídeos.

## Remotion

Uma peça em `remotion/`, a `Abertura` (1920×1080) e a `AberturaVertical` (1080×1920), 24 batidas (8,6 s):
o aro acende, "Dark" / "Carnival", um retrato por batida e, no drop, o Catzz salta com o logo e o confete.
O fim é a primeira tela do site. Na vertical, tudo cabe em 80% da largura (celular comprido corta os lados).

`remotion/public/` precisa de `logo.webp`, `mao.webp`, `GrenzeGotisch.woff2` e dos três recortes
(`assets/img/recortes/01.webp`, `02.webp`, `03.webp`). Depois:

```bash
cd catzz/remotion
npm install
node render.mjs stills
node render.mjs videos
node finalizar.js
```

`REMOTION_CHROME` e `FFMPEG` apontam outro Chrome e outro ffmpeg, se precisar.

## Recortes

`assets/img/recortes/` saiu das fotos do press kit com o `rembg` (modelo `isnet-general-use`), com a borda
encolhida 2 px e o reflexo verde tirado da foto 03. As fotos 01 e 02 cortam os braços na borda: sempre
encoste os lados numa moldura. Miniatura do link: `assets/img/compartilhar.jpg`, tirada da primeira tela.

## Fontes

Grenze Gotisch, Bungee, Rye e Barlow (texto), IBM Plex Mono (números). Todas SIL OFL, licenças em `fonts/`.

## Testes

Sempre em 1440 px e 390 px: sem rolagem lateral, sem erro de script. Resultados em "Medições".

## Medições

Rodada de 28/12/2026, servidor local, Playwright:

- 320 a 1920 px: sem rolagem lateral; nenhum erro de script; nenhum elemento `sticky`.
- Rolagem em 390 px com a música tocando e a CPU 4× mais lenta: antes 33 ms por quadro (p95 50 ms),
  depois 16,7 ms (p95 16,8 ms). O recálculo de estilo caiu de 5,3 s para 1,3 s em 9 s de rolagem.
- Abertura contra a faixa no celular emulado: 0,00 s de diferença logo depois do drop.
- Não testado aqui (rede fechada): o vídeo tocando dentro do player do YouTube e a conversa abrindo no Instagram.
- O Lighthouse não foi refeito depois da reforma.
