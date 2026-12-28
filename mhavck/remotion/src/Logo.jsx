// O logo, sempre a partir do desenho-mestre (brand/desenho.js), nunca de texto digitado.
// variant: primary | core | monogram. `rev` anima: { letras, arcos, estrelas } de 0 a 1 cada.
import { CAIXA, LETRAS, ORBITA, TRILHOS } from './desenho.gerado';
import { COR } from './ritmo';
const CHEIO = { letras: 1, arcos: 1, estrelas: 1 };
export const Logo = ({ variant = 'primary', color = COR.osso, width = 800, rev = CHEIO, brilho, className, style }) => {
  const [x, y, w, h] = CAIXA[variant];
  const nomes = variant === 'monogram' ? ['M'] : Object.keys(LETRAS);
  const meio = 997, alcance = 960 * rev.letras;
  const tinta = brilho === undefined ? color : 'url(#luz)';
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} width={width} className={className} style={{ display: 'block', overflow: 'visible', ...style }}>
      <defs>
        {/* a máscara abre do eixo da estrela para as pontas, com borda macia */}
        <linearGradient id="abre" gradientUnits="userSpaceOnUse" x1={meio - alcance - 120} x2={meio + alcance + 120} y1="0" y2="0">
          <stop offset="0" stopColor="#000" /><stop offset={120 / (2 * alcance + 240)} stopColor="#fff" />
          <stop offset={1 - 120 / (2 * alcance + 240)} stopColor="#fff" /><stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="mLetras" maskUnits="userSpaceOnUse" x="0" y="0" width="2000" height="667"><rect width="2000" height="667" fill={rev.letras >= 1 ? '#fff' : 'url(#abre)'} opacity={Math.min(1, rev.letras * 5)} /></mask>
        {Object.entries(TRILHOS).map(([k, d]) => (
          <mask key={k} id={`m${k}`} maskUnits="userSpaceOnUse" x="0" y="0" width="2000" height="667">
            <path d={d} pathLength="1" fill="none" stroke="#fff" strokeWidth="40" strokeDasharray="1.02" strokeDashoffset={1.02 * (1 - rev.arcos)} />
          </mask>
        ))}
        {brilho !== undefined && (
          <linearGradient id="luz" gradientUnits="userSpaceOnUse" x1={-900 + brilho * 2900} x2={100 + brilho * 2900} y1="120" y2="480">
            <stop offset="0" stopColor={COR.nevoa} /><stop offset=".5" stopColor="#fff" /><stop offset="1" stopColor={COR.nevoa} />
          </linearGradient>
        )}
      </defs>
      <g fill={tinta}>
        <g mask={rev.letras < 1 ? 'url(#mLetras)' : undefined}>
          {nomes.map((n) => <path key={n} d={LETRAS[n]} />)}
          {variant === 'primary' && ['eixoE', 'eixoD', 'base'].map((n) => <path key={n} d={ORBITA[n]} />)}
        </g>
        {variant === 'primary' && rev.arcos > 0 && ['arcoA', 'arcoB'].map((n) => <path key={n} d={ORBITA[n]} mask={`url(#m${n})`} />)}
        {variant === 'primary' && rev.estrelas > 0 && [['estrelaA', 188], ['estrelaB', 387.5]].map(([n, cy]) => (
          <path key={n} d={ORBITA[n]} transform={`translate(${meio} ${cy}) scale(${0.3 + 0.7 * rev.estrelas} ${rev.estrelas}) translate(${-meio} ${-cy})`} opacity={rev.estrelas} />
        ))}
      </g>
    </svg>
  );
};
