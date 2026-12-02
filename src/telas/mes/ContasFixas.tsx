import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao, Divisoria } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { Icone, IconeCirculo } from '@/components/Icone';
import { LinhaValor } from '@/components/LinhaValor';
import { Texto } from '@/components/Texto';
import { ALVO_TOQUE, ICONE_LISTA, raio, useCores } from '@/components/tema';
import { formatarBRL } from '@/lib/dinheiro';
import { calcularPartesContaFixa, type ContaFixa } from '@/orcamento';

import type { AcertoComPessoa } from './DestaquesAcerto';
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

  // O ícone do tipo é a própria caixa: um anel vazio no canto indica que dá
  // para marcar; paga, o círculo vira menta com um visto.
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={`Paga: ${conta.nome}`}
      accessibilityState={{ checked: conta.paga, disabled: bloqueada }}
      aria-checked={conta.paga}
      disabled={bloqueada}
      onPress={alternar}
      style={({ pressed }) => [estilos.toque, pressed && { opacity: 0.7 }]}
    >
      {conta.paga ? (
        <View style={[estilos.circulo, { backgroundColor: cores.primaria }]}>
          <Icone nome="check-bold" cor={cores.textoSobrePrimaria} />
        </View>
      ) : (
        <View>
          <IconeCirculo nome="receipt-text-outline" categoria="contaFixa" />
          <View
            style={[
              estilos.anel,
              {
                borderColor: cores.bordaCampo,
                backgroundColor: cores.superficie,
              },
            ]}
          />
        </View>
      )}
    </Pressable>
  );
}

export function ContasFixas({
  mesId,
  lista,
  totalCentavos,
  nomesPessoas,
  acertos,
}: {
  mesId: string;
  lista: ReturnType<typeof useContasFixas>;
  totalCentavos: number;
  nomesPessoas: ReadonlyMap<string, string>;
  acertos: readonly AcertoComPessoa[];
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
      icone={{ nome: 'receipt-text-outline', categoria: 'contaFixa' }}
      acao={
        <Botao
          variante="texto"
          titulo="Adicionar"
          icone="plus"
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
        <LinhaValor
          key={conta.id}
          inicio={
            <CaixaPaga
              conta={conta}
              bloqueada={bloqueada}
              alternar={() => void lista.alternarPagamento(conta)}
            />
          }
          rotulo={conta.nome}
          centavos={conta.valorTotalCentavos}
          detalhe={detalharConta(conta, nomesPessoas)}
          dicaAcessibilidade={`Editar ${conta.nome}`}
          aoPressionar={bloqueada ? undefined : () => abrirFormulario(conta.id)}
        />
      ))}
      {lista.contas && (
        <>
          <Divisoria />
          <LinhaValor
            rotulo="Total (sua parte)"
            centavos={totalCentavos}
            total
          />
        </>
      )}
      {acertos.map(({ pessoaId, nome, valorCentavos, recebido }) => (
        <LinhaValor
          key={pessoaId}
          rotulo={`Acerto com ${nome}`}
          detalhe={recebido ? 'Recebido' : 'A receber'}
          centavos={valorCentavos}
          tom={recebido ? 'padrao' : 'primaria'}
          total
        />
      ))}
    </Cartao>
  );
}

function detalharConta(
  conta: ContaFixa,
  nomesPessoas: ReadonlyMap<string, string>,
) {
  if (!conta.pessoaId)
    return conta.valorTotalCentavos === 0 ? 'Pausada' : undefined;

  const nome = nomesPessoas.get(conta.pessoaId);
  const { parteUsuarioCentavos, partePessoaCentavos } =
    calcularPartesContaFixa(conta);
  const divisao = nome ? `Dividida com ${nome}` : 'Conta Dividida';
  const partePessoa = nome ? `parte de ${nome}` : 'parte da Pessoa';
  const detalhe = `${divisao} · sua parte ${formatarBRL(parteUsuarioCentavos)} · ${partePessoa} ${formatarBRL(partePessoaCentavos)}`;
  return conta.valorTotalCentavos === 0 ? `${detalhe} · Pausada` : detalhe;
}

const estilos = StyleSheet.create({
  toque: {
    width: ALVO_TOQUE,
    height: ALVO_TOQUE,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -4,
  },
  circulo: {
    width: ICONE_LISTA,
    height: ICONE_LISTA,
    borderRadius: raio.pilula,
    alignItems: 'center',
    justifyContent: 'center',
  },
  anel: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 18,
    height: 18,
    borderRadius: raio.pilula,
    borderWidth: 2,
  },
});
