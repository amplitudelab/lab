# Éden · site oficial

Site do DJ **Éden** (Nathan Santos, Progressive e Melódico), no grupo "Sites de clientes" da
Amplitude Lab: `amplitudelab.github.io/lab/eden/` (português) e `.../eden/en/` (inglês). Tudo fica
nesta pasta (fontes, fotos, vídeos, áudio), sem CDN, sem biblioteca e sem nada de fora.

**A ideia (reforma de 27/12/2026):** o teto do festival em que ele tocou já é uma flor. O site faz
uma flor viva com os vídeos dele: cada pétala é a gravação espelhada, desenhada em WebGL, e ela
acompanha a página inteira. A primeira tela começa com o contorno do logotipo no escuro; o toque liga
a gravação 16 batidas antes do drop, o logotipo se preenche e, no drop, a flor abre. Na jornada, a
rolagem abre a flor e o filtro do som juntos. Retratos e press kit são claros (o amanhecer).

**Logotipo: só inteiro.** Pedido do dono: a versão cortada (o lótus solto, ou as letras sem ele) não se
usa em lugar nenhum. O logo completo foi vetorizado a partir do JPG: `assets/logo.json` (peças, para a
animação) e `assets/press/eden-logo-*.svg`. A largura dele é limitada pela tela, com folga dos lados.

## Como mexer

| Quero mudar… | Onde |
|---|---|
| Contatos, redes, vídeos da jornada, filmes, fotos dos retratos, quadros da galeria, influências | `dados.json` |
| Textos em português | `locales/pt-BR.json` |
| Textos em inglês | `locales/en.json` |
| Estrutura da página (HTML) | `gerar.js` |
| Visual | `css/site.css` |
| Comportamento (entrada, som, filtro, jornada, retratos, player, booking) | `js/app.js` |
| A flor (shader) | `js/flor.js`; posição, tamanho, abertura, cor e luz por seção em `data-flor` / `data-flor-m`, no `gerar.js` |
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
- **Logo novo**: veio em JPG com o xadrez de "transparente" desenhado; virou transparência e depois vetor.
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
- **A entrada**: o navegador não deixa som começar sem um toque. O toque liga a gravação em 40,827 s
  (16 batidas antes do drop) e a flor abre quando o relógio dela chega ao drop. "Entrar sem som" abre
  em 2,8 s. "Pular a abertura", tecla ou rolagem levam direto ao drop. `?semabertura` tira a entrada,
  `?semflor` testa a página sem WebGL, e quem chega por um link com `#seção` entra direto.
- **Laço**: depois do drop, a gravação repete de 47,448 a 85,517 s (23 compassos inteiros).
- **Vídeo da flor**: `ao-vivo.mp4` (`-m` no celular) é o mesmo vídeo, do segundo 40 em diante. Com o som
  ligado ele segue o relógio da gravação; sem som, repete o trecho do drop.
- **Pulso**: um `AnalyserNode` lê os graves antes do filtro e a flor respira no bumbo. Sem som, um pulso
  sintético mais suave.
- **Filtro**: um passa-baixa (`BiquadFilter`). Em "Quem é" fica em 2,6 kHz, no booking em 5 kHz e
  no press kit em 3,2 kHz (`data-filtro`). Na jornada, cada noite tem o seu (`hz` em
  `dados.json`: 650 Hz, 1,3 kHz, 2,8 kHz, 6,5 kHz e aberto) e o som desliza de uma para a outra
  no fim de cada trecho.
- **Parar o movimento** (botão de pausa no topo) congela pulso, animações e vídeos.

## Remotion

A pasta `remotion/` é da versão anterior (abertura e jardim com o lótus solto) e **não alimenta mais o
site**.

## A jornada

Cinco noites em um lótus (`.lotus`, uma `.petala` por item de `jornada` em `dados.json`). A rolagem gira
as pétalas em torno da base (`giraLotus`, em `js/app.js`), a da frente é a etapa atual e o leque vai de
botão a flor aberta. Os nomes ao lado são botões que levam à etapa. **O texto nunca fica por cima do
vídeo**: a versão anterior, com o vídeo em retângulo e a palavra na frente, foi recusada pelo dono
("aba de slides").

## Peso por aparelho

- A flor começa em até 1,5x (1,25x no celular) e baixa a resolução sozinha se os quadros atrasarem. Sem
  WebGL, fica a imagem `assets/img/flor.webp`. Com movimento reduzido, um quadro parado por seção.
- Ela não é desenhada atrás das seções claras, e o vídeo dela pausa.
- Os vídeos da jornada carregam um de cada vez (o atual e o próximo); as prévias de "Ao vivo", só quando
  a noite se abre; os filmes com som, só no toque.
- `.claro` não leva `position`: com ela o Chromium deixa de desenhar a flor logo acima do bloco.

## Testes

Sempre em 1440 px e 390 px: sem rolagem lateral, sem erro de script. Ver o resultado das últimas
medições em "Medições" abaixo.

## Medições

Rodada de 27/12/2026, Playwright (Chromium, GPU por software): 1440, 1024, 390 e 360 px sem rolagem
lateral e sem erro de script; vídeo e som com 0,03 a 0,04 s de diferença depois do drop. Desempenho em
aparelho real e Lighthouse ainda não foram medidos nesta versão.
