# Letícia Galera · Massoterapia Humanizada

Site da **Letícia Galera** (@leticiagalera.massoterapia), massoterapeuta pelo método TopCorpus no
Jardim Planalto, Zona Leste de São Paulo. Endereço: `amplitudelab.github.io/lab/leticia-galera/`.
Escrito à mão, sem gerador: `index.html`, `css/site.css`, `js/app.js` e `js/contato.js`.

A **identidade visual "Sala Âmbar"** (manual em PDF, logos, capas de destaque, foto de perfil, posts,
stories e vídeos) foi entregue direto à cliente e **não fica no site nem no repositório**. Aqui ficam só
os arquivos que o site usa e o código Remotion que gera as peças.

## Identidade

- Ideia: a própria sala dela, escura e aquecida pela luz âmbar de um oratório.
- Símbolo: arco (o oratório, um santuário), sol (a lâmpada, a presença) e três ondas
  (drena, relaxa, alivia; também linfa e som, porque ela ama música).
- Cores: noite `#140C0A`, vinho `#3B1610`, brasa `#C4471F`, âmbar `#E8913A`, mel `#F5C98E`,
  linho `#F3E8DA`, folha `#86A06A` (uso mínimo).
- Fontes: Fraunces (títulos, Light e Itálico) e Manrope (texto), SIL OFL, licenças em `fonts/`.

## De onde veio cada coisa

- **Textos:** áudio de 0:55 que ela mandou por direct (método TopCorpus, foco em drenagem linfática,
  "drena, relaxa, alivia dores, modela o corpo, ajuda no trânsito intestinal"; técnicas relaxante e
  terapêutica), bio do Instagram (Massagem Humanizada · Drena | Relaxa | Alivia dores · Jardim Planalto)
  e o post "Quem sou eu?" (24 anos, designer e massoterapeuta, apaixonada por música, trabalha com arte).
- **Método:** a criadora do TopCorpus aparece como Ana Martha (fisioterapeuta dermatofuncional) na
  única matéria encontrada; no áudio ela diz "Ana Marta". **Confirmar a grafia com a Letícia.**
- **Fotos:** as duas fotos da sala que ela mandou (`img/sala.webp`, `img/sessao.webp`).
- **WhatsApp:** `(11) 96216-8445`, passado pelo dono. Fica em `js/contato.js`.
- **Preço:** fora do site por enquanto (`preco` vazio em `js/contato.js`). O post de Black Friday
  dizia "de R$ 100 por R$ 75", sessão de 1h. **Confirmar o valor atual antes de preencher.**
- **Dúvidas:** a resposta "drenagem emagrece?" segue revisões que dizem que não emagrece; a de
  contraindicações é a lista comum (gestação, febre ou infecção, trombose, coração ou rins, câncer).
  Vale a Letícia revisar com o que aprendeu no curso.

## O que o site faz

- Primeira tela com a sala em vídeo (`video/fundo.mp4`, `fundo-m.mp4` no celular), em loop de 16 s.
- "Respirar com a sala": 4 s inspirando, 4 s soltando, com som ambiente (`audio/ambiente.mp3`,
  sintetizado, sem direitos de terceiros).
- "Monte seu agendamento": ritual, o que o corpo pede, dias, período e nome viram uma mensagem pronta
  para o WhatsApp dela, com prévia em forma de conversa. Nada é enviado sem o toque no botão.
- CSP `script-src 'self'; style-src 'self'`: nada de `<script>` inline nem `style=""` no HTML.

## Remotion (`remotion/`)

Peças: `LogoReveal`, `Manifesto` (vai para o site como `video/manifesto.mp4`), `AgendaAberta` (props
`mes`, `preco`, `nota`), `Fundo` e `FundoVertical` (primeira tela do site), `PostCapa`, `PostFrase`,
`PostFoto`, `PostServicos`, `Destaque` (prop `tipo`), `CartaoFrente`, `CartaoVerso` e `OG`.

```bash
cd leticia-galera/remotion
npm install
node preparar.js        # copia fotos, som e fontes para public/ (fora do repositório)
npx remotion studio src/index.ts
node render.mjs         # todas as peças em out/
node render.mjs site    # refaz só os vídeos do site em ../video/
```

Se o Chrome do Remotion não abrir, use `REMOTION_CHROME=<chrome-headless-shell do Playwright>`.
