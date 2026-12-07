// Grade rítmica da faixa do site (a "Track 2" do press kit), medida no WAV original:
// 142,9 BPM, primeiro drop em 66,083 s. No trecho do site (assets/audio/kaybaile.m4a) o drop está em
// 13,436 s. A Abertura começa NO drop (o que vem antes é a tela de segurar, ao vivo na página).
export const BPM = 142.9;
export const FPS = 30;
export const BATIDA = (60 / BPM) * FPS; // quadros por batida (12,6)
export const b = (n) => Math.round(n * BATIDA);

// Bumbo do progressive: pico na cabeça da batida, queda rápida.
export const bumbo = (f) => Math.exp(-((f % BATIDA) / BATIDA) * 6);

// Identidade: breu, o rosa da fênix do logo, o gelo das unhas e do strass.
export const COR = {
  breu: '#0b0609',
  rosa: '#f58ae6',
  rosaForte: '#e24bcb',
  rosaEscuro: '#6d1c60',
  gelo: '#7fe6ff',
  branco: '#fff6fc',
};

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
export const suave = (t) => t * t * (3 - 2 * t);
export const sai = (t) => 1 - Math.pow(1 - t, 3);
