import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { atualizarContaFixa, listarContasFixas } from '@/dados/contaFixa';
import type { ContaFixa } from '@/orcamento';

import { useReordenacao } from './useReordenacao';

export function useContasFixas(userId: string, mesId: string) {
  const [contas, definirContas] = useState<ContaFixa[]>();
  const [carregando, definirCarregando] = useState(true);
  const [erroCarga, definirErroCarga] = useState(false);
  const [erroPagamento, definirErroPagamento] = useState(false);
  const [pagamentoPendente, definirPagamentoPendente] = useState(false);
  const pagamentoEmCurso = useRef(false);
  const recarga = useRef<(() => void) | null>(null);
  const reordenacao = useReordenacao('conta_fixa', mesId, contas, (alterar) =>
    definirContas((atuais) => atuais && alterar(atuais)),
  );
  const { aguardar } = reordenacao;

  useFocusEffect(
    useCallback(() => {
      let ativa = true;
      function carregar() {
        definirCarregando(true);
        definirErroCarga(false);

        void Promise.resolve(aguardar())
          .then(() => listarContasFixas(userId, mesId))
          .then((lista) => {
            if (ativa) definirContas(lista);
          })
          .catch((erro) => {
            if (!ativa) return;
            console.error('Falha ao buscar Contas Fixas', erro);
            definirErroCarga(true);
          })
          .finally(() => {
            if (ativa) definirCarregando(false);
          });
      }

      recarga.current = carregar;
      carregar();
      return () => {
        ativa = false;
        recarga.current = null;
      };
    }, [aguardar, userId, mesId]),
  );

  async function alternarPagamento(conta: ContaFixa) {
    if (pagamentoEmCurso.current) return;
    pagamentoEmCurso.current = true;
    definirPagamentoPendente(true);
    definirErroPagamento(false);
    const mudarPaga = (paga: boolean) =>
      definirContas((atual) =>
        atual?.map((item) => (item.id === conta.id ? { ...item, paga } : item)),
      );

    mudarPaga(!conta.paga);
    try {
      await atualizarContaFixa(userId, mesId, conta.id, { paga: !conta.paga });
    } catch (erro) {
      console.error('Falha ao marcar Conta Fixa', erro);
      mudarPaga(conta.paga);
      definirErroPagamento(true);
    } finally {
      pagamentoEmCurso.current = false;
      definirPagamentoPendente(false);
    }
  }

  return {
    contas,
    carregando,
    erroCarga,
    erroPagamento,
    pagamentoPendente,
    reordenacao,
    alternarPagamento,
    recarregar: () => recarga.current?.(),
  };
}
