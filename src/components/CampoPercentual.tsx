import { useState } from 'react';

import {
  percentualParaTextoEntrada,
  sanitizarEntradaPercentual,
  textoParaPercentual,
} from '@/lib/dinheiro';

import { MolduraCampo, type PropsMolduraCampo } from './MolduraCampo';

type Props = Omit<
  PropsMolduraCampo,
  'value' | 'onChangeText' | 'keyboardType' | 'inputMode' | 'prefixo' | 'sufixo'
> & {
  /** Percentual como número (35 para 35%). */
  valor: number;
  /** Chamado a cada digitação válida (0–100, até 2 casas). */
  aoMudar: (valor: number) => void;
  aoValidar?: (valido: boolean) => void;
};

const MENSAGEM_INVALIDO = 'Informe um percentual entre 0 e 100.';

/**
 * Campo de percentual com teclado decimal e sufixo "%". Guarda o texto
 * digitado localmente (para aceitar "5," no meio da digitação) e só emite
 * valores válidos; um texto inválido mostra erro em vez de emitir.
 */
export function CampoPercentual({
  valor,
  aoMudar,
  aoValidar,
  erro,
  onBlur,
  ...props
}: Props) {
  const [texto, definirTexto] = useState(() =>
    percentualParaTextoEntrada(valor),
  );
  const [valorEmitido, definirValorEmitido] = useState(valor);
  const [tocado, definirTocado] = useState(false);

  // O valor mudou por fora (ex.: Mês recarregado): adota o novo texto.
  if (valor !== valorEmitido) {
    definirValorEmitido(valor);
    definirTexto(percentualParaTextoEntrada(valor));
  }

  const invalido = textoParaPercentual(texto) === null;

  return (
    <MolduraCampo
      sufixo="%"
      keyboardType="decimal-pad"
      inputMode="decimal"
      autoComplete="off"
      autoCorrect={false}
      {...props}
      value={texto}
      erro={erro ?? (invalido && tocado ? MENSAGEM_INVALIDO : undefined)}
      onChangeText={(novo) => {
        const limpo = sanitizarEntradaPercentual(novo);
        definirTexto(limpo);
        const lido = textoParaPercentual(limpo);
        aoValidar?.(lido !== null);
        if (lido !== null) {
          definirValorEmitido(lido);
          aoMudar(lido);
        }
      }}
      onBlur={(e) => {
        definirTocado(true);
        onBlur?.(e);
      }}
    />
  );
}
