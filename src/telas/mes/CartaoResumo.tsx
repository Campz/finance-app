import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { BarraProgresso } from '@/components/BarraProgresso';
import { Cartao } from '@/components/Cartao';
import { LinhaValor } from '@/components/LinhaValor';
import { Texto } from '@/components/Texto';
import { ValorBRL } from '@/components/ValorBRL';
import { espaco } from '@/components/tema';
import { formatarBRL, formatarPercentual } from '@/lib/dinheiro';
import type { Resumo } from '@/orcamento';

export function CartaoResumo({
  resumo,
  children,
  titulo,
  acao,
  destaques,
}: Pick<ComponentProps<typeof Cartao>, 'children' | 'acao' | 'titulo'> & {
  resumo: Resumo;
  destaques?: ReactNode;
}) {
  return (
    <>
      <AlertaTetoCartao resumo={resumo} />
      {destaques}
      <Cartao titulo={titulo} acao={acao}>
        {children}
      </Cartao>
      <CartaoGastoNoCartao resumo={resumo} />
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

/** Gasto no Cartão contra o Teto do Cartão, com barra de progresso. */
function CartaoGastoNoCartao({ resumo }: { resumo: Resumo }) {
  const percentual = resumo.percentualTetoUtilizado;
  const fracao =
    resumo.tetoCartaoCentavos > 0
      ? resumo.gastoCartaoCentavos / resumo.tetoCartaoCentavos
      : resumo.gastoCartaoCentavos > 0
        ? 1
        : 0;
  const detalhe =
    percentual === null
      ? undefined
      : `${formatarPercentual(percentual)} do Teto`;

  return (
    <Cartao
      titulo="Cartão"
      icone={{ nome: 'credit-card-outline', categoria: 'cartao' }}
    >
      <View
        accessible
        accessibilityLabel={[
          'Gasto no Cartão',
          detalhe,
          formatarBRL(resumo.gastoCartaoCentavos),
          `de ${formatarBRL(resumo.tetoCartaoCentavos)}`,
        ]
          .filter(Boolean)
          .join(', ')}
        style={estilos.gasto}
      >
        <Texto variante="rotulo" tom="secundario">
          Gasto no Cartão
        </Texto>
        <View style={estilos.valores}>
          <ValorBRL
            centavos={resumo.gastoCartaoCentavos}
            variante="valorGrande"
            tom={resumo.tetoEstourado ? 'perigo' : 'padrao'}
          />
          <Texto variante="rotulo" tom="secundario">
            de {formatarBRL(resumo.tetoCartaoCentavos)}
          </Texto>
        </View>
        <BarraProgresso
          fracao={fracao}
          tom={resumo.tetoEstourado ? 'perigo' : 'primaria'}
        />
        {detalhe && (
          <Texto
            variante="legenda"
            tom={resumo.tetoEstourado ? 'perigo' : 'secundario'}
          >
            {detalhe}
          </Texto>
        )}
      </View>
      <LinhaValor
        rotulo="Investimento"
        detalhe="o que sobra do Teto do Cartão"
        centavos={resumo.investimentoCentavos}
        icone={{ nome: 'trending-up', categoria: 'primaria' }}
      />
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  gasto: { gap: espaco.xs, marginBottom: espaco.xs },
  valores: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    columnGap: espaco.xs,
  },
});
