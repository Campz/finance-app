import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { listarAssinaturas } from '@/dados/assinaturas';
import { listarComprasParceladas } from '@/dados/comprasParceladas';
import type { Assinatura, CompraParcelada } from '@/orcamento';

import { useReordenacao } from './useReordenacao';

export function useItensCartaoMes(userId: string, mesId: string) {
  const [itens, definirItens] = useState<{
    assinaturas: Assinatura[];
    parcelas: CompraParcelada[];
  }>();
  const [erro, definirErro] = useState(false);
  const [carregando, definirCarregando] = useState(true);
  const recarga = useRef<(() => void) | null>(null);
  const ordemAssinaturas = useReordenacao(
    'assinatura',
    mesId,
    itens?.assinaturas,
    (alterar) =>
      definirItens(
        (atuais) =>
          atuais && { ...atuais, assinaturas: alterar(atuais.assinaturas) },
      ),
  );
  const ordemParcelas = useReordenacao(
    'compra_parcelada',
    mesId,
    itens?.parcelas,
    (alterar) =>
      definirItens(
        (atuais) => atuais && { ...atuais, parcelas: alterar(atuais.parcelas) },
      ),
  );
  const aguardarAssinaturas = ordemAssinaturas.aguardar;
  const aguardarParcelas = ordemParcelas.aguardar;

  useFocusEffect(
    useCallback(() => {
      let ativa = true;
      function carregar() {
        definirCarregando(true);
        definirErro(false);
        void Promise.all([aguardarAssinaturas(), aguardarParcelas()])
          .then(() =>
            Promise.all([
              listarAssinaturas(userId, mesId),
              listarComprasParceladas(userId, mesId),
            ]),
          )
          .then(
            ([assinaturas, parcelas]) => {
              if (ativa) definirItens({ assinaturas, parcelas });
            },
            (falha) => {
              if (!ativa) return;
              console.error('Falha ao carregar itens do cartão', falha);
              definirErro(true);
            },
          )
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
    }, [aguardarAssinaturas, aguardarParcelas, mesId, userId]),
  );

  return {
    itens,
    erro,
    carregando,
    tentarNovamente: () => recarga.current?.(),
    ordemAssinaturas,
    ordemParcelas,
  };
}
