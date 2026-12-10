import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const fonts: [string, string, 'normal' | 'italic', string][] = [
  ['Fraunces', 'fraunces-latin-300-normal', 'normal', '300'],
  ['Fraunces', 'fraunces-latin-400-normal', 'normal', '400'],
  ['Fraunces', 'fraunces-latin-300-italic', 'italic', '300'],
  ['Fraunces', 'fraunces-latin-400-italic', 'italic', '400'],
  ['Manrope', 'manrope-latin-300-normal', 'normal', '300'],
  ['Manrope', 'manrope-latin-400-normal', 'normal', '400'],
  ['Manrope', 'manrope-latin-600-normal', 'normal', '600'],
];
fonts.forEach(([family, file, style, weight]) => loadFont({family, url: staticFile(`fonts/${file}.woff2`), style, weight}));

export const serif = 'Fraunces';
export const serifItalic = 'Fraunces'; // usar com fontStyle italic
export const sans = 'Manrope';

// Paleta "Sala Âmbar" — tirada da luz do próprio estúdio
export const C = {
  noite: '#140C0A', // a sala no escuro
  vinho: '#3B1610', // madeira na sombra
  brasa: '#C4471F', // o oratório aceso
  ambar: '#E8913A', // a lâmpada
  mel: '#F5C98E', // o halo
  linho: '#F3E8DA', // a toalha
  folha: '#86A06A', // a jiboia
};

export const CONTATO = {
  whatsapp: '(11) 96216-8445',
  instagram: '@leticiagalera.massoterapia',
  local: 'Jardim Planalto · Zona Leste · SP',
};
