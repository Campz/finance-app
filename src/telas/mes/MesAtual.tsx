import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { Tela } from '@/components/Tela';
import { buscarMesAtual } from '@/dados/mes';
import type { Mes } from '@/orcamento';

import { CriarPrimeiroMes } from './CriarPrimeiroMes';
import { TelaMes } from './TelaMes';

type Carga =
  { tipo: 'carregando' | 'erro' | 'vazio' } | { tipo: 'mes'; mes: Mes };

export function MesAtual({
  userId,
  iniciarCriacao,
}: {
  userId: string;
  iniciarCriacao?: boolean;
}) {
  const [carga, definirCarga] = useState<Carga>({ tipo: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [criando, definirCriando] = useState(false);
  const versaoCarga = useRef(0);

  const focada = useIsFocused();

  useEffect(() => {
    if (!focada) return;
    let ativa = true;
    const versao = versaoCarga.current;
    void buscarMesAtual(userId).then(
      (mes) => {
        if (ativa && versao === versaoCarga.current) {
          definirCarga(mes ? { tipo: 'mes', mes } : { tipo: 'vazio' });
        }
      },
      (erro) => {
        if (!ativa || versao !== versaoCarga.current) return;
        console.error('Falha ao buscar o Mês Atual', erro);
        definirCarga((atual) =>
          atual.tipo === 'mes' ? atual : { tipo: 'erro' },
        );
      },
    );
    return () => {
      ativa = false;
    };
  }, [focada, userId, tentativa]);

  function mostrarMes(mes: Mes | null) {
    versaoCarga.current += 1;
    definirCriando(false);
    definirCarga(mes ? { tipo: 'mes', mes } : { tipo: 'vazio' });
  }

  function atualizarMesExibido(mes: Mes) {
    definirCarga((atual) =>
      atual.tipo === 'mes' && atual.mes.id === mes.id
        ? { tipo: 'mes', mes }
        : atual,
    );
  }

  if (carga.tipo === 'mes') {
    return (
      <TelaMes
        key={carga.mes.id}
        userId={userId}
        mes={carga.mes}
        aoSalvar={atualizarMesExibido}
        aoMudarMesAtual={mostrarMes}
      />
    );
  }

  if (carga.tipo === 'vazio' && (criando || iniciarCriacao)) {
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
