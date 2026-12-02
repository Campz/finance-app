import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { Icone } from '@/components/Icone';
import { ALVO_TOQUE, espaco, raio, useCores } from '@/components/tema';
import { criarMes } from '@/dados/mes';
import { formatarMes } from '@/lib/datas';
import {
  PERCENTUAL_DIZIMO_PADRAO,
  PERCENTUAL_INVESTIMENTO_PADRAO,
  type Mes,
} from '@/orcamento';

import { CamposOrcamento, useRascunhoOrcamento } from './CamposOrcamento';
import { LinhasResumo } from './LinhasResumo';

type Props = {
  userId: string;
  aoCriar: (mes: Mes) => void;
};

export function CriarPrimeiroMes({ userId, aoCriar }: Props) {
  const [indiceMes, definirIndiceMes] = useState(() => {
    const hoje = new Date();
    return hoje.getFullYear() * 12 + hoje.getMonth();
  });
  const ano = Math.floor(indiceMes / 12);
  const mes = (indiceMes % 12) + 1;
  const rascunho = useRascunhoOrcamento({
    salarioCentavos: 0,
    percentualDizimo: PERCENTUAL_DIZIMO_PADRAO,
    percentualInvestimento: PERCENTUAL_INVESTIMENTO_PADRAO,
  });
  const [criando, definirCriando] = useState(false);
  const emAndamento = useRef(false);
  const [erro, definirErro] = useState(false);
  const podeCriar = rascunho.valido && rascunho.valores.salarioCentavos > 0;

  async function criar() {
    if (emAndamento.current || !podeCriar) return;

    emAndamento.current = true;
    definirCriando(true);
    definirErro(false);
    try {
      aoCriar(await criarMes(userId, { ano, mes, ...rascunho.valores }));
    } catch (erro) {
      console.error('Falha ao criar o primeiro Mês', erro);
      definirErro(true);
    } finally {
      emAndamento.current = false;
      definirCriando(false);
    }
  }

  return (
    <Tela
      sobretitulo="Bem-vindo"
      titulo="Criar primeiro Mês"
      rodape={
        <Botao
          titulo="Criar Mês"
          expandido
          carregando={criando}
          desabilitado={!podeCriar}
          aoPressionar={criar}
        />
      }
    >
      <Cartao
        titulo="Mês"
        icone={{ nome: 'calendar-month', categoria: 'primaria' }}
      >
        <View style={estilos.seletor}>
          <BotaoSeta
            direcao="anterior"
            desabilitado={criando || indiceMes === 12}
            aoPressionar={() => definirIndiceMes((atual) => atual - 1)}
          />
          <Texto
            variante="secao"
            accessibilityLiveRegion="polite"
            style={estilos.data}
          >
            {formatarMes(ano, mes)}
          </Texto>
          <BotaoSeta
            direcao="proximo"
            desabilitado={criando || indiceMes === 119999}
            aoPressionar={() => definirIndiceMes((atual) => atual + 1)}
          />
        </View>
      </Cartao>
      <Cartao
        titulo="Salário e percentuais"
        icone={{ nome: 'cash-multiple', categoria: 'primaria' }}
      >
        <CamposOrcamento rascunho={rascunho} criacao bloqueado={criando} />
      </Cartao>
      <Cartao
        titulo="Prévia"
        icone={{ nome: 'eye-outline', categoria: 'cartao' }}
      >
        <LinhasResumo valores={rascunho.valores} />
      </Cartao>
      {erro && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível criar o Mês"
          mensagem="Confira a conexão e tente de novo."
        />
      )}
    </Tela>
  );
}

/** Seta de 48 dp do seletor de mês (sem lib de calendário). */
function BotaoSeta({
  direcao,
  desabilitado,
  aoPressionar,
}: {
  direcao: 'anterior' | 'proximo';
  desabilitado: boolean;
  aoPressionar: () => void;
}) {
  const cores = useCores();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        direcao === 'anterior' ? 'Mês anterior' : 'Próximo mês'
      }
      accessibilityState={{ disabled: desabilitado }}
      disabled={desabilitado}
      onPress={aoPressionar}
      style={({ pressed }) => [
        estilos.seta,
        {
          backgroundColor: pressed
            ? cores.superficieAlternativa
            : cores.superficieElevada,
        },
        desabilitado && estilos.inativa,
      ]}
    >
      <Icone
        nome={direcao === 'anterior' ? 'chevron-left' : 'chevron-right'}
        cor={cores.primaria}
        tamanho={28}
      />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  seletor: { flexDirection: 'row', alignItems: 'center', gap: espaco.xs },
  data: { flex: 1, textAlign: 'center' },
  seta: {
    width: ALVO_TOQUE,
    height: ALVO_TOQUE,
    borderRadius: raio.pilula,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inativa: { opacity: 0.4 },
});
