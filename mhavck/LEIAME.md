# MHAVCK

Site do DJ e produtor MHAVCK (Matheus Eterovic, melodic techno, vive na Polônia), em polonês, inglês e português.

**Não publicar dentro do `lab`.** A pasta é autônoma (só caminhos relativos): vai inteira para a raiz de um repositório
próprio, `amplitudelab/mhavck`. Antes, troque `site.url` em `dados.json` e rode o gerador.

## Páginas

`node gerar.js` escreve `index.html` (polonês), `en/index.html`, `pt/index.html`, `css/gerado.css`, `sitemap.xml` e
`robots.txt` a partir de `dados.json`, `onda.json`, `fotos.json`, `locales/` e `brand/desenho.js`. **Não edite os HTML à mão.**
`js/idioma.js` vai embutido no `<head>` (o gerador calcula o hash da CSP): só a raiz redireciona, pela língua do navegador;
a escolha manual fica guardada. `?idioma=fixo` desliga isso para testes. `site.indexar` tira o `noindex`.

## Identidade

Conceito Orbital / Signal, de um guia do dono. O logo é desenhado em `brand/desenho.js` (nenhuma fonte, nenhum traçado
automático) e `node brand/gerar-marca.js` gera SVG, PNG e PDF. Regras: obsidiana, osso e prata; **cor só quando é luz de
palco** (foto ou vídeo); nada de fumaça (o dono pediu para tirar), brilho ou partícula solta. O fundo são as órbitas de
`js/orbitas.js`, o mesmo desenho no site e no Remotion. O manual em PDF foi entregue à parte e não vai para o site.

## Som e tempo

`assets/audio/1st-2027.m4a` são os compassos 73 a 111 da sessão que ele gravou (130 BPM, lá menor), em laço exato: 70,154 s,
drop em 44,308 s. O pulso sai da grade da faixa, não de análise do som. O vídeo da primeira tela tem 16 batidas de
LogoReveal e 32 de drop; com som ligado ele segue a faixa. O arranjo do estúdio é o da tela dele (`projeto` em
`dados.json`), e a webcam anda no mesmo segundo do áudio.

## Mídia

`NODE_PATH=<sharp> node midia.js <pasta do Drive> [clipes|globo|audio|fotos]` refaz os 38 vídeos, o mosaico do globo, o áudio e
as fotos. Vídeos de abertura: `remotion/` (`SITE=<esta pasta> node preparar.js`, `node render.mjs videos`, `node finalizar.js`).

## Pendências

Confirmar com o artista: uso da faixa inédita no site; telefone (o do press kit é brasileiro); se "Home" e "Over Again",
que aparecem na busca do YouTube, são dele; aprovação do desenho do logo. O press kit em PDF ainda traz os logos antigos.
