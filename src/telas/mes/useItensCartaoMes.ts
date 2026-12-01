import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';

import { listarAssinaturas } from '@/dados/assinaturas';
import { listarComprasParceladas } from '@/dados/comprasParceladas';
import type { Assinatura, CompraParcelada } from '@/orcamento';

export function useItensCartaoMes(userId: string, mesId: string) {
  const [itens, definirItens] = useState<{
    assinaturas: Assinatura[];
    parcelas: CompraParcelada[];
  }>();
  const [erro, definirErro] = useState(false);
  const [tentativa, definirTentativa] = useState(0);
  const focado = useIsFocused();

  useEffect(() => {
    if (!focado) return;
    let ativa = true;
    void Promise.all([
      listarAssinaturas(userId, mesId),
      listarComprasParceladas(userId, mesId),
    ]).then(
      ([assinaturas, parcelas]) => {
        if (!ativa) return;
        definirItens({ assinaturas, parcelas });
        definirErro(false);
      },
      (falha) => {
        if (!ativa) return;
        console.error('Falha ao carregar itens do cartão', falha);
        definirErro(true);
      },
    );
    return () => {
      ativa = false;
    };
  }, [focado, mesId, tentativa, userId]);

  function tentarNovamente() {
    definirErro(false);
    definirTentativa((atual) => atual + 1);
  }

  return { itens, erro, tentarNovamente };
}
