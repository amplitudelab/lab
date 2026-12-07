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
13,436 s; quem entra com som começa 16 batidas antes (6,718 s) e a fênix se forma no drop.

## Refazer a mídia

```bash
# vídeos, quadros e áudio (ffmpeg do Remotion: tem libx264, libfdk_aac e zscale; não tem afade)
FFMPEG=<...>/ffmpeg.exe node kay-massucato/midia.js "<pasta KAY MASSUCATO - PRESSKIT>" [--so=heroi,pista,pista-m,quadros,aftermovie,audio]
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
