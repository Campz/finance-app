import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CampoDinheiro } from '@/components/CampoDinheiro';
import { CampoPercentual } from '@/components/CampoPercentual';
import { espaco } from '@/components/tema';
import { formatarBRL, formatarPercentual } from '@/lib/dinheiro';
import {
  PERCENTUAL_DIZIMO_PADRAO,
  PERCENTUAL_INVESTIMENTO_PADRAO,
  SALARIO_MAXIMO_CENTAVOS,
  type SalarioEPercentuais,
} from '@/orcamento';

export function useRascunhoOrcamento(inicial: SalarioEPercentuais) {
  const [valores, definirValores] = useState(inicial);
  const [dizimoValido, validarDizimo] = useState(true);
  const [investimentoValido, validarInvestimento] = useState(true);
  const salarioValido = valores.salarioCentavos <= SALARIO_MAXIMO_CENTAVOS;

  function mudar(campo: keyof SalarioEPercentuais, valor: number) {
    definirValores((anterior) => ({ ...anterior, [campo]: valor }));
  }

  return {
    valores,
    mudar,
    validarDizimo,
    validarInvestimento,
    valido: salarioValido && dizimoValido && investimentoValido,
    salarioValido,
  };
}

type Props = {
  rascunho: ReturnType<typeof useRascunhoOrcamento>;
  criacao?: boolean;
  bloqueado?: boolean;
  aoSairDoCampo?: () => void;
};

export function CamposOrcamento({
  rascunho,
  criacao,
  bloqueado,
  aoSairDoCampo,
}: Props) {
  const eventos = {
    editable: !bloqueado,
    onBlur: aoSairDoCampo,
    onSubmitEditing: aoSairDoCampo,
  };

  return (
    <>
      <CampoDinheiro
        rotulo="Salário"
        centavos={rascunho.valores.salarioCentavos}
        aoMudar={(valor) => rascunho.mudar('salarioCentavos', valor)}
        autoFocus={criacao}
        erro={
          rascunho.salarioValido
            ? undefined
            : `Informe um Salário de até ${formatarBRL(SALARIO_MAXIMO_CENTAVOS)}.`
        }
        {...eventos}
      />
      <View style={estilos.linha}>
        <View style={estilos.campo}>
          <CampoPercentual
            rotulo="Dízimo"
            valor={rascunho.valores.percentualDizimo}
            aoMudar={(valor) => rascunho.mudar('percentualDizimo', valor)}
            aoValidar={rascunho.validarDizimo}
            ajuda={
              criacao
                ? `Padrão: ${formatarPercentual(PERCENTUAL_DIZIMO_PADRAO)}`
                : undefined
            }
            {...eventos}
          />
        </View>
        <View style={estilos.campo}>
          <CampoPercentual
            rotulo="Investimento"
            accessibilityLabel="Percentual de Investimento"
            valor={rascunho.valores.percentualInvestimento}
            aoMudar={(valor) => rascunho.mudar('percentualInvestimento', valor)}
            aoValidar={rascunho.validarInvestimento}
            ajuda={
              criacao
                ? `Padrão: ${formatarPercentual(PERCENTUAL_INVESTIMENTO_PADRAO)}`
                : undefined
            }
            {...eventos}
          />
        </View>
      </View>
    </>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', gap: espaco.sm },
  campo: { flex: 1, minWidth: 0 },
});
