import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { listarSituacoesAcerto, marcarAcertoRecebido } from '@/dados/acertos';
import { listarPessoas } from '@/dados/pessoas';
import type { Pessoa, SituacaoAcerto } from '@/orcamento';

type DadosAcertos = { pessoas: Pessoa[]; situacoes: SituacaoAcerto[] };

export function useAcertosMes(userId: string, mesId: string) {
  const [dados, definirDados] = useState<DadosAcertos>();
  const [carregando, definirCarregando] = useState(true);
  const [erroCarga, definirErroCarga] = useState(false);
  const [erroRecebimento, definirErroRecebimento] = useState(false);
  const [gravando, definirGravando] = useState(false);
  const gravacao = useRef<Promise<void> | null>(null);
  const recarga = useRef<(() => void) | null>(null);

  useFocusEffect(
    useCallback(() => {
      let ativa = true;
      let carregando = false;

      async function carregar() {
        if (carregando) return;
        carregando = true;
        definirCarregando(true);
        definirErroCarga(false);
        try {
          await gravacao.current;
          if (!ativa) return;
          const [pessoas, situacoes] = await Promise.all([
            listarPessoas(userId),
            listarSituacoesAcerto(userId, mesId),
          ]);
          if (ativa) definirDados({ pessoas, situacoes });
        } catch (erro) {
          if (!ativa) return;
          console.error('Falha ao carregar Acertos do Mês', erro);
          definirErroCarga(true);
        } finally {
          carregando = false;
          if (ativa) definirCarregando(false);
        }
      }

      recarga.current = carregar;
      void carregar();
      return () => {
        ativa = false;
        recarga.current = null;
      };
    }, [userId, mesId]),
  );

  function receber(pessoaId: string) {
    if (!dados || carregando || erroCarga || gravacao.current) return;
    definirErroRecebimento(false);
    definirGravando(true);
    definirDados({
      ...dados,
      situacoes: [
        ...dados.situacoes.filter((situacao) => situacao.pessoaId !== pessoaId),
        { pessoaId, recebido: true },
      ],
    });

    gravacao.current = marcarAcertoRecebido(userId, mesId, pessoaId)
      .catch((erro) => {
        console.error('Falha ao marcar Acerto como recebido', erro);
        definirDados(dados);
        definirErroRecebimento(true);
      })
      .finally(() => {
        gravacao.current = null;
        definirGravando(false);
      });
  }

  return {
    dados,
    erroCarga,
    erroRecebimento,
    bloqueado: carregando || erroCarga || gravando,
    receber,
    recarregar: () => recarga.current?.(),
  };
}
