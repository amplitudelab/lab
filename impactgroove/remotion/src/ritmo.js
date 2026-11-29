// Grade rítmica de "My LSD Song (Impact Groove remix)": 145 BPM, medida no master do artista
// (pente de fase fixo por 220 s; 145 ficou três vezes acima de qualquer vizinho).
export const BPM = 145;
export const FPS = 30;
export const BATIDA = (60 / BPM) * FPS; // 12,41 quadros
export const b = (n) => Math.round(n * BATIDA);

// Momentos da faixa, em segundos do master (medidos nos graves, batida a batida).
// Os drops caem no começo do compasso: 79,374 · 158,823 · 211,788 · 291,237.
export const FAIXA = {
  drop1: 79.374,
  // A abertura do site começa 8 batidas antes do primeiro drop: a explosão cai junto com ele.
  entrada: 79.374 - 8 * (60 / BPM),
  // Loop da seção do lançamento: começa num compasso inteiro logo depois do primeiro drop.
  viagem: 79.374 + 4 * (60 / BPM),
};

// Pulso do psytrance: bumbo na cabeça da batida e três notas de baixo nas semicolcheias
// seguintes (bumbo, baixo, baixo, baixo). É esse "rolling bass" que dá o groove do nome.
export const bumbo = (f) => Math.exp(-((f % BATIDA) / BATIDA) * 6);
export const baixo = (f) => {
  const q = BATIDA / 4;
  const pos = f % BATIDA;
  if (pos < q) return 0;
  return Math.exp(-((pos % q) / q) * 4);
};

// Identidade: preto e branco do logo, o fogo da explosão (degradê do PNG colorido),
// o amarelo da fita "IMPACT GROOVE" (foto 3 do press kit) e o azul das fotos 7 e 8.
export const COR = {
  tinta: '#0a0a0b',
  papel: '#f1efe9',
  fogo: '#ff5a0a',
  brasa: '#ff8a00',
  ouro: '#ffb400',
  fita: '#ffd60a',
  azul: '#1f6fe0',
  noite: '#0d2a5c',
};
export const FOGO = `linear-gradient(90deg, ${COR.fogo}, ${COR.ouro})`;

// Tratamento das imagens dos aftermovies: mais contraste e um pouco de calor.
export const GRADE = 'contrast(1.12) saturate(1.15) brightness(0.98)';

// Logo recortado (logo-branco.png, só a área desenhada): caixas de cada peça em % da imagem.
// Medidas no canal alfa do PNG (ver ../LEIAME.md).
export { PECAS, LOGO_PROP } from './pecas.js';
