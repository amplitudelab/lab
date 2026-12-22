# Angel D-Nix · site oficial

Site da DJ e produtora **Angel D-Nix** (Daniela Lima), Progressive Trance, no grupo "Sites de
clientes" da Amplitude Lab: `amplitudelab.github.io/lab/angel-dnix/` (português) e
`.../angel-dnix/en/` (inglês). Fontes e fotos ficam nesta pasta; **vídeos e áudios ficam no
repositório `amplitudelab/media-angel-dnix`** (mesmo domínio, endereço em `site.midia` de `dados.json`).
Sem CDN e sem biblioteca. Para gerar mídia ou ver o site no computador, clone os dois repositórios lado a
lado e sirva a pasta que contém ambos.

**A ideia: luz e pista.** O site abre claro, em porcelana e no azul-gelo do logo (o mesmo branco do
ensaio de estúdio), e o triângulo do símbolo vira uma janela para a pista do Ted à noite, filmada em
4K. A rolagem abre o triângulo até a pista tomar a tela: é a passagem do estúdio para a noite. O
site depois vai escurecendo (Faixas, Pista) e amanhece de novo nos Retratos, no Booking e no Press
kit. O destaque dela como mulher na cena vem do remix **"God is a Woman"**: a seção mostra a pista
por dentro das letras gigantes.

| Seção | O que é |
|---|---|
| Abertura | Começa sozinha, já com "Sayná" 16 batidas antes do drop. Vídeo do Remotion: três feixes desenham o triângulo, o logo se revela e o clarão cai no drop |
| Início | O triângulo-janela com o vídeo do Ted no mesmo segundo da música; abre com a rolagem |
| 01 · Quem é | A bio do release, a frase em destaque acendendo palavra por palavra |
| 02 · O remix | "God is a Woman" com o vídeo por dentro das letras |
| 03 · Faixas | Sayná inteira e prévias de 40 s de Aria, Samaya, God is a Woman e Drogas e Rosas |
| 04 · Pista | Uma categoria só: ela na pista, em oito vídeos de sete festas (Ted, Horus, Anaya, Arcadia, Clubin, Arena Épico, Holli). Anaya, Arcadia e Clubin abrem o aftermovie |
| 05 · Retratos | Ensaio de 2026 e fotos de evento; o toque abre a foto grande |
| 06 · Booking | Pedido de data que abre o WhatsApp com a mensagem pronta (e-mail como segunda opção) |
| 07 · Press kit | Trancado: só a Agência Snake envia. O botão abre a DM da Snake no Instagram |

## Como mexer

| Quero mudar… | Onde |
|---|---|
| Faixas, vídeos da pista, fotos, contato, redes, agência | `dados.json` |
| Textos | `locales/pt-BR.json`, `locales/en.json` |
| Formas de onda das faixas | `onda.json` (energia dos graves por compasso ou batida) |
| Estrutura da página (HTML) | `gerar.js` |
| Visual | `css/site.css` |
| Comportamento (abertura, som, sincronia, triângulo, faixas, retratos, pedido) | `js/app.js` |
| Escolha de idioma na chegada | `js/idioma.js` |

Depois de mudar `dados.json`, `onda.json`, `locales/` ou `gerar.js`, rode:

```bash
node angel-dnix/gerar.js
```

Ele reescreve os dois `index.html`, `sitemap.xml` e `robots.txt`. **Não edite os `index.html` à
mão.** O único script inline é o `js/idioma.js`, que o gerador embute no `<head>` e cujo hash ele
mesmo calcula para a CSP. A CSP é `style-src 'self'`: nada de `style=""` no HTML (valores por
elemento vão em `data-*` e o `app.js` passa para variáveis CSS).

Regras de conteúdo: campo vazio não aparece e nada é inventado. Todo texto sai do release. Nomes de
faixas, festas e pessoas não se traduzem.

**Contato.** E-mail e WhatsApp vieram da bio do Instagram dela (Bookings), em `contato` de
`dados.json`: **confirmar com a artista se o número é WhatsApp**. O formulário abre o WhatsApp com o
pedido escrito; sem WhatsApp, abre o e-mail. Redes: Instagram dela e da Agência Snake (passados pelo
dono).

## Abertura com som

A abertura roda sozinha ao chegar e tenta ligar Sayná no mesmo instante. Quase todo navegador só deixa
tocar som depois do primeiro toque na página (é regra do navegador, o site não tem como passar por
cima): nesse caso a abertura segue muda, aparece "Toque para ligar o som" no alto, e o primeiro toque
(ou tecla) em qualquer lugar **recomeça a abertura do zero junto com a música**, para o logo se
desenhar com som e o clarão cair no drop. Com o som liberado, a abertura espera a música (até 2,5 s)
para os dois saírem juntos. Se nem o vídeo mudo puder tocar sozinho (modo de economia do iPhone), a
abertura fica no primeiro quadro com o aviso até o toque. Fechada a abertura sem som, o botão de som do topo
pulsa e o primeiro toque liga a faixa 8 batidas antes do drop. Quem desliga o som no botão não é
religado por toque nenhum.

