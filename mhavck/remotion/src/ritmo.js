// Grade da faixa "1ST 2027" (130 BPM, medida na gravação do Ableton).
export const BPM = 130;
export const FPS = 30;
export const BATIDA = (60 / BPM) * FPS; // 13,846 quadros
export const SUBIDA = 16; // batidas do LogoReveal: 7,38 s; a última é o silêncio da faixa
export const DROP = 32; // batidas do laço da primeira tela
export const q = (b) => Math.round(b * BATIDA);
export const bumbo = (b) => Math.exp(-(((b % 1) + 1) % 1) * 5.5);
export const COR = { obsidiana: '#050505', osso: '#F1F0EC', grafite: '#242424', aco: '#9A9A98', nevoa: '#C9C9C5' };
export const entre = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
export const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const chega = (t) => 1 - Math.pow(1 - t, 4);
