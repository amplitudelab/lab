// Grade rítmica de "Balango Dango" (Macedo), medida no master "Balandodango ISMSTR v2":
// 144 BPM (pente de fase fixo, estável do primeiro ao último drop). O áudio do site começa
// 16 batidas antes do primeiro drop, então a abertura começa junto com o arquivo.
export const BPM = 144;
export const FPS = 30;
export const BATIDA = (60 / BPM) * FPS; // quadros por batida
export const b = (n) => Math.round(n * BATIDA);

// A abertura começa 16 batidas antes do primeiro drop e segue 6 batidas depois dele.
export const ANTES = 16;
export const DEPOIS = 6;

// Bumbo do psytrance: pico na cabeça da batida e queda rápida; o baixo rola entre os bumbos.
export const bumbo = (f) => Math.exp(-((f % BATIDA) / BATIDA) * 7);
export const baixo = (f) => {
  const p = (f % BATIDA) / BATIDA;
  return p < 0.25 ? 0 : Math.abs(Math.sin(p * Math.PI * 4)) * 0.6;
};

// Identidade: papel de jornal, as três tintas de risografia e o preto.
export const COR = {
  papel: '#efe8da',
  papel2: '#e6dcc6',
  preto: '#161514',
  azul: '#2453b8',
  rosa: '#ff4fa3',
  amarelo: '#ffd21a',
};

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

// Os nomes das faixas, na ordem em que piscam na abertura.
export const NOMES = [
  'Balango Dango', 'Cascavel do Deserto', 'Joia de Lotus', 'Abdução', 'Trem de Goa', '1/4 de Flypig',
  'Beijo de Shiva', 'Trance Tribe', 'Cajuína', 'Hermetismo', 'Mantra Bunker', 'Nokola',
  'O Pastor que Baixou o Windows 95', '8 Magos Viciados em Pão na Chapa', 'Os 144 Hippies Camuflados em Berlim',
  'A Ghost Stole My Whale', 'Triple Bye Bye Bird', 'Purple Giant Dreams', 'Perdidos em Azkaban', 'Raver Kids Loves Industrial',
];
