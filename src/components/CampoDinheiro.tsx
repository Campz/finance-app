import { formatarCentavosParaEntrada, textoParaCentavos } from '@/lib/dinheiro';

import { MolduraCampo, type PropsMolduraCampo } from './MolduraCampo';

type Props = Omit<
  PropsMolduraCampo,
  | 'value'
  | 'onChangeText'
  | 'keyboardType'
  | 'inputMode'
  | 'prefixo'
  | 'sufixo'
  | 'selection'
> & {
  centavos: number;
  aoMudar: (centavos: number) => void;
};

/**
 * Campo de dinheiro em centavos, estilo calculadora: cada dígito entra pela
 * direita ("3", "34", ..., "3.492,00") e apagar remove o último dígito.
 * Sempre emite um inteiro de centavos >= 0.
 */
export function CampoDinheiro({ centavos, aoMudar, ...props }: Props) {
  const texto = formatarCentavosParaEntrada(centavos);

  return (
    <MolduraCampo
      prefixo="R$"
      keyboardType="number-pad"
      inputMode="numeric"
      autoComplete="off"
      autoCorrect={false}
      contextMenuHidden
      {...props}
      value={texto}
      // O cursor fica sempre no fim: a máscara só funciona digitando ali.
      selection={{ start: texto.length, end: texto.length }}
      onChangeText={(novo) => aoMudar(textoParaCentavos(novo))}
    />
  );
}
