import { useCallback, useRef, useState } from 'react';

import { reordenarItens, type TabelaReordenavel } from '@/dados/reordenarItens';

type ItemComOrdem = { id: string; ordem: number };

export type Reordenacao = {
  pendente: boolean;
  erro: boolean;
  mover: (id: string, destino: number) => void;
};

export function useReordenacao<Item extends ItemComOrdem>(
  tabela: TabelaReordenavel,
  mesId: string,
  itens: readonly Item[] | undefined,
  atualizar: (alterar: (atuais: Item[]) => Item[]) => void,
) {
  const emCurso = useRef<Promise<void> | null>(null);
  const [pendente, definirPendente] = useState(false);
  const [erro, definirErro] = useState(false);
  const aguardar = useCallback(() => emCurso.current, []);

  function mover(id: string, destino: number) {
    if (emCurso.current || !itens) return;
    const origem = itens.findIndex((item) => item.id === id);
    if (
      origem < 0 ||
      origem === destino ||
      destino < 0 ||
      destino >= itens.length
    ) {
      return;
    }
    const anterior = itens;
    const nova = [...itens];
    nova.splice(destino, 0, ...nova.splice(origem, 1));
    const comOrdem = nova.map((item, indice) => ({
      ...item,
      ordem: indice + 1,
    }));

    // Aplica só a ordem, inclusive na reversão, para preservar alterações de pagamento.
    function aplicar(ordenados: readonly Item[]) {
      atualizar((atuais) => {
        const porId = new Map(atuais.map((item) => [item.id, item]));
        return ordenados.map((item) => ({
          ...(porId.get(item.id) ?? item),
          ordem: item.ordem,
        }));
      });
    }

    definirErro(false);
    definirPendente(true);
    aplicar(comOrdem);
    emCurso.current = reordenarItens(
      tabela,
      mesId,
      nova.map((item) => item.id),
    )
      .catch((falha) => {
        console.error('Falha ao salvar a ordem da lista', falha);
        aplicar(anterior);
        definirErro(true);
      })
      .finally(() => {
        emCurso.current = null;
        definirPendente(false);
      });
  }

  return { pendente, erro, mover, aguardar };
}
