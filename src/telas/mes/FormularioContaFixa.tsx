import { router, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { CampoDinheiro } from '@/components/CampoDinheiro';
import { Cartao } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { MolduraCampo } from '@/components/MolduraCampo';
import { Tela } from '@/components/Tela';
import {
  atualizarContaFixa,
  buscarContaFixa,
  criarContaFixa,
  removerContaFixa,
} from '@/dados/contaFixa';
import { CONTA_FIXA_MAXIMA_CENTAVOS, type ContaFixa } from '@/orcamento';

function fecharFormulario() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

type Props = {
  userId: string;
  mesId: string;
};

function CamposContaFixa({
  userId,
  mesId,
  conta,
}: Props & { conta?: ContaFixa }) {
  const [nome, definirNome] = useState(conta?.nome ?? '');
  const [valorTotalCentavos, definirValor] = useState(
    conta?.valorTotalCentavos ?? 0,
  );
  const [confirmando, definirConfirmando] = useState(false);
  const [ocupado, definirOcupado] = useState(false);
  const [concluido, definirConcluido] = useState(false);
  const [erro, definirErro] = useState<string>();
  const emCurso = useRef(false);
  const nomeValido = nome.trim().length > 0;
  const valorValido = valorTotalCentavos <= CONTA_FIXA_MAXIMA_CENTAVOS;

  usePreventRemove(ocupado, () => {});
  useEffect(() => {
    if (concluido && !ocupado) fecharFormulario();
  }, [concluido, ocupado]);

  async function executar(acao: () => Promise<void>, mensagemErro: string) {
    if (emCurso.current) return;
    emCurso.current = true;
    definirOcupado(true);
    definirErro(undefined);
    try {
      await acao();
      definirConcluido(true);
    } catch (erro) {
      console.error(mensagemErro, erro);
      definirErro(mensagemErro);
    } finally {
      emCurso.current = false;
      definirOcupado(false);
    }
  }

  function salvar() {
    if (!nomeValido || !valorValido) return;
    const valores = { nome: nome.trim(), valorTotalCentavos };

    void executar(
      () =>
        conta
          ? atualizarContaFixa(userId, mesId, conta.id, valores)
          : criarContaFixa(userId, mesId, valores),
      'Não foi possível salvar',
    );
  }

  function cancelarConfirmacao() {
    definirConfirmando(false);
    definirErro(undefined);
  }

  return (
    <Tela
      titulo={conta ? `Editar ${conta.nome}` : 'Nova Conta Fixa'}
      rodape={
        confirmando && conta ? (
          <Aviso tom="perigo" titulo={`Remover ${conta.nome} deste Mês?`}>
            <Botao
              titulo="Cancelar"
              variante="secundario"
              desabilitado={ocupado}
              aoPressionar={cancelarConfirmacao}
            />
            <Botao
              titulo="Remover"
              variante="perigo"
              carregando={ocupado}
              aoPressionar={() =>
                void executar(
                  () => removerContaFixa(userId, mesId, conta.id),
                  'Não foi possível remover',
                )
              }
            />
          </Aviso>
        ) : (
          <>
            <Botao
              titulo="Salvar"
              expandido
              carregando={ocupado}
              desabilitado={!nomeValido || !valorValido}
              aoPressionar={salvar}
            />
            <Botao
              titulo="Cancelar"
              variante="texto"
              desabilitado={ocupado}
              aoPressionar={fecharFormulario}
            />
          </>
        )
      }
    >
      <Cartao>
        <MolduraCampo
          rotulo="Nome"
          autoFocus
          value={nome}
          onChangeText={definirNome}
          editable={!ocupado && !confirmando}
        />
        <CampoDinheiro
          rotulo="Valor"
          centavos={valorTotalCentavos}
          aoMudar={definirValor}
          editable={!ocupado && !confirmando}
          erro={valorValido ? undefined : 'O valor excede o limite permitido.'}
        />
      </Cartao>
      {erro && (
        <Aviso
          tom="perigo"
          titulo={erro}
          mensagem="Confira a conexão e tente de novo."
        />
      )}
      {conta && !confirmando && (
        <Botao
          variante="texto"
          titulo="Remover"
          desabilitado={ocupado}
          aoPressionar={() => {
            definirErro(undefined);
            definirConfirmando(true);
          }}
        />
      )}
    </Tela>
  );
}

export function FormularioContaFixa({
  userId,
  mesId,
  contaId,
}: Props & { contaId?: string }) {
  const [conta, definirConta] = useState<ContaFixa>();
  const [erroCarga, definirErroCarga] = useState(false);
  const [tentativa, definirTentativa] = useState(0);

  useEffect(() => {
    if (!contaId) return;

    let ativa = true;
    void buscarContaFixa(userId, mesId, contaId).then(
      (conta) => {
        if (ativa) definirConta(conta);
      },
      (erro) => {
        if (!ativa) return;
        console.error('Falha ao buscar Conta Fixa', erro);
        definirErroCarga(true);
      },
    );

    return () => {
      ativa = false;
    };
  }, [userId, mesId, contaId, tentativa]);

  if (contaId && !conta) {
    return (
      <Tela
        centralizada
        rodape={
          <Botao
            titulo="Cancelar"
            variante="texto"
            aoPressionar={fecharFormulario}
          />
        }
      >
        {erroCarga ? (
          <Estado
            tipo="erro"
            titulo="Não foi possível carregar"
            mensagem="Confira a conexão e tente de novo."
          >
            <Botao
              titulo="Tentar de novo"
              aoPressionar={() => {
                definirErroCarga(false);
                definirTentativa((atual) => atual + 1);
              }}
            />
          </Estado>
        ) : (
          <Estado tipo="carregando" titulo="Carregando…" />
        )}
      </Tela>
    );
  }

  return <CamposContaFixa userId={userId} mesId={mesId} conta={conta} />;
}
