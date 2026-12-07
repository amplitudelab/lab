# Kay Massucato · site

`amplitudelab.github.io/lab/kay-massucato/` · `noindex` · só em português.

## De onde veio cada coisa

Press kit "KAY MASSUCATO - PRESSKIT" (ZIP de dez 2026, ~1 GB, fora do repositório):

| No press kit | No site |
|---|---|
| `RELEASE/RELEASE - DJ KAY MASSUCATO.docx` | todo o texto da página (e `<template id="release">`) |
| `FOTOS NOVAS/` (6 fotos de estúdio, até 1672 × 2508) | `assets/img/fotos/*.webp` (860 e 480 px) |
| `LOGO/` (fênix rosa, branca, preto e branco) | `assets/img/logo-*.webp`, `logo-mapa.png`, ícones |
| `VIDEOS/` (4 vídeos em pé, HEVC) | `assets/video/` (cortes H.264) e `assets/img/quadros/` |
| `Tracks Flyers _ Motions/Track 2..wav` (7 min 3 s) | `assets/audio/kaybaile.m4a` (trecho de 3 min 21 s) |

- `95C2E54D-….png` é um JPEG com extensão errada; `imagens.js` lê pelo conteúdo.
- `IMG_7654.png` e `IMG_8856.png` têm a marca "Dola AI" embaixo à direita: saem cortadas em 92,5 % da
  altura, no site e no ZIP.
- `IMG_2401.MOV` é HDR (HLG/BT.2020): `midia.js` faz tonemap para SDR.
- Correção de português no release: "seu brilho **vem** se destacando" → "vêm".

## A faixa

"Track 2" (nome do arquivo; **título a confirmar com a Kay**). 142,9 BPM, primeiro drop em 66,083 s,
segundo em 185,25 s. O trecho da página vai de 32 batidas antes do primeiro drop até a entrada do
breakdown seguinte (480 batidas), então a repetição cai num breakdown. No trecho o drop fica em
13,436 s.

## Como a página anda no tempo da faixa

| Momento | Trecho da faixa | O que acontece |
|---|---|---|
| Entrada | 10,077 → 13,436 s (8 batidas) | **Segurar** toca a subida; as brasas viram a fênix, que esquenta do cinza ao rosa. Soltar pausa e esfria; segurar de novo continua de onde parou. As 8 brasas embaixo acendem uma por batida. |
| Abertura | 13,436 → 20,153 s (16 batidas) | Vídeo do Remotion (`abertura.mp4`, `abertura-v.mp4` em pé), começa no drop e segue o relógio da faixa. |
| Site | de 20,153 s em diante | O fundo (`fundo.mp4`, 32 batidas) começa no zero e fica preso à faixa: 480 batidas = 15 laços, então ele não sai do tempo nem quando a música repete. |

O último quadro da abertura é o primeiro do fundo (mesmo clipe, mesmo recorte, a fênix no mesmo
lugar do logo da primeira tela: centro, 46 % da altura, 40 % da largura; 84 % em pé).
Sem som (ícone no canto da entrada), segurar anda pelo relógio da página e soltar esfria devagar.
`?semabertura` ou um `#seção` no endereço pulam a entrada; `Esc` e "pular" também.

## Remotion

`remotion/` (Remotion 4.0.545): **Abertura** e **Fundo**, cada um em 1920 × 1080 e 1080 × 1920. O
andamento fica em `remotion/src/ritmo.js`; os clipes de pista, em `remotion/src/Fundo.jsx` e
`Abertura.jsx`. `public/` não vai para o repositório: `preparar.js` monta a pasta a partir do press
kit (os vídeos HEVC viram cópias H.264, porque o Chrome do Remotion não lê HEVC).

```bash
cd kay-massucato/remotion
npm install
FFMPEG=$(pwd)/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe node preparar.js "<pasta KAY MASSUCATO - PRESSKIT>"
REMOTION_CHROME=<chrome-headless-shell do Playwright> node render.mjs stills   # quadros em out/
REMOTION_CHROME=<...> node render.mjs videos                                   # masters em out/
node finalizar.js                                                              # leva para ../assets
```

## Refazer a mídia

```bash
# vídeos, quadros e áudio (ffmpeg do Remotion: tem libx264, libfdk_aac e zscale; não tem afade)
FFMPEG=<...>/ffmpeg.exe node kay-massucato/midia.js "<pasta KAY MASSUCATO - PRESSKIT>" [--so=pista,pista-m,quadros,aftermovie,audio]
# fotos, logos, ícone, imagem de compartilhamento e a pasta do press kit
NODE_PATH=<pasta com sharp>/node_modules node kay-massucato/imagens.js "<pasta KAY MASSUCATO - PRESSKIT>"
```

O ZIP (`assets/press/kay-massucato-presskit.zip`) é feito à mão a partir da pasta
`kay-massucato-presskit/` que `imagens.js` deixa ao lado do press kit, mais
`release/release-kay-massucato.txt`. Use caminhos com `/` (o `Compress-Archive` do PowerShell 5 grava
`\`, que quebra no Mac). Se mudar o tamanho, troque o "2,4 MB" do botão.

## Pendências com a artista

- Título da faixa (e se pode tocar na página).
- Cidade e agência, se houver; o site não diz nada que o release não diga.
- WhatsApp de booking, se ela quiser; hoje o pedido vai por e-mail.
