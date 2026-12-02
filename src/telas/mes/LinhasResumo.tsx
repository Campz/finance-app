import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bloco, GradeBlocos } from '@/components/Bloco';
import { Texto } from '@/components/Texto';
import { ValorBRL } from '@/components/ValorBRL';
import { espaco } from '@/components/tema';
import { formatarBRL, formatarPercentual } from '@/lib/dinheiro';
import { calcularResumo, type EntradaResumo, type Resumo } from '@/orcamento';

/** Disponível em destaque, seguido dos números que levam até ele. */
export function LinhasResumo({
  valores,
  resumo = calcularResumo(valores),
  mostrarSalario = false,
  acao,
}: {
  valores: EntradaResumo;
  resumo?: Resumo;
  mostrarSalario?: boolean;
  /** Ação ao lado do rótulo "Disponível" (ex.: "Editar"). */
  acao?: ReactNode;
}) {
  const disponivel = resumo.disponivelCentavos;
  const valorFalado =
    disponivel < 0
      ? `menos ${formatarBRL(-disponivel)}`
      : formatarBRL(disponivel);

  return (
    <>
      <View style={estilos.cabecalho}>
        <Texto
          variante="sobretitulo"
          tom="secundario"
          accessible={false}
          style={estilos.rotulo}
        >
          Disponível
        </Texto>
        {acao}
      </View>
      <View
        accessible
        accessibilityLabel={`Disponível, ${valorFalado}`}
        style={estilos.destaque}
      >
        <ValorBRL centavos={disponivel} variante="destaque" tom="primaria" />
      </View>
      <GradeBlocos>
        {mostrarSalario && (
          <Bloco
            rotulo="Salário"
            centavos={valores.salarioCentavos}
            icone="cash-multiple"
            categoria="primaria"
          />
        )}
        {valores.contasFixas && (
          <Bloco
            rotulo="Contas Fixas"
            detalhe="sua parte"
            centavos={resumo.contasFixasCentavos}
            icone="receipt-text-outline"
            categoria="contaFixa"
          />
        )}
        <Bloco
          rotulo="Teto do Cartão"
          centavos={resumo.tetoCartaoCentavos}
          detalhe={`${formatarPercentual(valores.percentualInvestimento)} do Salário`}
          icone="credit-card-outline"
          categoria="cartao"
        />
        <Bloco
          rotulo="Dízimo"
          centavos={resumo.dizimoCentavos}
          detalhe={`${formatarPercentual(valores.percentualDizimo)} do Salário`}
          icone="hand-heart-outline"
          categoria="dizimo"
        />
      </GradeBlocos>
    </>
  );
}

const estilos = StyleSheet.create({
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.xs,
    minHeight: 32,
  },
  rotulo: { flex: 1 },
  destaque: { marginTop: -espaco.xs, marginBottom: espaco.sm },
});
