# Oak · site oficial

Site do DJ e produtor **Oak** (João Victor Carvalho), no grupo "Sites de clientes" da
Amplitude Lab: `amplitudelab.github.io/lab/project-oak/`. Lema, tirado da bio do Instagram
dele: **"Psicodelia de alta classe"**. O logo é uma cartola e uma gravata, então a identidade
é de noite elegante (preto quente, latão, o branco do paletó) e a cor forte vem das festas.

Tudo fica nesta pasta (fontes, fotos, vídeos, áudio). Nada de CDN; as únicas coisas de fora
são o player do Spotify (só quando a pessoa pede) e o Google Tradutor (só quando a pessoa
escolhe um idioma além de PT e EN).

## Como mexer

| Quero mudar… | Onde |
|---|---|
| Textos em português | direto no `index.html` (cada texto tem `data-i="<chave>"`) |
| Textos em inglês | objeto `EN` no topo de `js/oak.js`, mesmas chaves |
| Visual | `css/oak.css` |
| Comportamento (abertura, som, corredor dos eventos, aftermovies) | `js/oak.js` |
| Número do booking | `data-whats` no `<form data-booking>` e os links `wa.me` do `index.html` |
| Vídeos feitos por nós (abertura, fundo, túnel, teaser) | `remotion/` (ver abaixo) |

Texto novo no HTML precisa de `data-i` e da tradução em `EN`. Nomes de festas, faixas e
pessoas levam `class="notranslate" translate="no"`. Textos alternativos de imagem usam
`data-i-alt`; placeholders, `data-i-ph`.

## De onde veio cada coisa

- **Release, logos, fotos, aftermovies, vídeos das festas e trechos de música**: press kit
  "Presskit Oak 2026" (dois ZIPs, 3,7 GB). Os originais não vão para o repositório.
