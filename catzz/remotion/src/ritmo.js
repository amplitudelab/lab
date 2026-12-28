// Grade rítmica de "Dark Carnival" (Catzz): 168 BPM, medida no master (pente de fase fixo de
// 144 a 290 s; 168 ficou mais que o dobro de qualquer vizinho). Bumbo em 0,042 s + n × 0,357 s.
export const BPM = 168;
export const FPS = 30;
export const BATIDA = (60 / BPM) * FPS; // 10,71 quadros
export const b = (n) => Math.round(n * BATIDA);

// Momentos da faixa (segundos do master). Primeiro drop na batida 144: 51,471 s.
export const FAIXA = {
  drop1: 51.471,
  // O site liga a faixa 16 batidas antes do primeiro drop: o logo explode junto com ele.
  entrada: 51.471 - 16 * (60 / BPM),
};

// Hard Bounce: o kick manda em tudo. Pico na cabeça da batida, queda rápida.
export const bumbo = (f) => Math.exp(-((f % BATIDA) / BATIDA) * 6);

// Identidade do site (as mesmas cores de css/site.css).
export const COR = {
  breu: '#120a1c',
  roxo: '#35136b',
  osso: '#fbf0d9',
  acido: '#7dff3a',
  neon: '#ff2e88',
  ouro: '#ffc933',
};

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
// logo recortado (logo.webp): 969 × 364
export const LOGO_PROP = 364 / 969;
