# Éden · site oficial

Site do DJ **Éden** (Nathan Santos, Progressive e Melódico), no grupo "Sites de clientes" da
Amplitude Lab: `amplitudelab.github.io/lab/eden/` (português) e `.../eden/en/` (inglês). Tudo fica
nesta pasta (fontes, fotos, vídeos, áudio), sem CDN, sem biblioteca e sem nada de fora.

**A ideia:** o release resume o Éden numa frase, "da introspecção melódica ao ápice dançante do
progressive". O site é essa jornada. A música da página é o próprio Éden ao vivo (o vídeo do
festival): o toque da entrada liga a gravação no breakdown, 16 batidas antes do drop, e a abertura
feita no Remotion desenha o lótus do logo no silêncio e abre a janela para o festival no drop. Na
primeira tela, o vídeo que se vê é o som que se ouve, no mesmo segundo. Na seção "A jornada", a
rolagem passa por cinco noites e **abre o filtro do som**: começa abafado (introspecção) e chega
inteiro no ápice.

## Como mexer

| Quero mudar… | Onde |
|---|---|
| Contatos, redes, vídeos da jornada, filmes, fotos dos retratos, quadros da galeria, influências | `dados.json` |
| Textos em português | `locales/pt-BR.json` |
| Textos em inglês | `locales/en.json` |
| Estrutura da página (HTML) | `gerar.js` |
| Visual | `css/site.css` |
| Comportamento (entrada, som, filtro, cenas, galeria, player, booking) | `js/app.js` |
| Escolha de idioma na chegada | `js/idioma.js` |

Depois de mudar `dados.json`, `locales/` ou `gerar.js`, rode:

```bash
node eden/gerar.js
```

Ele reescreve `index.html`, `en/index.html`, `sitemap.xml` e `robots.txt`. **Não edite os
`index.html` à mão.** O único script inline é o `js/idioma.js`, que o gerador embute no `<head>` e
cujo hash ele mesmo calcula para a CSP. A CSP é `style-src 'self'`: o HTML não tem `style=""`;
valores por elemento vão em `data-*` e o `app.js` os passa para variáveis CSS.

Regras de conteúdo: campo vazio não aparece, e nada é inventado. Nomes de pessoas, artistas e
agências não se traduzem.

## De onde veio cada coisa

- **Release, fotos, logos antigos, logo da Poiesis e 5 vídeos**: pasta "PRESSKIT - ÉDEN" no Google
  Drive (baixada em 29/11/2026). **Logo novo e vídeo do festival**: mandados pelo dono no chat.
  Inventário completo em `INVENTARIO.md`.
- **Logo novo**: veio em JPG com o xadrez de "transparente" desenhado. A tinta preta virou canal
  alfa (limiar entre cinza 28 e 172). Versões branca e preta, o lótus sozinho (`lotus.webp`, do
  x 1138 em diante) e as letras sozinhas (`letras.webp`, só para o Remotion).
- **Música da página**: o som do vídeo do festival (ver "Som").
- **Perfis públicos**: procurei SoundCloud e Instagram do Éden e da Poiesis Bookings e não achei
  nada que desse para confirmar. Por isso o site não tem redes nem contato direto.

## O que falta do artista

1. **Contato de booking**: e-mail, WhatsApp ou Instagram (dele ou da Poiesis Bookings). Sem
   nenhum, o formulário só monta e copia o pedido. Com um, preencha `contato` em `dados.json` e o
   botão passa a abrir a conversa.
2. **Redes**: Instagram, SoundCloud, Spotify… (`redes` em `dados.json`, aparecem no rodapé).
3. **Nomes dos eventos** dos vídeos (hoje os títulos descrevem o que aparece).
4. Uma **faixa dele** (produção ou set gravado direto da mesa) para trocar o som de celular da página.
5. Fotos maiores: os vídeos são de 480 px e as fotos têm cerca de 1000 px.

## Idioma

Igual ao ARCANNE e ao Impact Groove: duas páginas estáticas (`/eden/` e `/eden/en/`). A escolha
manual (PT/EN no topo) fica em `localStorage` (`eden:idioma`). Sem escolha, a raiz em português
redireciona conforme o idioma do navegador, com o fuso só de desempate. `?idioma=fixo` desliga o
redirecionamento (para testes).

## Som

- **A gravação**: `assets/audio/eden-ao-vivo.m4a`, o som do vídeo do festival (87 s). 145 BPM,
  bumbo em 0,276 s, drop em 47,448 s. Valores em `dados.json` (`som`).
