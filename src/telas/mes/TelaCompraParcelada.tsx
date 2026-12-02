import { usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { CampoDinheiro } from '@/components/CampoDinheiro';
import { Estado } from '@/components/Estado';
import { BarraProgresso } from '@/components/BarraProgresso';
import { Cartao } from '@/components/Cartao';
import { MolduraCampo } from '@/components/MolduraCampo';
import {
  BotaoRemover,
  ConfirmacaoRemocao,
  RodapeSalvar,
} from '@/components/RodapeFormulario';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { espaco } from '@/components/tema';
import {
  atualizarCompraParcelada,
  buscarCompraParcelada,
  criarCompraParcelada,
  removerCompraParcelada,
} from '@/dados/comprasParceladas';
import { formatarBRL } from '@/lib/dinheiro';
import {
  VALOR_MAXIMO_PARCELA_CENTAVOS,
  lerParcelas,
  type CompraParcelada,
} from '@/orcamento';

type Props = {
  userId: string;
  mesId?: string;
  id?: string;
  aoFechar: () => void;
};

export function TelaCompraParcelada({ userId, mesId, id, aoFechar }: Props) {
  const [compra, definirCompraParcelada] = useState<CompraParcelada>();
  const [erro, definirErro] = useState(false);
  const [tentativa, definirTentativa] = useState(0);

  useEffect(() => {
    if (!id || !mesId) return;
    let ativa = true;
    void buscarCompraParcelada(userId, mesId, id).then(
      (item) => {
        if (ativa) definirCompraParcelada(item);
      },
      (falha) => {
        if (!ativa) return;
        console.error('Falha ao carregar a Compra Parcelada', falha);
        definirErro(true);
      },
    );
    return () => {
      ativa = false;
    };
  }, [userId, mesId, id, tentativa]);

  if (mesId && (!id || compra)) {
    return <Formulario {...{ userId, mesId, compra, aoFechar }} />;
  }

  return (
    <Tela
      centralizada
      rodape={
        <Botao titulo="Cancelar" variante="texto" aoPressionar={aoFechar} />
      }
    >
      {erro || !mesId ? (
        <Estado
          tipo="erro"
          titulo="Não foi possível carregar"
          mensagem="Confira a conexão e tente de novo."
        >
          {mesId && (
            <Botao
              titulo="Tentar de novo"
              aoPressionar={() => {
                definirErro(false);
                definirTentativa((atual) => atual + 1);
              }}
            />
          )}
        </Estado>
      ) : (
        <Estado tipo="carregando" titulo="Carregando…" />
      )}
    </Tela>
  );
}

function Formulario({
  userId,
  mesId,
  compra,
  aoFechar,
}: {
  userId: string;
  mesId: string;
  compra?: CompraParcelada;
  aoFechar: () => void;
}) {
  const [nome, definirNome] = useState(compra?.nome ?? '');
  const [valorParcelaCentavos, definirValor] = useState(
    compra?.valorParcelaCentavos ?? 0,
  );
  const [atual, definirAtual] = useState(
    compra ? String(compra.parcelaAtual) : '1',
  );
  const [total, definirTotal] = useState(
    compra ? String(compra.totalParcelas) : '',
  );
  const parcelas = lerParcelas(atual, total);
  const [confirmando, definirConfirmando] = useState(false);
  const [processando, definirProcessando] = useState(false);
  const [concluido, definirConcluido] = useState(false);
  const [erro, definirErro] = useState<string>();
  const valorInvalido = valorParcelaCentavos > VALOR_MAXIMO_PARCELA_CENTAVOS;
  const erroParcelas =
    !parcelas && total.trim()
      ? 'Informe números inteiros. A Parcela atual deve ficar entre 1 e o total.'
      : undefined;

  usePreventRemove(processando, () => {});
  useEffect(() => {
    if (concluido) aoFechar();
  }, [concluido, aoFechar]);

  async function gravar(operacao: () => Promise<void>, mensagem: string) {
    definirProcessando(true);
    definirErro(undefined);
    try {
      await operacao();
      definirConcluido(true);
    } catch (falha) {
      console.error(mensagem, falha);
      definirErro(mensagem);
    } finally {
      definirProcessando(false);
    }
  }

  function salvar() {
    if (!parcelas || !nome.trim() || valorInvalido) return;
    const valores = { nome: nome.trim(), valorParcelaCentavos, ...parcelas };
    return gravar(
      () =>
        compra
          ? atualizarCompraParcelada(userId, mesId, compra.id, valores)
          : criarCompraParcelada(userId, mesId, valores),
      'Não foi possível salvar',
    );
  }

  const rodape =
    confirmando && compra ? (
      <ConfirmacaoRemocao
        pergunta={`Remover ${compra.nome} deste Mês?`}
        ocupado={processando}
        aoCancelar={() => {
          definirErro(undefined);
          definirConfirmando(false);
        }}
        aoRemover={() =>
          gravar(
            () => removerCompraParcelada(userId, mesId, compra.id),
            'Não foi possível remover',
          )
        }
      />
    ) : (
      <RodapeSalvar
        aoSalvar={salvar}
        aoCancelar={aoFechar}
        carregando={processando}
        desabilitado={!nome.trim() || valorInvalido || !parcelas}
      />
    );

  return (
    <Tela
      icone={{
        nome: 'credit-card-clock-outline',
        categoria: 'compraParcelada',
      }}
      titulo={compra ? `Editar ${compra.nome}` : 'Nova Compra Parcelada'}
      rodape={rodape}
    >
      {erro && <Aviso tom="perigo" titulo={erro} mensagem="Tente novamente." />}
      <Cartao>
        <MolduraCampo
          rotulo="Nome"
          value={nome}
          onChangeText={definirNome}
          autoFocus
          editable={!processando && !confirmando}
        />
        <CampoDinheiro
          rotulo="Valor da Parcela"
          centavos={valorParcelaCentavos}
          aoMudar={definirValor}
          editable={!processando && !confirmando}
          erro={
            valorInvalido
              ? `Informe um valor de até ${formatarBRL(VALOR_MAXIMO_PARCELA_CENTAVOS)}.`
              : undefined
          }
        />
        <View style={estilos.parcelas}>
          <View style={estilos.campoParcela}>
            <MolduraCampo
              rotulo="Parcela atual"
              value={atual}
              onChangeText={definirAtual}
              inputMode="numeric"
              editable={!processando && !confirmando}
            />
          </View>
          <Texto
            variante="campo"
            tom="secundario"
            accessible={false}
            style={estilos.de}
          >
            de
          </Texto>
          <View style={estilos.campoParcela}>
            <MolduraCampo
              rotulo="Total de Parcelas"
              accessibilityHint={erroParcelas}
              value={total}
              onChangeText={definirTotal}
              inputMode="numeric"
              editable={!processando && !confirmando}
            />
          </View>
        </View>
        {erroParcelas ? (
          <Texto
            variante="legenda"
            tom="perigo"
            accessibilityLiveRegion="polite"
          >
            {erroParcelas}
          </Texto>
        ) : (
          parcelas && (
            <View style={estilos.progresso}>
              <BarraProgresso
                fracao={parcelas.parcelaAtual / parcelas.totalParcelas}
              />
              <Texto variante="legenda" tom="secundario">
                {parcelas.parcelaAtual === parcelas.totalParcelas
                  ? 'Última parcela'
                  : `Faltam ${parcelas.totalParcelas - parcelas.parcelaAtual} depois desta`}
              </Texto>
            </View>
          )
        )}
      </Cartao>
      {compra && !confirmando && (
        <BotaoRemover
          desabilitado={processando}
          aoPressionar={() => {
            definirErro(undefined);
            definirConfirmando(true);
          }}
        />
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  parcelas: { flexDirection: 'row', alignItems: 'flex-end', gap: espaco.xs },
  campoParcela: { flex: 1, minWidth: 0 },
  de: { paddingBottom: espaco.md },
  progresso: { gap: espaco.xs },
});
