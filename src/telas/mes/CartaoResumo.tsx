import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Cartao } from '@/components/Cartao';
import { LinhaValor } from '@/components/LinhaValor';
import { useCores } from '@/components/tema';
import { formatarBRL, formatarPercentual } from '@/lib/dinheiro';
import type { Resumo } from '@/orcamento';

export function CartaoResumo({
  resumo,
  children,
  acao,
  destaques,
}: Pick<ComponentProps<typeof Cartao>, 'children' | 'acao'> & {
  resumo: Resumo;
  destaques?: ReactNode;
}) {
  return (
    <>
      <AlertaTetoCartao resumo={resumo} />
      {destaques}
      <Cartao titulo="Resumo" acao={acao}>
        {children}
        <LinhasCartao resumo={resumo} />
      </Cartao>
    </>
  );
}

function AlertaTetoCartao({ resumo }: { resumo: Resumo }) {
  if (!resumo.tetoEstourado) return null;

  return (
    <Aviso
      tom="perigo"
      titulo="Cartão acima do teto"
      mensagem={`O Gasto no Cartão passou o Teto do Cartão em ${formatarBRL(Math.abs(resumo.investimentoCentavos))}.`}
    />
  );
}

function LinhasCartao({ resumo }: { resumo: Resumo }) {
  const cores = useCores();

  return (
    <>
      <View
        style={{
          borderBottomColor: cores.borda,
          borderBottomWidth: StyleSheet.hairlineWidth,
        }}
      />
      <LinhaValor
        rotulo="Gasto no Cartão"
        centavos={resumo.gastoCartaoCentavos}
        detalhe={
          resumo.percentualTetoUtilizado === null
            ? undefined
            : `${formatarPercentual(resumo.percentualTetoUtilizado)} do Teto`
        }
      />
      <LinhaValor
        rotulo="Investimento"
        centavos={resumo.investimentoCentavos}
      />
    </>
  );
}
