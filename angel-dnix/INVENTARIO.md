# Angel D-Nix · inventário do material

Press kit recebido em 07/12/2026, em quatro ZIPs ("Angel D-Nix PressKit-20261207T094012Z-1-001" a
"-004"). Os originais (fotos em alta, vídeos 4K, WAVs) **não vão para o repositório**; ficam só as
versões otimizadas em `assets/`. Para refazer qualquer corte, extraia os ZIPs numa pasta e rode
`node angel-dnix/midia.js "<pasta>/Angel D-Nix PressKit"`.

## O que veio

| Pasta do press kit | Conteúdo | Uso no site |
|---|---|---|
| Foto | Ensaio de estúdio (fundo branco e um de fundo azul), ajustes e fotos de evento | 11 retratos + 4 de evento em `assets/img/fotos/` |
| Logo Angel D-Nix | Logotipo e símbolo (triângulo) em branco, preto e 3D | `assets/img/marca/` (os PNG não ficam no site: o press kit é com a Snake) |
| Logo agência | Logo da Snake | `assets/img/marca/snake.webp` |
| Músicas | Sayná, Aria, Samaya (Angel D-Nix & Drop), God is a Woman (remix), Drogas e Rosas (Arcanne & Angel D-Nix Remix) | Sayná inteira e prévias de 40 s das outras |
| Release | Texto em português | Toda a bio do site (o inglês foi traduzido daqui) |
| Vídeos / AFTERMOVIE | Aftermovies de Anaya, Arcadia e Clubin | Os três abrem em tela cheia na Pista |
| Vídeos / VÍDEOS TOCANDO | Anaya, Arena épico, Horus, arcadia, holli, pista noite ted, ted | Primeira tela, God is a Woman e Pista |

## Fotos

| Arquivo no site | Original |
|---|---|
| 01 | `_MG_4325 (1)` |
| 01-largo | `ajustes/_MG_4325.png` (enquadramento largo, usado na capa e no Compartilhar) |
| 02 | `4409 (2)` |
| 03 | `4436` (fundo azul, moletom da borboleta) |
| 04 | `4475` (blusa de estrelas) |
| 05 | `4347` |
| 06 | `4316-2` |
| 07 | `4398 (3)` |
| 08 | `ajustes/4318-2` |
| 09 | `4368 (1)` |
| 10 | `4478 (2)` |
| 11 | `fotos/foto.jpg` |
| e1 | `ANAYA GARDEN-467` |
| e2, e3, e4 | `IMG_6042`, `IMG_6043`, `IMG_6041` |

Cada foto tem a versão de 2400 px (WebP q86) e a de 1200 px (`-m`, q82), com nitidez leve depois da
redução. O recorte automático do fundo foi testado e descartado (gradiente do estúdio e cabelo): as
fotos entram inteiras.

## Medições do áudio

| Faixa | BPM | Drop usado | Observação |
|---|---|---|---|
| Sayná (Original Mix) | 143 | 43,709 s | Fase da batida 0,073 s; drops em 43,709 · 137,695 · 164,549 · 228,325 · 258,535 s; 5:17 |
| Aria | 143 | 53,783 s | |
| Samaya (Angel D-Nix & Drop) | 143 | 53,790 s | |
| God is a Woman (Angel D-Nix Remix) | 143 | 99,136 s | |
| Drogas e Rosas (Arcanne & Angel D-Nix Remix) | 140 | 68,657 s | |

BPM medido por histograma de fase numa grade fixa (deu 143 cravado). O site liga Sayná em
**36,996 s**, 16 batidas antes do primeiro drop. As prévias começam 16 batidas antes do drop de cada
faixa e duram 40 s, com entrada e saída suaves.

**Sincronia da primeira tela.** O vídeo `pista noite ted/12_sayna.mp4` (4K, 289 s) tem o master de
Sayná no áudio. Por correlação cruzada dos graves: tempo do vídeo = tempo da faixa + 34,665 s (z = 13,
o mesmo em várias janelas). O corte `heroi.mp4` começa no instante que corresponde a 36,996 s da
faixa, então tempo do corte = tempo da faixa − 36,996 s. Depois de 20,14 s ele repete as 32 batidas do
drop (6,713 a 20,140 s do corte).

## Vídeos que ficaram de fora

- `Aria.mov` é o mesmo que `IMG_3550.MOV`, e `Pvtad` o mesmo que `ccfa06…` (duplicados).
- Dois vídeos do Ted (`IMG_1402` e `6688…`) estão em HDR HLG; convertidos para SDR ficavam
  lavados. Não entraram.

## Contato e redes

- Instagram dela (`instagram.com/angel_dnix`) e da Agência Snake (`instagram.com/agenciasnake`):
  passados pelo dono.
- E-mail e WhatsApp de booking: da bio do Instagram dela.
- Press kit: só pela Snake (o botão abre a DM da agência).

## O que falta da artista

- **Confirmar se o número de booking é WhatsApp** (veio da bio do Instagram).
- **Contato direto da Agência Snake** (e-mail ou WhatsApp), se ela preferir a DM fora do Instagram.
- SoundCloud e Spotify, se quiser na página (`redes` em `dados.json`).
- **Confirmar os nomes das festas** que saíram dos nomes das pastas: Anaya, Arcadia, Ted, Horus,
  Arena Épico, Holli, Clubin.
- Fotos de evento com crédito do fotógrafo, se ela quiser creditar.
