import { useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { Aviso } from '@/components/Aviso';
import { Icone } from '@/components/Icone';
import { ALVO_TOQUE, espaco, raio, useCores } from '@/components/tema';

import type { Reordenacao } from './useReordenacao';

/**
 * Largura que a alça ocupa à direita do conteúdo (alvo de toque + vão). A alça
 * fica só no topo da linha; abaixo dela o conteúdo pode usar esse espaço.
 */
export const LARGURA_ALCA = ALVO_TOQUE + espaco.xs;

type ItemDeLista = { id: string; nome: string };
export type ControleLista = {
  reordenacao: Reordenacao;
  aoArrastar: (arrastando: boolean) => void;
  bloqueada?: boolean;
};

type Arrasto = {
  id: string;
  destino: number;
  deslocamento: number;
  passo: number;
};

export function ListaReordenavel<Item extends ItemDeLista>({
  itens,
  reordenacao,
  aoArrastar,
  bloqueada,
  renderizar,
}: ControleLista & {
  itens: readonly Item[];
  /** `comAlca`: a linha tem a alça à direita (lista com mais de um item). */
  renderizar: (item: Item, comAlca: boolean) => ReactNode;
}) {
  const alturas = useRef(new Map<string, number>());
  const [arrasto, definirArrasto] = useState<Arrasto>();
  const origem = itens.findIndex(({ id }) => id === arrasto?.id);
  const cores = useCores();

  if (itens.length === 0) return null;

  function calcularArrasto(indice: number, deslocamento: number): Arrasto {
    let fim = 0;
    const linhas = itens.map(({ id }) => {
      const altura = alturas.current.get(id) ?? ALVO_TOQUE;
      const inicio = fim;
      fim += altura + espaco.sm;
      return { inicio, altura };
    });
    const linha = linhas[indice];
    const limiteInferior = fim - espaco.sm - linha.inicio - linha.altura;
    const movimento = Math.max(
      -linha.inicio,
      Math.min(deslocamento, limiteInferior),
    );
    const borda = linha.inicio + movimento + (movimento > 0 ? linha.altura : 0);
    let destino = indice;
    // Compara com o centro dos vizinhos na posição original, inclusive linhas de alturas diferentes.
    linhas.forEach(({ inicio, altura }, vizinho) => {
      const passou =
        movimento > 0
          ? vizinho > indice && borda >= inicio + altura / 2
          : vizinho < indice && borda <= inicio + altura / 2;
      if (passou)
        destino = movimento > 0 ? vizinho : Math.min(destino, vizinho);
    });
    return {
      id: itens[indice].id,
      destino,
      deslocamento: movimento,
      passo: linha.altura + espaco.sm,
    };
  }

  return (
    <>
      {reordenacao.erro && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível salvar a ordem"
          mensagem="Confira a conexão e tente de novo. Se a lista mudou, reabra o Mês."
        />
      )}
      <View style={estilos.lista}>
        {itens.map((item, indice) => {
          const ativa = item.id === arrasto?.id;
          let deslocamento = 0;
          if (arrasto) {
            if (ativa) deslocamento = arrasto.deslocamento;
            else if (origem < indice && indice <= arrasto.destino)
              deslocamento = -arrasto.passo;
            else if (arrasto.destino <= indice && indice < origem)
              deslocamento = arrasto.passo;
          }

          return (
            <View
              key={item.id}
              onLayout={({ nativeEvent }) => {
                alturas.current.set(item.id, nativeEvent.layout.height);
              }}
              style={[
                estilos.linha,
                deslocamento !== 0 && {
                  transform: [{ translateY: deslocamento }],
                },
                ativa && {
                  zIndex: 1,
                  backgroundColor: cores.superficieAlternativa,
                },
              ]}
            >
              <View style={estilos.conteudo}>
                {renderizar(item, itens.length > 1)}
              </View>
              {itens.length > 1 && (
                <Alca
                  nome={item.nome}
                  indice={indice}
                  total={itens.length}
                  bloqueada={!!bloqueada || reordenacao.pendente}
                  aoIniciar={() => aoArrastar(true)}
                  aoMover={(delta) =>
                    definirArrasto(calcularArrasto(indice, delta))
                  }
                  aoSoltar={(delta) => {
                    reordenacao.mover(
                      item.id,
                      calcularArrasto(indice, delta).destino,
                    );
                  }}
                  aoFinalizar={() => {
                    definirArrasto(undefined);
                    aoArrastar(false);
                  }}
                  mover={(destino) => reordenacao.mover(item.id, destino)}
                />
              )}
            </View>
          );
        })}
      </View>
    </>
  );
}

