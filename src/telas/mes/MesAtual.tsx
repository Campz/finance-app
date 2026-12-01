import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { sair } from '@/auth/sessao';
import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { Tela } from '@/components/Tela';
import { buscarMesAtual } from '@/dados/mes';
import { formatarMes } from '@/lib/datas';
import type { Mes } from '@/orcamento';

import { CriarPrimeiroMes } from './CriarPrimeiroMes';
import { OrcamentoDoMes } from './OrcamentoDoMes';

type Carga =
  { tipo: 'carregando' | 'erro' | 'vazio' } | { tipo: 'mes'; mes: Mes };

export function MesAtual({ userId }: { userId: string }) {
  const [carga, definirCarga] = useState<Carga>({ tipo: 'carregando' });
  const [tentativa, definirTentativa] = useState(0);
  const [criando, definirCriando] = useState(false);
  const [saindo, definirSaindo] = useState(false);
  const [erroAoSair, definirErroAoSair] = useState(false);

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

  async function encerrarSessao() {
    definirSaindo(true);
    definirErroAoSair(false);
    try {
      await sair();
    } catch (erro) {
      console.error('Falha ao sair', erro);
      definirErroAoSair(true);
    } finally {
      definirSaindo(false);
    }
  }

  const rodape = (
    <>
      {erroAoSair && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível sair"
          mensagem="Tente novamente."
        />
      )}
      <View style={estilos.sair}>
        <Botao
          variante="texto"
          titulo="Sair"
          carregando={saindo}
          aoPressionar={encerrarSessao}
        />
      </View>
    </>
  );

  function mostrarMes(mes: Mes) {
    definirCarga({ tipo: 'mes', mes });
  }

  if (carga.tipo === 'mes') {
    const { mes } = carga;
    return (
      <Tela
        titulo={formatarMes(mes.ano, mes.mes)}
        sobretitulo="Mês Atual"
        rodape={rodape}
      >
        <OrcamentoDoMes
          key={mes.id}
          userId={userId}
          mes={mes}
          aoSalvar={mostrarMes}
        />
      </Tela>
    );
  }

  if (carga.tipo === 'vazio' && criando) {
    return (
      <CriarPrimeiroMes userId={userId} aoCriar={mostrarMes} sair={rodape} />
    );
  }

  return (
    <Tela centralizada rodape={rodape}>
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

const estilos = StyleSheet.create({ sair: { alignItems: 'center' } });
