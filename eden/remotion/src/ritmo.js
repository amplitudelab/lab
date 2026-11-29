// Grade rítmica da gravação ao vivo que é o som do site (o vídeo do festival, 87 s):
// 145 BPM, bumbo em 0,276 s + n × 0,4138 s, drop em 47,448 s (batida 114, começo de compasso).
export const BPM = 145;
export const FPS = 30;
export const BATIDA = (60 / BPM) * FPS; // 12,41 quadros
export const b = (n) => Math.round(n * BATIDA);

export const GRAVACAO = {
  drop: 47.448,
  // A abertura do site começa 16 batidas antes do drop, no breakdown: a flor abre no drop.
  entrada: 47.448 - 16 * (60 / BPM),
};

// Pulso do progressive: bumbo na cabeça da batida, baixo entre elas.
export const bumbo = (f) => Math.exp(-((f % BATIDA) / BATIDA) * 5);
export const baixo = (f) => {
  const pos = (f % BATIDA) / BATIDA;
  return pos < 0.4 ? 0 : Math.exp(-((pos - 0.5) * 2 % 1) * 4);
};

// Identidade: a noite, a pérola do texto e a aurora do jardim (lótus, água, rosa, ouro).
export const COR = {
  noite: '#07070c',
  noite2: '#0e0d18',
  perola: '#efe9dd',
  lotus: '#c9a8ff',
  agua: '#6fe7d6',
  rosa: '#ff8fc4',
  ouro: '#f1c879',
};

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
// proporção do logo recortado (logo.webp) e do lótus sozinho (lotus.webp)
export const LOGO_PROP = 489 / 1575;
export const LOTUS_PROP = 489 / 437;
// onde o lótus começa dentro do logo (x em fração da largura)
export const LOTUS_X = 1138 / 1575;