- **A entrada**: o navegador não deixa som começar sem um toque. A página abre em "Toda jornada
  começa no silêncio." com o botão "Entrar no Éden". O toque liga a gravação em 40,827 s (16
  batidas antes do drop) e dispara a abertura, que segue o relógio da gravação. "Entrar sem som"
  também existe.
- Se a abertura não começar em 4 s, a página abre; nunca passa de 11 s. Clique, tecla ou rolagem
  pulam a abertura. `?semabertura` tira a entrada e a abertura, e quem chega por um link com
  `#seção` entra direto.
- **Laço**: depois do drop, a gravação repete de 47,448 a 85,517 s (23 compassos inteiros).
- **Primeira tela**: `ao-vivo.mp4` é o mesmo vídeo, do segundo 40 em diante, sem som. Com o som
  ligado, ele segue o relógio da gravação; sem som, repete sozinho o trecho do drop.
- **Pulso**: um `AnalyserNode` lê os graves antes do filtro. A posição na grade (145 BPM) diz se é
  bumbo ou baixo: `--bumbo` e `--baixo` no `<html>`. Sem som, um pulso sintético mais suave.
- **Filtro**: um passa-baixa (`BiquadFilter`). Em "Quem é" fica em 2,6 kHz, no booking em 5 kHz e
  no press kit em 3,2 kHz (`data-filtro`). Na jornada, cada noite tem o seu (`hz` em
  `dados.json`: 650 Hz, 1,3 kHz, 2,8 kHz, 6,5 kHz e aberto) e o som desliza de uma para a outra
  no fim de cada trecho. O HUD e a barrinha "Som" da jornada mostram quanto está aberto
  (`--filtro`).
- **Parar o movimento** (botão do HUD) congela pulso, animações e vídeos.

## Remotion

Duas peças em `remotion/` (o mesmo esquema do Impact Groove):

| Composição | Tamanho | O que é | No site |
|---|---|---|---|
| `Abertura` / `AberturaVertical` | 1920×1080 / 1080×1920, 24 batidas (9,9 s) | Caule de luz, lótus desenhado de baixo para cima, letras saindo da névoa, flash no drop e a janela em arco abrindo para o festival (no mesmo segundo da gravação) | `abertura.mp4`, `abertura-v.mp4` |
| `Jardim` / `JardimVertical` | 1920×1080 / 720×1280, 32 batidas (13,2 s) | Aurora, pólen e uma mandala de oito lótus, em laço sem emenda | Fundo da primeira tela (`jardim.mp4`, `jardim-m.mp4`) |

Para renderizar: `remotion/public/` precisa de `festival.mp4` (cópia H.264 30 fps do vídeo do
festival), `lotus.webp`, `letras.webp` e `logo.webp` (copie de `assets/img/`). A pasta
`node_modules` é a mesma dos outros projetos Remotion (junção). Depois:

```bash
cd eden/remotion
node render.mjs stills      # quadros de conferência em out/
node render.mjs videos      # masters em out/
node finalizar.js           # leva para ../assets/video e tira as capas do jardim
```

As capas do jardim saem em JPG; converta para `assets/img/jardim.webp` e `jardim-m.webp` com o
sharp (qualidade 70).

## Peso por aparelho

- Celular: vídeos `-m` na jornada e no jardim, fotos sem a versão grande (`srcset`), abertura
  vertical. A primeira tela no celular é o próprio vídeo do festival em tela cheia.
- Os vídeos de fundo só carregam perto da tela e pausam fora dela; os da jornada carregam um de
  cada vez (o atual e o próximo).
- Os filmes com som (`assets/video/filmes/`) só carregam quando a pessoa toca em "Assistir".

## Testes

Sempre em 1440 px e 390 px: sem rolagem lateral, sem erro de script. Ver o resultado das últimas
medições em "Medições" abaixo.

## Medições

Rodada de 29/11/2026, servidor local, Playwright e Lighthouse (Chromium do Playwright):

- 1440 px e 390 px: sem rolagem lateral (`scrollWidth - innerWidth = 0`) e sem erro de script,
  com e sem a entrada.
- Lighthouse celular: desempenho 82, acessibilidade 100, boas práticas 100, SEO 66 (o `noindex`
  é de propósito). LCP 3,4 s, CLS 0.
- Lighthouse desktop: 97 / 100 / 100 / 66. LCP 0,8 s, CLS 0,003.
- Peso no repositório: cerca de 74 MB, quase tudo vídeo (filmes com som 54 MB, só carregam no
  "Assistir"). Fica de fora: `remotion/public/` (cópias de trabalho) e `remotion/out/` (masters).
- Uma lição desta rodada: filtro CSS (`filter`) numa camada animada da entrada derrubava o
  desempenho no celular de 82 para 45. Não ponha `filter` em camada com `animation`.
