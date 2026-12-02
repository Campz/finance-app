import Svg, { G, Path } from 'react-native-svg';

/**
 * Marca do FinanceApp: F geométrico com uma fenda diagonal separando a barra
 * de cima. Mesmo desenho de assets/images/marca-f.svg (fonte para o ícone do
 * app). Decorativa: o nome do app vem em texto ao lado.
 */
export function MarcaF({
  altura = 96,
  cor = '#FFFFFF',
}: {
  altura?: number;
  cor?: string;
}) {
  return (
    <Svg
      width={(altura * 100) / 120}
      height={altura}
      viewBox="0 0 100 120"
      aria-hidden
    >
      <G fill={cor}>
        <Path d="M18 4 H94 L84 28 H48 L18 40 Z" />
        <Path d="M18 50 L48 38 V58 H78 L70 80 H48 V116 H18 Z" />
      </G>
    </Svg>
  );
}
