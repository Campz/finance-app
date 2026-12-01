import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { LinhaValor } from '@/components/LinhaValor';
import { Texto } from '@/components/Texto';
import { ALVO_TOQUE, useCores } from '@/components/tema';
import type { ContaFixa } from '@/orcamento';

import type { useContasFixas } from './useContasFixas';

function CaixaPaga({
  conta,
  bloqueada,
  alternar,
}: {
  conta: ContaFixa;
  bloqueada: boolean;
  alternar: () => void;
}) {
  const cores = useCores();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={`Paga: ${conta.nome}`}
      accessibilityState={{ checked: conta.paga, disabled: bloqueada }}
      aria-checked={conta.paga}
      disabled={bloqueada}
      onPress={alternar}
      style={estilos.toque}
    >
      <View
        style={[
          estilos.caixa,
          {
            borderColor: conta.paga ? cores.primaria : cores.bordaCampo,
            backgroundColor: conta.paga ? cores.primaria : cores.superficie,
          },
        ]}
      >
        {conta.paga && (
          <Texto accessible={false} style={{ color: cores.textoSobrePrimaria }}>
            ✓
          </Texto>
        )}
      </View>
    </Pressable>
  );
}

export function ContasFixas({
  mesId,
  lista,
  totalCentavos,
}: {
  mesId: string;
  lista: ReturnType<typeof useContasFixas>;
  totalCentavos: number;
}) {
  const bloqueada =
    lista.pagamentoPendente || lista.carregando || lista.erroCarga;

  function abrirFormulario(contaId?: string) {
    router.push({
      pathname: '/conta-fixa/[mesId]',
      params: { mesId, ...(contaId && { contaId }) },
    });
  }

  return (
    <Cartao
      titulo="Contas Fixas"
      acao={
        <Botao
          variante="texto"
          titulo="Adicionar"
          desabilitado={bloqueada}
          aoPressionar={() => abrirFormulario()}
        />
      }
    >
      {lista.erroCarga && (
        <Estado
          tipo="erro"
          titulo="Não foi possível carregar"
          mensagem="Confira a conexão e tente de novo."
        >
          <Botao titulo="Tentar de novo" aoPressionar={lista.recarregar} />
        </Estado>
      )}
      {!lista.contas && lista.carregando && (
        <Estado tipo="carregando" titulo="Carregando…" />
      )}
      {lista.erroPagamento && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível alterar o estado de pagamento"
          mensagem="Confira a conexão e tente de novo."
        />
      )}
      {lista.contas?.length === 0 && (
        <Texto variante="legenda" tom="secundario">
          Nenhuma Conta Fixa neste Mês.
        </Texto>
      )}
      {lista.contas?.map((conta) => (
        <View key={conta.id} style={estilos.linha}>
          <CaixaPaga
            conta={conta}
            bloqueada={bloqueada}
            alternar={() => void lista.alternarPagamento(conta)}
          />
          <View style={estilos.valor}>
            <LinhaValor
              rotulo={conta.nome}
              centavos={conta.valorTotalCentavos}
              detalhe={conta.valorTotalCentavos === 0 ? 'Pausada' : undefined}
              dicaAcessibilidade={`Editar ${conta.nome}`}
              aoPressionar={
                bloqueada ? undefined : () => abrirFormulario(conta.id)
              }
            />
          </View>
        </View>
      ))}
      {lista.contas && (
        <LinhaValor rotulo="Total (sua parte)" centavos={totalCentavos} />
      )}
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center' },
  toque: {
    width: ALVO_TOQUE,
    height: ALVO_TOQUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caixa: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valor: { flex: 1, minWidth: 0 },
});
