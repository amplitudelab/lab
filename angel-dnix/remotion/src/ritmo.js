// Grade rítmica de "Sayná (Original Mix)" (Angel D-Nix): 143 BPM, medida no master
// (pente de fase fixo na faixa inteira). Bumbo em 0,073 s + n × 0,4196 s.
// Tem de bater com "faixa" em ../../dados.json.
export const BPM = 143;
export const FPS = 30;
export const BATIDA = (60 / BPM) * FPS; // 12,59 quadros
export const b = (n) => Math.round(n * BATIDA);

// Momentos da faixa (segundos do master). Primeiro drop na batida 104: 43,709 s.
export const FAIXA = {
  drop1: 43.709,
  // O site liga a faixa 16 batidas antes do primeiro drop: a luz explode junto com ele.
  entrada: 43.709 - 16 * (60 / BPM),
};

// Bumbo do progressive: pico na cabeça da batida e queda mais lenta que no hard.
export const bumbo = (f) => Math.exp(-((f % BATIDA) / BATIDA) * 4.5);

// Identidade: porcelana (o fundo das fotos de estúdio), gelo e azul elétrico (o símbolo e os
// posts da marca), tinta (o preto da roupa) e a noite das pistas.
export const COR = {
  papel: '#f3f6fa',
  nevoa: '#dfe8f2',
  gelo: '#8fdcff',
  gelo2: '#c9efff',
  azul: '#1f8fff',
  tinta: '#0b1220',
  noite: '#050912',
};

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
// símbolo recortado (simbolo-*.webp): 1600 × 1388; logotipo: 1600 × 174
export const SIMBOLO_PROP = 1388 / 1600;
export const LOGO_PROP = 174 / 1600;
