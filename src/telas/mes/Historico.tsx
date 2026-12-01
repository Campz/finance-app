import { useIsFocused, useRouter } from 'expo-router';
import { Fragment, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { LinhaValor } from '@/components/LinhaValor';
import { Tela } from '@/components/Tela';
import { useCores } from '@/components/tema';
import { listarMeses } from '@/dados/mes';
import { formatarMes, formatarMesCurto } from '@/lib/datas';
import { formatarBRL } from '@/lib/dinheiro';
import { calcularResumo } from '@/orcamento';

export function Historico({ userId }: { userId: string }) {
  const router = useRouter();
  const cores = useCores();
  const [meses, definirMeses] =
    useState<Awaited<ReturnType<typeof listarMeses>>>();
  const [erro, definirErro] = useState(false);
  const [tentativa, definirTentativa] = useState(0);

  const focada = useIsFocused();

  useEffect(() => {
    if (!focada) return;
    let ativa = true;
    void listarMeses(userId).then(
      (resultado) => {
        if (!ativa) return;
        definirMeses(resultado);
        definirErro(false);
      },
      (falha) => {
        if (!ativa) return;
        console.error('Falha ao carregar o Histórico', falha);
        definirErro(true);
      },
    );
    return () => {
      ativa = false;
    };
  }, [focada, userId, tentativa]);

  const tentarDeNovo = (
    <Botao
      titulo="Tentar de novo"
      aoPressionar={() => {
        definirErro(false);
        definirTentativa((atual) => atual + 1);
      }}
    />
  );

  if (!meses?.length) {
    return (
      <Tela titulo="Histórico" centralizada>
        {erro ? (
          <Estado
            tipo="erro"
            titulo="Não foi possível carregar"
            mensagem="Confira a conexão e tente de novo."
          >
            {tentarDeNovo}
          </Estado>
        ) : meses ? (
          <Estado
            tipo="vazio"
            titulo="Nenhum Mês ainda"
            mensagem="Crie seu primeiro Mês para começar o Histórico."
          >
            <Botao
              titulo="Criar primeiro Mês"
              aoPressionar={() =>
                router.navigate({ pathname: '/', params: { criar: 'sim' } })
              }
            />
          </Estado>
        ) : (
          <Estado tipo="carregando" titulo="Carregando…" />
        )}
      </Tela>
    );
  }

  return (
    <Tela titulo="Histórico">
      {erro && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível carregar"
          mensagem="Confira a conexão e tente de novo."
        >
          {tentarDeNovo}
        </Aviso>
      )}
      <Cartao>
        {meses.map((mes, indice) => {
          const resumo = calcularResumo(mes);
          return (
            <Fragment key={mes.id}>
              {indice > 0 && (
                <View
                  style={{
                    height: StyleSheet.hairlineWidth,
                    backgroundColor: cores.borda,
                  }}
                />
              )}
              <LinhaValor
                rotulo={formatarMesCurto(mes.ano, mes.mes)}
                detalhe={[
                  `Salário ${formatarBRL(mes.salarioCentavos)}`,
                  `Contas Fixas ${formatarBRL(resumo.contasFixasCentavos)}`,
                  `Gasto no Cartão ${formatarBRL(resumo.gastoCartaoCentavos)}`,
                  `Investimento ${formatarBRL(resumo.investimentoCentavos)}`,
                ].join('\n')}
                centavos={resumo.disponivelCentavos}
                rotuloValor="Disponível"
                dicaAcessibilidade={`Abrir ${formatarMes(mes.ano, mes.mes)}`}
                aoPressionar={() =>
                  router.push({ pathname: '/mes/[id]', params: { id: mes.id } })
                }
              />
            </Fragment>
          );
        })}
      </Cartao>
    </Tela>
  );
}
