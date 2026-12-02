import { router, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { CampoDinheiro } from '@/components/CampoDinheiro';
import { CampoPercentual } from '@/components/CampoPercentual';
import { Cartao } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { MolduraCampo } from '@/components/MolduraCampo';
import {
  BotaoRemover,
  ConfirmacaoRemocao,
  RodapeSalvar,
} from '@/components/RodapeFormulario';
import { Texto } from '@/components/Texto';
import { ValorBRL } from '@/components/ValorBRL';
import { espaco, raio, useCores } from '@/components/tema';
import { Tela } from '@/components/Tela';
import {
  atualizarContaFixa,
  buscarContaFixa,
  criarContaFixa,
  removerContaFixa,
} from '@/dados/contaFixa';
import { listarPessoas } from '@/dados/pessoas';
import {
  calcularPartesContaFixa,
  CONTA_FIXA_MAXIMA_CENTAVOS,
  PERCENTUAL_CONTA_DIVIDIDA_PADRAO,
  type ContaFixa,
  type Pessoa,
} from '@/orcamento';

import { SeletorPessoa } from './SeletorPessoa';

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
  pessoas,
}: Props & { conta?: ContaFixa; pessoas: Pessoa[] }) {
  const [nome, definirNome] = useState(conta?.nome ?? '');
  const [valorTotalCentavos, definirValor] = useState(
    conta?.valorTotalCentavos ?? 0,
  );
  const [pessoaId, definirPessoaId] = useState(conta?.pessoaId ?? null);
  const [percentualUsuario, definirPercentual] = useState(
    conta?.pessoaId
      ? conta.percentualUsuario
      : PERCENTUAL_CONTA_DIVIDIDA_PADRAO,
  );
  const [percentualValido, definirPercentualValido] = useState(true);
  const [confirmando, definirConfirmando] = useState(false);
  const [ocupado, definirOcupado] = useState(false);
  const [concluido, definirConcluido] = useState(false);
  const [erro, definirErro] = useState<string>();
  const emCurso = useRef(false);
  const nomeValido = nome.trim().length > 0;
  const valorValido = valorTotalCentavos <= CONTA_FIXA_MAXIMA_CENTAVOS;
  const podeSalvar =
    nomeValido && valorValido && (!pessoaId || percentualValido);

  const cores = useCores();
  const pessoa = pessoas.find(({ id }) => id === pessoaId);
  const partes = calcularPartesContaFixa({
    valorTotalCentavos,
    percentualUsuario,
  });

  function selecionarPessoa(id: string | null) {
    definirPessoaId(id);
    if (!id) {
      definirPercentual(PERCENTUAL_CONTA_DIVIDIDA_PADRAO);
      definirPercentualValido(true);
    }
  }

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
    if (!podeSalvar) return;
    const valores = {
      nome: nome.trim(),
      valorTotalCentavos,
      pessoaId,
      percentualUsuario: pessoaId ? percentualUsuario : 100,
    };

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
      icone={{ nome: 'receipt-text-outline', categoria: 'contaFixa' }}
      titulo={conta ? `Editar ${conta.nome}` : 'Nova Conta Fixa'}
      rodape={
        confirmando && conta ? (
          <ConfirmacaoRemocao
            pergunta={`Remover ${conta.nome} deste Mês?`}
            ocupado={ocupado}
            aoCancelar={cancelarConfirmacao}
            aoRemover={() =>
              void executar(
                () => removerContaFixa(userId, mesId, conta.id),
                'Não foi possível remover',
              )
            }
          />
        ) : (
          <RodapeSalvar
            aoSalvar={salvar}
            aoCancelar={fecharFormulario}
            carregando={ocupado}
            desabilitado={!podeSalvar}
          />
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
          rotulo={pessoaId ? 'Valor total' : 'Valor'}
          centavos={valorTotalCentavos}
          aoMudar={definirValor}
          editable={!ocupado && !confirmando}
          erro={valorValido ? undefined : 'O valor excede o limite permitido.'}
        />
        <SeletorPessoa
          pessoas={pessoas}
          pessoaId={pessoaId}
          desabilitado={ocupado || confirmando}
          aoSelecionar={selecionarPessoa}
        />
        {pessoaId && (
          <CampoPercentual
            rotulo="Seu percentual"
            valor={percentualUsuario}
            aoMudar={definirPercentual}
            aoValidar={definirPercentualValido}
            editable={!ocupado && !confirmando}
          />
        )}
        {pessoa && percentualValido && (
          <View
            style={[
              estilos.partes,
              { backgroundColor: cores.superficieElevada },
            ]}
          >
            <Parte rotulo="Sua parte" centavos={partes.parteUsuarioCentavos} />
            <Parte
              rotulo={`Parte de ${pessoa.nome}`}
              centavos={partes.partePessoaCentavos}
            />
          </View>
        )}
      </Cartao>
      {erro && (
        <Aviso
          tom="perigo"
          titulo={erro}
          mensagem="Confira a conexão e tente de novo."
        />
      )}
      {conta && !confirmando && (
        <BotaoRemover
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
  const [dados, definirDados] = useState<{
    conta?: ContaFixa;
    pessoas: Pessoa[];
  }>();
  const [erroCarga, definirErroCarga] = useState(false);
  const [tentativa, definirTentativa] = useState(0);

  useEffect(() => {
    let ativa = true;
    void Promise.all([
      contaId ? buscarContaFixa(userId, mesId, contaId) : undefined,
      listarPessoas(userId),
    ]).then(
      ([conta, pessoas]) => {
        if (ativa) definirDados({ conta, pessoas });
      },
      (erro) => {
        if (!ativa) return;
        console.error('Falha ao carregar formulário de Conta Fixa', erro);
        definirErroCarga(true);
      },
    );

    return () => {
      ativa = false;
    };
  }, [userId, mesId, contaId, tentativa]);

  if (!dados) {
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

  return <CamposContaFixa userId={userId} mesId={mesId} {...dados} />;
}

function Parte({ rotulo, centavos }: { rotulo: string; centavos: number }) {
  return (
    <View style={estilos.parte}>
      <Texto variante="legenda" tom="secundario">
        {rotulo}
      </Texto>
      <ValorBRL centavos={centavos} />
    </View>
  );
}

const estilos = StyleSheet.create({
  partes: {
    flexDirection: 'row',
    gap: espaco.sm,
    padding: espaco.sm,
    borderRadius: raio.bloco,
  },
  parte: { flex: 1, minWidth: 0 },
});
