import { router, usePreventRemove } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { MolduraCampo } from '@/components/MolduraCampo';
import { Tela } from '@/components/Tela';
import {
  buscarPessoa,
  criarPessoa,
  PessoaVinculada,
  removerPessoa,
  renomearPessoa,
} from '@/dados/pessoas';
import type { Pessoa } from '@/orcamento';

function fecharFormulario() {
  if (router.canGoBack()) router.back();
  else router.replace('/pessoas');
}

export function TelaPessoa({
  userId,
  pessoaId,
}: {
  userId: string;
  pessoaId?: string;
}) {
  const [pessoa, definirPessoa] = useState<Pessoa>();
  const [erroCarga, definirErroCarga] = useState(false);
  const [tentativa, definirTentativa] = useState(0);

  useEffect(() => {
    if (!pessoaId) return;
    let ativa = true;
    void buscarPessoa(userId, pessoaId).then(
      (item) => {
        if (ativa) definirPessoa(item);
      },
      (erro) => {
        if (!ativa) return;
        console.error('Falha ao carregar Pessoa', erro);
        definirErroCarga(true);
      },
    );
    return () => {
      ativa = false;
    };
  }, [userId, pessoaId, tentativa]);

  if (!pessoaId || pessoa)
    return <Formulario userId={userId} pessoa={pessoa} />;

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

function Formulario({ userId, pessoa }: { userId: string; pessoa?: Pessoa }) {
  const [nome, definirNome] = useState(pessoa?.nome ?? '');
  const [confirmando, definirConfirmando] = useState(false);
  const [ocupado, definirOcupado] = useState(false);
  const [concluido, definirConcluido] = useState(false);
  const [erro, definirErro] = useState<{ titulo: string; mensagem: string }>();
  const emCurso = useRef(false);
  const nomeLimpo = nome.trim();

  usePreventRemove(ocupado, () => {});
  useEffect(() => {
    if (concluido && !ocupado) fecharFormulario();
  }, [concluido, ocupado]);

  async function executar(acao: () => Promise<void>, titulo: string) {
    if (emCurso.current) return;
    emCurso.current = true;
    definirOcupado(true);
    definirErro(undefined);
    try {
      await acao();
      definirConcluido(true);
    } catch (erro) {
      console.error(titulo, erro);
      definirErro({
        titulo,
        mensagem:
          erro instanceof PessoaVinculada
            ? 'Esta Pessoa está vinculada a Contas Divididas. Desvincule essas contas para removê-la.'
            : 'Confira a conexão e tente de novo.',
      });
    } finally {
      emCurso.current = false;
      definirOcupado(false);
    }
  }

  function salvar() {
    if (!nomeLimpo) return;
    void executar(
      () =>
        pessoa
          ? renomearPessoa(userId, pessoa.id, nomeLimpo)
          : criarPessoa(userId, nomeLimpo),
      'Não foi possível salvar',
    );
  }

  return (
    <Tela
      icone={{ nome: 'account-outline', categoria: 'cartao' }}
      titulo={pessoa ? `Editar ${pessoa.nome}` : 'Nova Pessoa'}
      rodape={
        confirmando && pessoa ? (
          <Aviso tom="perigo" titulo={`Remover ${pessoa.nome}?`}>
            <Botao
              titulo="Cancelar"
              variante="secundario"
              desabilitado={ocupado}
              aoPressionar={() => {
                definirConfirmando(false);
                definirErro(undefined);
              }}
            />
            <Botao
              titulo="Remover"
              variante="perigo"
              carregando={ocupado}
              aoPressionar={() => {
                void executar(
                  () => removerPessoa(userId, pessoa.id),
                  'Não foi possível remover',
                );
              }}
            />
          </Aviso>
        ) : (
          <>
            <Botao
              titulo="Salvar"
              expandido
              carregando={ocupado}
              desabilitado={!nomeLimpo}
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
      </Cartao>
      {erro && <Aviso tom="perigo" {...erro} />}
      {pessoa && !confirmando && (
        <Botao
          titulo="Remover"
          variante="texto"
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
