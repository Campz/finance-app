import { useEffect, useState } from 'react';

import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { Tela } from '@/components/Tela';
import { buscarMesAtual } from '@/dados/mes';
import { formatarMes } from '@/lib/datas';
import type { Mes } from '@/orcamento';

import { CriarPrimeiroMes } from './CriarPrimeiroMes';
import { DetalhesMes } from './DetalhesMes';

type Carga =
  { tipo: 'carregando' | 'erro' | 'vazio' } | { tipo: 'mes'; mes: Mes };

export function MesAtual({ userId }: { userId: string }) {
  const [carga, definirCarga] = useState<Carga>({ tipo: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [criando, definirCriando] = useState(false);

  useEffect(() => {
    let ativa = true;
    void buscarMesAtual(userId).then(
      (mes) => {
        if (ativa) definirCarga(mes ? { tipo: 'mes', mes } : { tipo: 'vazio' });
      },
      (erro) => {
        if (!ativa) return;
        console.error('Falha ao buscar o Mês Atual', erro);
        definirCarga({ tipo: 'erro' });
      },
    );

    return () => {
      ativa = false;
    };
  }, [userId, tentativa]);

  function mostrarMes(mes: Mes) {
    definirCarga({ tipo: 'mes', mes });
  }

  if (carga.tipo === 'mes') {
    const { mes } = carga;
    return (
      <Tela titulo={formatarMes(mes.ano, mes.mes)} sobretitulo="Mês Atual">
        <DetalhesMes
          key={mes.id}
          userId={userId}
          mes={mes}
          aoSalvar={mostrarMes}
        />
      </Tela>
    );
  }

  if (carga.tipo === 'vazio' && criando) {
    return <CriarPrimeiroMes userId={userId} aoCriar={mostrarMes} />;
  }

  return (
    <Tela centralizada>
      {carga.tipo === 'carregando' && (
        <Estado tipo="carregando" titulo="Carregando…" />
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
      {carga.tipo === 'vazio' && (
        <Estado
          tipo="vazio"
          titulo="Nenhum Mês ainda"
          mensagem="Crie seu primeiro Mês para planejar o Salário, o Dízimo e o Teto do Cartão."
        >
          <Botao
            titulo="Criar primeiro Mês"
            aoPressionar={() => definirCriando(true)}
          />
        </Estado>
      )}
    </Tela>
  );
}