function Alca({
  nome,
  indice,
  total,
  bloqueada,
  aoIniciar,
  aoMover,
  aoSoltar,
  aoFinalizar,
  mover,
}: {
  nome: string;
  indice: number;
  total: number;
  bloqueada: boolean;
  aoIniciar: () => void;
  aoMover: (delta: number) => void;
  aoSoltar: (delta: number) => void;
  aoFinalizar: () => void;
  mover: (destino: number) => void;
}) {
  const cores = useCores();
  const inicioY = useRef(0);
  const gesto = usePanGesture({
    enabled: !bloqueada,
    runOnJS: true,
    maxPointers: 1,
    minDistance: 3,
    activeCursor: 'grabbing',
    // A alça acompanha a linha. Use coordenadas da janela durante todo o gesto.
    onBegin: ({ absoluteY }) => {
      inicioY.current = absoluteY;
      aoIniciar();
    },
    onUpdate: ({ absoluteY }) => aoMover(absoluteY - inicioY.current),
    onDeactivate: ({ absoluteY, canceled }) => {
      if (!canceled) aoSoltar(absoluteY - inicioY.current);
    },
    onFinalize: aoFinalizar,
  });
  const moverAcima = { name: 'moverAcima', label: 'Mover para cima' };
  const moverAbaixo = { name: 'moverAbaixo', label: 'Mover para baixo' };
  const aoPressionarTecla: ViewProps['onKeyDown'] = (evento) => {
    if (bloqueada) return;
    const { key } = evento.nativeEvent;
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      evento.preventDefault();
      mover(indice + (key === 'ArrowUp' ? -1 : 1));
    }
  };

  return (
    <GestureDetector gesture={gesto} touchAction={bloqueada ? 'pan-y' : 'none'}>
      <View
        onKeyDown={Platform.OS === 'web' ? aoPressionarTecla : undefined}
        accessible
        tabIndex={bloqueada ? -1 : 0}
        accessibilityRole="adjustable"
        accessibilityLabel={`Reordenar ${nome}`}
        accessibilityHint="Arraste ou use as ações Mover para cima e Mover para baixo."
        accessibilityValue={{ min: 1, max: total, now: indice + 1 }}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={indice + 1}
        accessibilityState={{ disabled: bloqueada }}
        accessibilityActions={
          bloqueada
            ? []
            : [
                ...(indice > 0 ? [moverAcima] : []),
                ...(indice < total - 1 ? [moverAbaixo] : []),
              ]
        }
        onAccessibilityAction={({ nativeEvent }) => {
          if (bloqueada) return;
          if (
            nativeEvent.actionName === moverAcima.name ||
            nativeEvent.actionName === 'decrement'
          )
            mover(indice - 1);
          if (
            nativeEvent.actionName === moverAbaixo.name ||
            nativeEvent.actionName === 'increment'
          )
            mover(indice + 1);
        }}
        style={[
          estilos.alca,
          !bloqueada && Platform.OS === 'web' && { cursor: 'pointer' },
        ]}
      >
        <Icone nome="drag-vertical" cor={cores.textoSecundario} tamanho={22} />
      </View>
    </GestureDetector>
  );
}

const estilos = StyleSheet.create({
  lista: { gap: espaco.sm },
  linha: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espaco.xs,
    borderRadius: raio.bloco,
  },
  conteudo: { flex: 1, minWidth: 0 },
  alca: {
    width: ALVO_TOQUE,
    height: ALVO_TOQUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
