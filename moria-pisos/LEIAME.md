# Moriá Pisos

Site e identidade nova da **Moriá Pisos** (@moriapisos1), loja de pisos vinílicos, laminados e
reformas no Tatuapé, São Paulo, desde 2012. Endereço: `amplitudelab.github.io/lab/moria-pisos/`.

## Páginas

| Caminho | O que é |
|---|---|
| `index.html` | Site: soluções, obras com filtro e visor, vinílico ou laminado, como trabalhamos, loja |
| `pedido/` | Aba de pedido: piso, paginação, tom, ambientes com medidas, escadas, serviços e dados. Envia tudo escrito para o WhatsApp |
| `marca/` | Plano visual: diagnóstico, direção, logo, cores, Instagram (bio, destaques, grade), peças animadas e implantação |

## De onde veio cada coisa

- **Textos e números:** só o que está no Instagram da loja (bio e legendas dos posts de jun. a nov.
  de 2026): desde 2012, Rua Tijuco Preto, 532, mais de 3.000 m² à pronta entrega, mais de 40 mil m²
  com a Ruffino, Quick-Step com garantia de até 25 anos e representante oficial, Clara Resort
  (Ibiúna), Localiza Seminovos e Academia Ômega. Nada de preço: as promoções mudam toda semana.
- **WhatsApp:** `(11) 94707-9887`, das legendas (a bio mostra `wa.me/551...` cortado). Fica em
  `js/contato.js`. **Confirmar com a loja.**
- **Fotos:** posts do Instagram da loja, baixados em resolução cheia e otimizados em `img/`
  (`<nome>.webp` até 1.400 px e `<nome>-p.webp` até 640 px). Duas fotos (`apto-nobile-quarto` e
  `apto-nobile-quarto2`) vieram de prints do celular do dono, porque o Chrome não deixou baixar
  os outros quadros dos carrosséis.
- **Fontes:** Cormorant Garamond e Manrope (SIL OFL, licenças em `fonts/`), dentro da pasta.

## Logo

`marca/gerar-logo.js` desenha o monograma (quatro réguas em chevron formando o M) e converte o
nome em curvas, gerando os SVGs de `marca/logos/` em cinco cores (claro, escuro, latão,
nogueira, branco) e três formatos (vertical, horizontal, monograma). Precisa de `opentype.js` e
dos pacotes `@fontsource/cormorant-garamond` e `@fontsource/manrope` numa pasta de ferramentas:

```bash
TOOLS=<pasta com node_modules/opentype.js e fontes/> node marca/gerar-logo.js marca/logos
```

O mesmo arquivo grava `geo.json` (a geometria do M), que o Remotion usa: depois de mudar o
desenho, copie para `remotion/src/geo.json` e tire o `geo.json` de `marca/logos/`.

## Remotion (`remotion/`)

Peças: `Abertura` e `AberturaVertical` (vinheta do logo), `ReelObra` (Reels “Obra entregue”, 15 s),
`Fundo` (janela da primeira tela do site, 16 s em loop), `Perfil` (foto de perfil), 10 capas de
destaque e 3 modelos de post. Para outra obra no Reels, troque `FOTOS_OBRA` e `FICHA_OBRA` em
`src/Reel.jsx`.

```bash
cd moria-pisos/remotion
node preparar.js          # copia fontes e fotos do site para public/ (fora do repositório)
node render.mjs tudo      # stills e vídeos em out/ (--novo-bundle depois de mudar src/)
node finalizar.js         # leva tudo para video/ e marca/pecas/ em tamanho de web
```

Neste PC o Chrome do Remotion não responde: use
`REMOTION_CHROME=<chrome-headless-shell do Playwright>`. O `node_modules` pode ser o mesmo do
ARCANNE (mesma versão 4.0.545).

## Pedido

`js/pedido.js` soma largura × comprimento de cada ambiente (ou a área informada), conta degraus à
parte e mostra o total com perda de corte: 10% em réguas retas, 15% em espinha de peixe ou
diagonal. Links do site pré-escolhem o piso ou o serviço (`pedido/?piso=laminado`,
`?servico=escada`). O rascunho fica no `localStorage` do aparelho (`moria-pedido:v1`).

## Pacotes `.zip`

`marca/pecas/moria-kit-marca.zip` (logos em SVG e PNG) e `marca/pecas/moria-capas-destaques.zip`
(foto de perfil e as 10 capas) são feitos à mão: refaça se mudar o logo ou as capas.

## Regras do grupo

`noindex`, tudo dentro da pasta, CSP sem script inline (`script-src 'self'`) e sem `style=""` no
HTML (`style-src 'self'`), e só a assinatura “Site feito por Amplitude Lab” no rodapé.
