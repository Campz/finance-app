import { useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { sair } from '@/auth/sessao';
import { Aviso } from '@/components/Aviso';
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
  const [saindo, definirSaindo] = useState(false);
  const [erroAoSair, definirErroAoSair] = useState(false);

  const focada = useIsFocused();

  useEffect(() => {
    if (!focada) return;
    let ativa = true;
    void buscarMesAtual(userId).then(
      (mes) => {
        if (ativa) definirCarga(mes ? { tipo: 'mes', mes } : { tipo: 'vazio' });
      },
      (erro) => {
        if (!ativa) return;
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
      <TelaMes
        userId={userId}
        mes={mes}
        aoSalvar={mostrarMes}
        rodape={rodape}
      />
    );
  }

  if (carga.tipo === 'vazio' && (criando || iniciarCriacao)) {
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
