import { Text, type TextProps } from 'react-native';

import { tipografia, useCores, type Cores, type VarianteTexto } from './tema';

export type TomTexto =
  'padrao' | 'secundario' | 'primaria' | 'perigo' | 'atencao';

const corDoTom: Record<TomTexto, keyof Cores> = {
  padrao: 'texto',
  secundario: 'textoSecundario',
  primaria: 'primaria',
  perigo: 'perigo',
  atencao: 'atencao',
};

export type PropsTexto = TextProps & {
  variante?: VarianteTexto;
  tom?: TomTexto;
};

/** Todo texto visível passa por aqui, para herdar tipografia e cor do tema. */
export function Texto({
  variante = 'corpo',
  tom = 'padrao',
  style,
  ...props
}: PropsTexto) {
  const cores = useCores();
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      {...props}
      style={[tipografia[variante], { color: cores[corDoTom[tom]] }, style]}
    />
  );
}
