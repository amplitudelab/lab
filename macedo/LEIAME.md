# Macedo · site oficial

Site do DJ e produtor de psytrance **Macedo** (Cleber Macêdo, Belo Horizonte), no grupo "Sites de
clientes" da Amplitude Lab: `amplitudelab.github.io/lab/macedo/` (português), `.../macedo/en/`
(inglês) e `.../macedo/es/` (espanhol; o press kit veio marcado "MX"). Tudo fica nesta pasta (fontes,
fotos, vídeos, áudio), sem CDN e sem biblioteca. As únicas coisas de fora são o player do
SoundCloud e o vídeo do YouTube (sem cookies), que só carregam quando a pessoa pede.

**A ideia:** o *Almanaque do Macedo*, um fanzine impresso em risografia que está vivo. Papel de
jornal, três tintas (azul, rosa fluorescente e o amarelo do smiley do logo) e preto. As fotos
aparecem em cores, coladas como **lambe-lambe**: papel fino com borda rasgada e os vincos da cola
(o dono não quis efeito por cima da foto). O centro do site é uma frase dele: "o nome das minhas
músicas já é uma assinatura forte do meu trabalho". Por isso os 25 títulos viram um mural de
recortes (cada um toca no SoundCloud).

| Seção | O que é |
|---|---|
| Entrada | A folha antes da impressão: o smiley é o botão que liga Balango Dango |
| Abertura | Vídeo do Remotion: a capa impressa chapa por chapa, no tempo da faixa |
| Capa | Capa de revista: logo como cabeçalho, chamadas, selo girando e a Prensa (um retrato novo colado a cada 8 batidas). No celular as chamadas somem e a foto fica livre |
| 01 · Quem é | Bio, lema, recortes do Instagram e números |
| 02 · Os nomes | A frase dele acendendo palavra por palavra e o mural de títulos, com filtros |
| 03 · Beijo de Shiva | O lançamento, com a mandala do mantra Om Namah Shivaya girando no andamento |
| 04 · Ao vivo | Agenda e sets: próxima parada (Universo Paralello), cartazes colados e o set do Hipnótica |
| 05 · Retratos | As 8 fotos coladas lado a lado (rolagem para o lado); o toque abre a foto grande |
| 06 · Booking | Cupom de recortar que vai pronto para o WhatsApp da BRZ Talent |
| 07 · Press kit | ZIP, bios em 3 línguas, logos |

## Como mexer

| Quero mudar… | Onde |
|---|---|
| Links, faixas do SoundCloud, noites, fotos, contato, números | `dados.json` |
| Textos | `locales/pt-BR.json`, `locales/en.json`, `locales/es.json` |
| Estrutura da página (HTML) | `gerar.js` |
| Visual | `css/site.css` |
| Comportamento (entrada, som, pulso, mural, gaveta, retratos, cupom) | `js/app.js` |
| Escolha de idioma na chegada | `js/idioma.js` |

Depois de mudar `dados.json`, `locales/` ou `gerar.js`, rode:

```bash
node macedo/gerar.js
```

Ele reescreve os três `index.html`, `sitemap.xml` e `robots.txt`. **Não edite os `index.html` à
mão.** O único script inline é o `js/idioma.js`, que o gerador embute no `<head>` e cujo hash ele
mesmo calcula para a CSP. A CSP é `style-src 'self'`: nada de `style=""` no HTML (valores por
elemento vão em `data-*` e o `app.js` passa para variáveis CSS).

Regras de conteúdo: campo vazio não aparece e nada é inventado. Nomes de faixas, festas e pessoas
não se traduzem.

## De onde veio cada coisa

- **Press kit** "Presskit Macedo MX" (ZIP de 88 MB, recebido em 30/11/2026): 8 fotos de estúdio, o
  logo (branco e preto), os logos das agências BRZ e Old Skull e a bio. Inventário em
  `INVENTARIO.md`.
