# Macedo · inventário do material

Press kit recebido em 30/11/2026 (`Presskit Macedo MX-20261130T142913Z-1-001.zip`, 88 MB), mandado
pelo dono no chat. Os originais **não vão para o repositório**; só as versões otimizadas em `assets/`.

## Texto

| Arquivo | Uso |
|---|---|
| `Bio Macedo.docx` | Release (dois parágrafos): "O mineiro que conquistou o Brasil e o mundo", os hits Balango Dango, Joia de Lotus, Abdução Remix e Cascavel do Deserto, milhões de plays, a energia dos sets. Vira a bio do site e o release; EN e ES são traduções |

## Fotos (estúdio, fundo escuro, 4016 × 6016)

| Nº | Original | Como é | Onde entra |
|---|---|---|---|
| 01 | `DSC_8572.jpeg` | Camiseta preta, mãos em prece, sorrindo | Quem é · varal |
| 02 | `DSC_8578.jpeg` | Camiseta preta e colar de pérolas, mãos cruzadas | Cartaz Comic Trance · varal |
| 03 | `DSC_8592.jpeg` | Camisa vermelha e preta, mãos entrelaçadas | Cartaz Árvore da Vida · Prensa · varal |
| 04 | `DSC_8604.jpeg` | Camisa vermelha, apontando para a câmera | Cartaz e vídeo do Hipnótica · varal |
| 05 | `DSC_8616.jpeg` (e a cópia igual `DSC_8616(1).jpeg`) | Jaqueta jeans, camiseta branca, óculos escuros | Capa (Prensa, abertura, imagem de redes) · cartaz Maze a Delic · varal |
| 06 | `DSC_8646.jpeg` | Jaqueta jeans, corpo inteiro, mãos à frente | Varal |
| 07 | `DSC_8650 copiar.jpeg` | Jaqueta jeans, corpo inteiro, apontando | Cartaz After do Pedrinho · varal |
| 08 | `DSC_8655.jpeg` | Jaqueta jeans, óculos, mãos nos bolsos | Prensa · varal |

No site: `assets/img/fotos/NN.webp` (1000 px) e `NN-m.webp` (600 px). No press kit para baixar:
2400 px de altura.

## Logos

| Arquivo | Uso |
|---|---|
| `Logo Macedo/IMG_7808.PNG` (branco) e `IMG_7809.PNG` (preto), 3000 × 3000 | MACEDO com o smiley amarelo do acid house no lugar do último O. Recortado (2621 × 558): `logo.webp`, `logo-preto.webp`, e os PNG do press kit. O smiley foi recortado em círculo para o favicon e os ícones, e **redesenhado em vetor** (SVG no `gerar.js`) para os usos grandes: o original tem só 282 px |
| `Logos Agencias/IMG_7789.PNG` e `IMG_7790.PNG` | Old Skull, branco e preto (letra pincelada) |
| `Logos Agencias/IMG_7860.PNG` | BRZ (branco), a BRZ Talent do booking |

## Vídeos

O press kit não trouxe vídeo. Todo o movimento do site sai do Remotion (abertura, capa viva) e do
navegador (retícula, mandala, mural). O set do Hipnótica 2026 é o vídeo do YouTube dele, aberto sem
cookies só quando a pessoa pede.

## Áudio

`Macedo - Balandodango ISMSTR v2.wav` (7:07, 44,1 kHz, 75 MB), mandado pelo dono no chat em
30/11/2026. O WAV não vai para o repositório. Medições:

- **144 BPM** (pente de fase fixo nos trechos com bumbo; 144,000 do primeiro ao último drop).
- Intro e break longos até 106,87 s; drops (graves entrando no começo de compasso) em
  **106,869 · 146,869 · 240,203 · 333,536 · 386,869 s** do master. Breakdowns de 200 a 240 s e de
  308 a 332 s.
- No site vai `assets/audio/balango-dango.m4a` (AAC 160 kbps, 5:27): o master cortado em
  100,2025 s, que é **16 batidas antes do primeiro drop**. Assim a faixa e a abertura começam juntas.
  No arquivo cortado o bumbo cai em 0,005 s + n × 0,4167 s e os drops em 6,672 · 46,672 · 140,005 ·
  233,338 · 286,672 s (é o que está em `dados.json`). No fim, a página volta para o primeiro drop.
- Para refazer o corte: `ffmpeg -ss 100.2025 -i "Macedo - Balandodango ISMSTR v2.wav" -c:a aac -b:a 160k -movflags +faststart -f mp4 balango-dango.m4a`.
