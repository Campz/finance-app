import { router } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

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
import { LARGURA_ALCA, ListaReordenavel } from './ListaReordenavel';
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
  comAlca,
  bloqueada,
  aoEditar,
  aoAlternar,
}: {
  conta: ContaFixa;
  nomesPessoas: ReadonlyMap<string, string>;
  comAlca: boolean;
  bloqueada: boolean;
  aoEditar: () => void;
  aoAlternar: () => void;
}) {
  const cores = useCores();
  const detalhe = detalharConta(conta, nomesPessoas);
  const valor = formatarBRL(conta.valorTotalCentavos);

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[conta.nome, detalhe.falado, valor]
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
          {detalhe.curto && (
            <DetalheConta detalhe={detalhe} comAlca={comAlca} />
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

/**
 * Linha de detalhe abaixo do nome e do valor. A alça de arrasto só ocupa o
 * topo da linha, então o detalhe avança por baixo dela e usa a largura toda
 * do item. Na Conta Dividida fica numa linha só: os valores aparecem sempre e,
 * se faltar espaço, o nome da Pessoa termina em reticências. Com fonte
 * ampliada, o texto corrido quebra linha normalmente.
 */
function DetalheConta({
  detalhe,
  comAlca,
}: {
  detalhe: DetalhesConta;
  comAlca: boolean;
}) {
  const { fontScale } = useWindowDimensions();
  const estender = comAlca && { marginRight: -LARGURA_ALCA };
  const { divisao } = detalhe;

  if (!divisao || fontScale > FONTE_LINHA_UNICA) {
    return (
      <Texto variante="legenda" tom="secundario" style={estender}>
        {detalhe.curto}
      </Texto>
    );
  }

  return (
    <View style={[estilos.detalhe, estender]}>
      <Texto variante="legenda" tom="secundario" style={estilos.fixo}>
        {`Sua parte ${divisao.suaParte}`}
      </Texto>
      <Texto variante="legenda" tom="secundario" style={estilos.fixo}>
        ·
      </Texto>
      <Texto
        variante="legenda"
        tom="secundario"
        numberOfLines={1}
        style={estilos.nomePessoa}
      >
        {divisao.nome}
      </Texto>
      <Texto variante="legenda" tom="secundario" style={estilos.fixo}>
        {divisao.partePessoa}
        {divisao.pausada ? ' · Pausada' : ''}
      </Texto>
    </View>
  );
}

/** Acima desta escala de fonte, o detalhe volta a ser texto corrido. */
const FONTE_LINHA_UNICA = 1.15;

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
          renderizar={(conta, comAlca) => (
            <LinhaConta
              conta={conta}
              nomesPessoas={nomesPessoas}
              comAlca={comAlca}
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
): DetalhesConta {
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
  const divisao = { suaParte, nome: nome ?? 'Pessoa', partePessoa, pausada };
  return pausada
    ? { curto: `${curto} · Pausada`, falado: `${falado}, Pausada`, divisao }
    : { curto, falado, divisao };
}

type DetalhesConta = {
  curto?: string;
  falado?: string;
  /** Partes da Conta Dividida, para montar a linha única. */
  divisao?: {
    suaParte: string;
    nome: string;
    partePessoa: string;
    pausada: boolean;
  };
};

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
  // toda (inclusive abaixo da alça) e cabe numa linha a 390 px.
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.xs,
    minHeight: 40,
    paddingRight: ALVO_TOQUE - espaco.xxs,
  },
  posicaoCheck: { position: 'absolute', top: 0, right: -espaco.xs },
  nome: { flex: 1 },
  detalhe: { flexDirection: 'row', columnGap: espaco.xxs },
  fixo: { flexShrink: 0 },
  nomePessoa: { flexShrink: 1, minWidth: 0 },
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
