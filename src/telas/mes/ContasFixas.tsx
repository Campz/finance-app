import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao, Divisoria } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { Icone, IconeCirculo } from '@/components/Icone';
import { LinhaValor } from '@/components/LinhaValor';
import { Texto } from '@/components/Texto';
import { ValorBRL } from '@/components/ValorBRL';
import { ALVO_TOQUE, espaco, raio, useCores } from '@/components/tema';
import { formatarBRL } from '@/lib/dinheiro';
import { calcularPartesContaFixa, type ContaFixa } from '@/orcamento';

import type { AcertoComPessoa } from './DestaquesAcerto';
import { ListaReordenavel } from './ListaReordenavel';
import type { useContasFixas } from './useContasFixas';

/** Check circular à direita: vazio quando não paga, menta com visto paga. */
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
      style={({ pressed }) => [estilos.toque, pressed && { opacity: 0.7 }]}
    >
      <View
        style={[
          estilos.check,
          conta.paga
            ? { backgroundColor: cores.primaria, borderColor: cores.primaria }
            : { borderColor: cores.bordaCampo },
        ]}
      >
        {conta.paga && (
          <Icone
            nome="check-bold"
            cor={cores.textoSobrePrimaria}
            tamanho={16}
          />
        )}
      </View>
    </Pressable>
  );
}

/** Linha de Conta Fixa: tocar edita; o check à direita marca como paga. */
function LinhaConta({
  conta,
  nomesPessoas,
  bloqueada,
  aoEditar,
  aoAlternar,
}: {
  conta: ContaFixa;
  nomesPessoas: ReadonlyMap<string, string>;
  bloqueada: boolean;
  aoEditar: () => void;
  aoAlternar: () => void;
}) {
  const cores = useCores();
  const { curto, falado } = detalharConta(conta, nomesPessoas);
  const valor = formatarBRL(conta.valorTotalCentavos);

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[conta.nome, falado, valor]
          .filter(Boolean)
          .join(', ')}
        accessibilityHint={`Editar ${conta.nome}`}
        disabled={bloqueada}
        onPress={aoEditar}
        style={({ pressed }) => [
          estilos.editar,
          pressed && { backgroundColor: cores.superficieAlternativa },
        ]}
      >
        <IconeCirculo nome="receipt-text-outline" categoria="contaFixa" />
        <View style={estilos.textos}>
          <View style={estilos.topo}>
            <Texto variante="corpoForte" style={estilos.nome}>
              {conta.nome}
            </Texto>
            <ValorBRL centavos={conta.valorTotalCentavos} />
          </View>
          {curto && (
            <Texto variante="legenda" tom="secundario">
              {curto}
            </Texto>
          )}
        </View>
      </Pressable>
      {/* Irmão do botão de editar (não aninhado), sobre o canto direito. */}
      <View style={estilos.posicaoCheck}>
        <CaixaPaga conta={conta} bloqueada={bloqueada} alternar={aoAlternar} />
      </View>
    </View>
  );
}

export function ContasFixas({
  mesId,
  lista,
  totalCentavos,
  nomesPessoas,
  acertos,
  aoArrastar,
}: {
  mesId: string;
  lista: ReturnType<typeof useContasFixas>;
  totalCentavos: number;
  nomesPessoas: ReadonlyMap<string, string>;
  acertos: readonly AcertoComPessoa[];
  aoArrastar: (arrastando: boolean) => void;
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
      {lista.contas && (
        <ListaReordenavel
          itens={lista.contas}
          reordenacao={lista.reordenacao}
          bloqueada={lista.carregando || lista.erroCarga}
          aoArrastar={aoArrastar}
          renderizar={(conta) => (
            <LinhaConta
              conta={conta}
              nomesPessoas={nomesPessoas}
              bloqueada={bloqueada}
              aoEditar={() => abrirFormulario(conta.id)}
              aoAlternar={() => void lista.alternarPagamento(conta)}
            />
          )}
        />
      )}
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

/**
 * Detalhe curto, para caber numa linha a 390 px ("Sua parte R$ 600,00 ·
 * Gabriel R$ 600,00"), e a versão completa para o leitor de tela.
 */
function detalharConta(
  conta: ContaFixa,
  nomesPessoas: ReadonlyMap<string, string>,
): { curto?: string; falado?: string } {
  const pausada = conta.valorTotalCentavos === 0;
  if (!conta.pessoaId) {
    return pausada ? { curto: 'Pausada', falado: 'Pausada' } : {};
  }

  const nome = nomesPessoas.get(conta.pessoaId);
  const { parteUsuarioCentavos, partePessoaCentavos } =
    calcularPartesContaFixa(conta);
  const suaParte = formatarBRL(parteUsuarioCentavos);
  const partePessoa = formatarBRL(partePessoaCentavos);
  const curto = `Sua parte ${suaParte} · ${nome ?? 'Pessoa'} ${partePessoa}`;
  const falado = `${nome ? `Dividida com ${nome}` : 'Conta Dividida'}, sua parte ${suaParte}, ${nome ? `parte de ${nome}` : 'parte da Pessoa'} ${partePessoa}`;
  return pausada
    ? { curto: `${curto} · Pausada`, falado: `${falado}, Pausada` }
    : { curto, falado };
}

const estilos = StyleSheet.create({
  editar: {
    minHeight: ALVO_TOQUE,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espaco.sm,
    marginHorizontal: -espaco.xs,
    paddingHorizontal: espaco.xs,
    paddingVertical: espaco.xxs,
    borderRadius: raio.bloco,
  },
  textos: { flex: 1, minWidth: 0 },
  // Reserva o lugar do check só na primeira linha; o detalhe usa a largura
  // toda e cabe numa linha a 390 px.
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.xs,
    minHeight: 40,
    paddingRight: ALVO_TOQUE - espaco.xxs,
  },
  posicaoCheck: { position: 'absolute', top: 0, right: -espaco.xs },
  nome: { flex: 1 },
  toque: {
    width: ALVO_TOQUE,
    height: ALVO_TOQUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: raio.pilula,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