A abertura fecha com rolagem do mouse, deslize de verdade no celular (mais de 50 px: o tremor do dedo
num toque não fecha), Esc, seta para baixo, "Pular" ou no fim do vídeo. O prazo de segurança conta a
partir do vídeo andando, então rede lenta não corta a abertura antes do drop. O vídeo da primeira tela
só começa a baixar quando a abertura já tem o bastante para ir até o fim. `?semabertura`
ou um `#seção` no endereço pulam a abertura. O `AudioContext` (que lê os graves) só nasce depois de um
toque: criado antes, ele fica suspenso e emudece a música.

## Qualidade de imagem e vídeo

Pedido do dono: nada granulado nem com qualidade reduzida. Por isso:

- Todos os cortes partem dos originais em 4K e são reduzidos com `lanczos`, em H.264 (`preset slow`,
  `tune film`, **crf 22**, teto de 5 Mb/s). Comparando quadro a quadro, crf 22 não se distingue do
  original na tela.
- A primeira tela (1min40) usa 1920×1080 com teto de 4 Mb/s (48 MB) no computador e um recorte quadrado de 1080×1080 no celular, sempre
  tirados do 4K (o celular não recebe uma versão "pior", recebe um enquadramento próprio).
- Os aftermovies vão em 1080×1920, crf 23 com teto de 3,8 Mb/s e áudio AAC de 160 kb/s.
- Os vídeos verticais da Pista são clipes de 6 s em 720×1280 a 30 quadros; Ted e Horus vão em 16:9.
- Fotos em 2400 px (celular 1200 px), WebP q86.
- Vídeos em HDR HLG ficaram de fora: convertidos, ficavam lavados.

Tudo sai de um comando só, que lê a pasta do press kit extraída:

```bash
node angel-dnix/midia.js "<pasta>/Angel D-Nix PressKit"            # tudo
node angel-dnix/midia.js "<pasta>/Angel D-Nix PressKit" --so=heroi,audio
```

Ids de `--so`: `audio`, `heroi`, `god`, `ted`, `horus`, `noites` (os verticais da Pista), `filmes`. Use o `ffmpeg` que vem
com o Remotion (`remotion/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe`); o script já
procura por ele.

## Sincronia do som com o vídeo

O vídeo da pista do Ted (`12_sayna.mp4`) tem o master de Sayná no áudio, a 34,665 s de diferença
(tempo do vídeo = tempo da faixa + 34,665 s, por correlação dos graves). O corte `heroi.mp4` começa
16 batidas antes do drop, então:

- o corte vai de 36,996 s a 137,695 s da faixa (240 batidas, 1min40, até o segundo drop): tempo do
  vídeo = tempo da faixa − 36,996 s;
- se a música passar do segundo drop, o vídeo volta ao primeiro drop (6,713 s do corte) e repete as
  224 batidas até o segundo. Antes, com um corte de 20 s, ele repetia o mesmo trecho de 13 s.

O `app.js` confere a diferença a cada 200 ms. Diferença pequena (acima de 30 ms) se corrige
acelerando ou freando o vídeo em 7%, sem pulo visível; só acima de 0,4 s (0,12 s na abertura, ou na
emenda do laço) ele busca o ponto certo, e nunca duas buscas em menos de 1,5 s nem antes de o vídeo
estar pronto (busca em cima de busca vira um ciclo de pulos). Quadro-chave a cada 24 quadros (1 s)
para a busca ser barata. Medido no teste: fica em torno de 20 ms. Sem som, o vídeo repete o laço do drop
sozinho. A abertura segue o mesmo relógio: o clarão cai no drop.

## Pulso

Com o som ligado, um `AnalyserNode` lê os graves e escreve `--bumbo` só nos blocos `[data-pulso]`
que estão na tela. Sem som, um pulso sintético em 143 BPM; no celular sem som, nenhum pulso. O botão
do canto (HUD) para o movimento, e `prefers-reduced-motion` desliga abertura, vídeos e pulso.

## Remotion

Em `remotion/` (Remotion 4, 143 BPM, andamento em `src/ritmo.js`):

| Peça | Formato | Uso |
|---|---|---|
| `Abertura` | 1920×1080 | Abertura no computador |
| `AberturaVertical` | 1080×1920 | Abertura no celular |
| `Compartilhar` | 1200×630 (imagem) | Imagem de compartilhamento |

```bash
cd angel-dnix/remotion
npm install
node render.mjs stills      # quadros de conferência em out/
node render.mjs             # renderiza tudo em out/
node finalizar.js           # codifica para media-angel-dnix/video e copia a imagem para assets/img
```

Se o Chrome do Remotion não abrir, aponte `REMOTION_CHROME` para um Chrome headless (por exemplo o
do Playwright). `public/` e `out/` não vão para o repositório; `render.mjs` copia para `public/` o que
precisa de `assets/` e `fonts/`.

## Press kit

O press kit **não fica no site**: é enviado só pela Agência Snake. A seção mostra o aviso e o botão
"Pedir à Snake", que abre a DM da agência no Instagram (`agencia.dm` em `dados.json`). O ZIP e os
logos em PNG que ficavam em `assets/press/` saíram do site (o ZIP antigo ainda existe no histórico do
git).
