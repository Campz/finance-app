import { formatarBRL } from '@/lib/dinheiro';

import { Texto, type PropsTexto, type TomTexto } from './Texto';

type Props = Omit<PropsTexto, 'children' | 'tom'> & {
  centavos: number;
  /** Cor do valor quando não negativo. Negativo é sempre "perigo". */
  tom?: TomTexto;
};

/** Valor monetário formatado; negativo fica em vermelho e com sinal. */
export function ValorBRL({
  centavos,
  tom = 'padrao',
  variante = 'valor',
  ...props
}: Props) {
  return (
    <Texto variante={variante} tom={centavos < 0 ? 'perigo' : tom} {...props}>
      {formatarBRL(centavos)}
    </Texto>
  );
}