- **Instagram** `@macedo.music` (lido em 30/11/2026, sem login): "Psytrance without boundaries",
  "DJ & Produtor", booking pela **BRZ Talent** (+55 11 97547-6178, `@brztalentofficial`), os links
  (Spotify, YouTube, set do Hipnótica 2026, Beijo de Shiva no ditto.fm, canal "Bonde do Macedinho") e
  as legendas citadas no site (a frase sobre os nomes, "respiro fundo no meio do caos", os 8 mil
  paraenses do After do Pedrinho, o b2b com Pedrão Labirinto no Mainfloor do Universo Paralello).
- **SoundCloud** `soundcloud.com/macedobr` (lido em 30/11/2026): as 25 faixas e sets do mural, com
  data e número de plays daquele dia, e "Apenas o essencial faz a vida valer a pena".
  `soundcloud.com/clebermacedo` é outra conta dele, sem faixas.
- **Música da página**: "Balango Dango" (master `Balandodango ISMSTR v2.wav`, mandado pelo dono).
  No site vai `assets/audio/balango-dango.m4a`, cortado 16 batidas antes do primeiro drop (medições
  em `INVENTARIO.md`); o WAV não vai para o repositório.

## Idioma

Três páginas estáticas, texto já no HTML. A escolha manual (PT/EN/ES no topo) fica em
`localStorage` (`macedo:idioma`). Sem escolha, a raiz em português redireciona conforme o idioma
do navegador; se nenhum for pt, en ou es, o fuso desempata (México e América hispânica vão para
o espanhol). `?idioma=fixo` desliga o redirecionamento.

## Som, pulso e lambe-lambe

- **Entrada**: o navegador não deixa música começar sem um toque. O smiley é o botão: liga a faixa
  16 batidas antes do primeiro drop e dispara a abertura, que segue o relógio da faixa (as chapas
  encaixam no drop). "Entrar sem som" também existe. `?semabertura` pula entrada e abertura, e quem
  chega com `#seção` também entra direto.
- **Pulso**: um `AnalyserNode` lê os graves; a posição na grade da faixa diz se é bumbo ou baixo, e
  isso vira `--bumbo` e `--baixo` (0 a 1), escritos **só nos blocos marcados com `data-pulso` que
  estão na tela** (topo, HUD, capa, mural, mandala, rodapé): escrever no `<html>` recalculava a
  página inteira a cada quadro. Sem som, um pulso sintético no mesmo andamento (no celular, nenhum).
- **Lambe-lambe**: `lambe()` no `gerar.js` monta a foto numa folha (`.lambe-papel`) com um dos seis
  recortes rasgados (`.rasgo-0` a `.rasgo-5`, polígonos gerados no `site.css`) e os vincos da cola em
  `::after`. Os cartazes de Ao vivo usam o mesmo recorte na folha inteira (`.cartaz-folha`).
- **Parar o movimento** (botão do HUD) congela pulso e animações; `prefers-reduced-motion` também.

## Remotion

As peças de movimento ficam em `remotion/` (Remotion 4.0.545): **Abertura** (horizontal e
vertical), **Prensa** (o retrato vivo da capa, laço de 32 batidas, horizontal e vertical) e
**Compartilhar** (a imagem de 1200 × 630 para redes). As fotos entram como lambe-lambe (`Lambe` em
`remotion/src/comum.jsx`, a folha desce com o pincel de cola); o andamento e o drop ficam em
`remotion/src/ritmo.js` e precisam bater com `faixa` em `dados.json`.

`public/` não vai para o repositório. Para renderizar, copie para `remotion/public/`: as fontes de
`../fonts/` (`*.woff2`), `logo-preto.png` (logo preto recortado) e `fotos/01.jpg` a `08.jpg`
(1400 px de largura). Depois:

```bash
cd macedo/remotion
npm install
node render.mjs stills      # quadros de conferência em out/
node render.mjs videos      # masters em out/
node finalizar.js           # leva os vídeos e capas para ../assets
```

## Falta do artista

1. E-mail de booking (hoje só o WhatsApp da BRZ Talent).
2. Contato da Old Skull, se ela também cuida de datas (o logo veio no press kit, sem contato).
3. Vídeos de pista: o press kit não trouxe nenhum. Se chegarem, viram cartazes com vídeo no
   lambe-lambe.
4. Data do Universo Paralello, se quiser que apareça.