- **Lema, número de booking e parceria com o Green Garden Festival**: bio do Instagram
  `@project_oak_` (lida em 24/11/2026: "Contrate 11 95800-8632", "Sócio proprietário:
  @greengarden.festival"). O press kit não traz contato.
- **Faixas do Spotify**: lista "Top tracks" do player do Spotify do artista (24/11/2026).
- **Selo da gravadora**: o cliente pediu para tirar o selo (Bantuh Records) do rodapé; ele não aparece mais no site.
- **Músicas**: as quatro faixas que o artista mandou em 02/12/2026 (WAV e MP3 já cortados por ele), na ordem que ele pediu: This Is Not Jazz, Swing, Baby, Baba Yaga (Oak & Alicid) e Addicted. No site saem em AAC 224 kbps.

## Idioma

Igual à página `djs/`: PT e EN escritos por nós, troca na hora, escolha guardada em
`localStorage` (`oak:idioma`). Primeira visita: navegador em português abre PT, qualquer
outro abre EN. `?lang=en` ou `?lang=pt` força o idioma. O seletor 🌐 + usa o Google Tradutor
(cookie `googtrans=/pt/<idioma>` e recarrega); o script do Google só carrega nessa hora e a
CSP libera só os endereços dele. A CSP tem `'unsafe-inline'` em `script-src` e `data:` em
`frame-src` só por causa do tradutor: ele cria um iframe `data:` com um script embutido, e
esse iframe herda a CSP da página. Sem isso a tradução carrega mas não traduz. O site em si
não tem script inline.

## Som e pulso

- O som nunca começa sozinho: "Ligar som" no topo ou o play de um trecho. Ao fim de um trecho, toca o próximo.
- Com som, um `AnalyserNode` lê os graves e escreve `--pulso` (0 a 1) no `<html>`: logo do
  topo, logo da primeira tela, ponto do BPM, túnel da seção Som e barras do botão respiram
  juntos. Sem som, um pulso de **138 BPM** (o andamento medido no trecho preferido) faz o
  mesmo, no tempo do vídeo de fundo.

## Seções

Abertura (vídeo) → primeira tela (mandala em vídeo, canhão de luz que segue o mouse) →
história (frases que acendem palavra por palavra) → som (as quatro faixas, Spotify) → eventos
(corredor: a rolagem vertical anda na horizontal por sete festas) → aftermovies (cartões em
loop; o toque abre o filme inteiro com som) → fotos → grupo de fãs → booking → press kit (travado) → rodapé.

- A abertura toca sempre que a página abre, sem botões (pedido do dono): muda, para o
  navegador deixar tocar sozinha, e no fim entra no site. Se o vídeo der erro, for bloqueado
  ou não começar em 4 s, entra no site do mesmo jeito; nunca passa de 9 s. Não existe com
  `prefers-reduced-motion`, e `?semabertura` no endereço tira a abertura (para testes).
- Vídeos só carregam perto da tela e pausam fora dela. Até 820 px (ou tela em pé) entram as
  versões de celular (`data-src-m`).
- Com `prefers-reduced-motion`: sem abertura, sem vídeo tocando sozinho, frases inteiras e o
  corredor vira uma faixa com rolagem lateral.

## Mídia

| Arquivo | O que é |
|---|---|
| `assets/video/abertura.mp4`, `abertura-v.mp4` | Abertura (12 batidas a 138 BPM): O, A e K entram um por batida, a cartola cai, as letras viram janelas para a festa e a câmera atravessa a gravata |
| `assets/video/salao.mp4`, `salao-v.mp4` | Fundo da primeira tela: as festas viradas mandala de seis gomos, loop de 16 batidas sem emenda |
| `assets/video/tunel.mp4`, `tunel-v.mp4` | Fundo da seção Som: túnel de hexágonos (o "O" do logo), entra com `mix-blend-mode: screen` |
| `assets/video/noites/<festa>.mp4`, `-m.mp4` | Corte de 6 s de cada festa (4:5), capas em `assets/img/noite-<festa>.jpg` |
| `assets/video/after/<filme>-loop.mp4` | Corte de 6 s de cada aftermovie para o cartão |
| `assets/video/after/<filme>.mp4` | Aftermovie inteiro, com som (540×960, H.264 + AAC) |
| `assets/audio/faixa-N-*.m4a` | As quatro faixas do artista (AAC 224 kbps) |
| `assets/img/` | Fotos em WebP q90 sem ampliar (versão cheia e `-m`), logo, capas, ícone e `og.jpg` |

Os cortes das festas e dos aftermovies foram feitos com o ffmpeg que vem no projeto de
vídeo (`remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe`): H.264, CRF
28 a 29, `+faststart`. As fotos saíram com o `sharp`.

## Vídeos animados (`remotion/`)

Só o código vai para o repositório (`node_modules/`, `public/` e `out/` estão no
`.gitignore`).

- `src/ritmo.js`: 138 BPM, paleta, grade de cor e os recortes de cada peça do logo.
- `src/Caleido.jsx`: caleidoscópio de seis gomos com imagens das festas.
- `src/Abertura.jsx`, `src/Salao.jsx`, `src/Tunel.jsx`: as três peças do site.
- `src/Teaser.jsx`: teaser vertical de divulgação (17 s, com o trecho preferido; o drop
  cai quando a câmera atravessa a gravata). Não vai para o site; `finalizar.js` deixa em
  `out/oak-teaser.mp4`.

Para renderizar de novo:

1. `cd project-oak/remotion && npm install`
2. Ponha em `public/`: `logo-4x.png` e `gravata-4x.png` (logo branco aumentado 4× e a
   máscara da gravata), `bantuh.png`, `faixa.wav` (o trecho preferido) e os trechos das
   festas em H.264 30 fps: `dreamon.mp4` (Dream On 5, de 10 s), `infinity.mp4` (Infinity 1,
   de 3 s), `horus.mp4` (Horus 1, de 1 s), `gg.mp4` (GG Showcase 1, de 8 s), `reveillon.mp4`
   (Réveillon 1, de 7 s), `sintetika.mp4` (Sintetika 2, de 9 s), `noite.mp4` (Noite Mágica
   4, de 1 s) e `fogo.mp4` (aftermovie principal, de 56 s). O Chrome do render não lê HEVC,
   e vários originais são HEVC.
3. `node render.mjs stills` (quadros de conferência em `out/`) e `node render.mjs videos`.
   `--so=Abertura,Salao` renderiza só essas; `--novo-bundle` depois de mudar `src/`.
   Se o Chrome do renderizador não abrir, aponte outro em `REMOTION_CHROME` (o
   `chrome-headless-shell` do Playwright funciona).
4. `node finalizar.js` recodifica para `../assets/video/` e tira as capas.

Licença do Remotion: gratuita para pessoa física e empresas de até 3 pessoas; acima disso,
precisa de licença paga (remotion.pro).

## O que falta do artista

- Confirmar o número de booking (veio da bio do Instagram, não do press kit) e, se houver,
  um e-mail.
- Nomes dos quatro trechos do press kit.
- Datas e cidades das festas (o site mostra só os nomes que estão no press kit).
- Release em inglês revisado por ele (o do site foi escrito a partir do português).
- Endereço final do SoundCloud: o link curto do release não abriu para leitura automática;
  conferir se abre no navegador.
- Domínio próprio, para tirar o `noindex`.

## Agenda e painel privado

- **Site** (`#agenda`): as datas são só tipografia (dia enorme, mês, nome do evento, cidade e UF) sobre a foto dele na floresta (`assets/img/agenda-oak.webp`) e a arte do saxofonista (`agenda-sax.webp`). Mostra só datas de hoje em diante, em ordem, e muda de idioma com a página. Sem datas: "Novas datas em breve". Código em `js/agenda.js`.
- **Painel** (`/lab/project-oak/painel/`, `noindex`): o Oak entra pelo **link privado** `.../painel/#<chave>`, adiciona, edita e remove datas e toca em "Salvar e publicar"; o site muda na hora. A chave vai depois do `#` (o navegador não manda essa parte ao servidor), fica só na aba e sai do endereço. Sem a chave, o painel mostra um aviso e não abre.
- **Banco** (`agenda-backend.sql`): fica no Supabase `amplitude-crm`, mas só com objetos novos de nome `oak_agenda*` (duas tabelas e duas funções; nenhuma tabela do CRM é tocada). Leitura pública; gravação só pela função `oak_agenda_salvar`, que confere a chave. O banco guarda só o **hash** da chave; a chave em si nunca entra no repositório (é entregue por chat). Para trocar a chave, atualize `oak_agenda_chave` (comando no fim do SQL). A URL e a chave pública (`anon`) do projeto estão em `js/agenda-config.js`; essa chave pública só lê (o próprio banco impede escrever ou ler a tabela da chave). Com a URL vazia, o site usa `agenda.json` (só leitura) e o painel avisa que não está ligado.
- **Testes**: o banco real foi testado pela API pública (ler, tentar escrever direto, chave errada, link inválido, salvar, limpar) e, antes dele, um servidor de teste que imita o contrato provou o caminho completo: chave errada bloqueia, salvar publica, datas passadas somem e o site mostra em PT e EN.

## Alterações pedidas pelo cliente (02 a 06/12/2026)

Vieram por WhatsApp (textos, áudios e prints). Foram feitas:

- Abertura e fundo da primeira tela passam a usar o **aftermovie principal** (Green Garden), que tem mais qualidade.
- "Dark progressive" virou "Progressive" (o techno ficou); a linha de cima virou "DJ, produtor, mentor e produtor de eventos" (sem "desde 2022"); saíram o "138 BPM" e o "Role".
- Foto de cartola em resolução cheia; biografia nova; quatro faixas novas; links novos do SoundCloud e do Spotify.
- "Noites" virou **Eventos**, com cidade e estado ao lado do nome, em fonte menor e fina. Entraram Amazônia 30° (Rondônia), Ohana Trip (Caraguatatuba) e saiu o GG Showcase.
- Booking: "noite" virou "evento", o número é da booker do Oak e o campo Orçamento saiu.
- Press kit: botão travado com cadeado; quem libera é a booker, depois da contratação. O ZIP e os logos deixaram de ser publicados.
- Grupo de fãs **Oak Society** (WhatsApp) e fotos novas na galeria.
- Sem granulado: o véu de ruído sobre a página saiu e todos os vídeos e fotos foram refeitos em qualidade alta (eventos em 864×1080, aftermovies em 720×1280).

Brasília (DF) · Moonshine e Euphoria · Alfenas (MG) vieram de links do Drive do artista e entraram depois. Para incluir outro evento: um `<li class="noite">` no corredor e o vídeo em `assets/video/noites/`; o contador e o comprimento da rolagem se ajustam sozinhos.

Dúvida aberta: o artista mandou duas imagens (a arte do saxofonista em PNG e uma foto grande) com "acho que essas 2 ficam massa", logo depois de falar de um efeito de site de uma referência; falta saber onde ele quer usá-las.
