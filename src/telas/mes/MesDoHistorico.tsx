import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { Tela } from '@/components/Tela';
import { buscarMes, buscarMesAtual } from '@/dados/mes';
import type { Mes } from '@/orcamento';

import { TelaMes } from './TelaMes';

type Carga =
  | { tipo: 'carregando' | 'erro' | 'vazio' }
  | { tipo: 'mes'; mes: Mes; anterior: boolean };

export function MesDoHistorico({ userId, id }: { userId: string; id: string }) {
  const [carga, definirCarga] = useState<Carga>({ tipo: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);

  useEffect(() => {
    let ativa = true;
    void Promise.all([buscarMes(userId, id), buscarMesAtual(userId)]).then(
      ([mes, atual]) => {
        if (!ativa) return;
        definirCarga(
          mes
            ? { tipo: 'mes', mes, anterior: mes.id !== atual?.id }
            : { tipo: 'vazio' },
        );
      },
      (erro) => {
        if (!ativa) return;
        console.error('Falha ao buscar o Mês do Histórico', erro);
        definirCarga({ tipo: 'erro' });
      },
    );
    return () => {
      ativa = false;
    };
  }, [userId, id, tentativa]);

  function voltar() {
    if (router.canGoBack()) router.back();
    else router.replace('/historico');
  }

  if (carga.tipo === 'mes') {
    return (
      <TelaMes
        userId={userId}
        mes={carga.mes}
        anterior={carga.anterior}
        aoSalvar={(mes) => definirCarga({ ...carga, mes })}
        aoVoltar={voltar}
      />
    );
  }

  return (
    <Tela centralizada voltar={{ titulo: 'Histórico', aoPressionar: voltar }}>
      {carga.tipo === 'carregando' && (
        <Estado tipo="carregando" titulo="Carregando…" />
      )}
      {carga.tipo === 'vazio' && (
        <Estado
          tipo="vazio"
          titulo="Mês indisponível"
          icone="calendar-remove-outline"
          mensagem="Volte ao Histórico para ver seus Meses."
        />
      )}
      {carga.tipo === 'erro' && (
        <Estado
          tipo="erro"
          titulo="Não foi possível carregar"
          mensagem="Confira a conexão e tente de novo."
        >
          <Botao
            titulo="Tentar de novo"
            aoPressionar={() => {
              definirCarga({ tipo: 'carregando' });
              definirTentativa((atual) => atual + 1);
            }}
          />
        </Estado>
      )}
    </Tela>
  );
}
