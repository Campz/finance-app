import { usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { CampoDinheiro } from '@/components/CampoDinheiro';
import { Cartao } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { MolduraCampo } from '@/components/MolduraCampo';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { espaco } from '@/components/tema';
import {
  atualizarAssinatura,
  buscarAssinatura,
  criarAssinatura,
  removerAssinatura,
} from '@/dados/assinaturas';
import { formatarBRL } from '@/lib/dinheiro';
import { VALOR_MAXIMO_ASSINATURA_CENTAVOS, type Assinatura } from '@/orcamento';

type Props = {
  userId: string;
  mesId?: string;
  id?: string;
  aoFechar: () => void;
};

export function TelaAssinatura({ userId, mesId, id, aoFechar }: Props) {
  const [assinatura, definirAssinatura] = useState<Assinatura>();
  const [erro, definirErro] = useState(false);
  const [tentativa, definirTentativa] = useState(0);

  useEffect(() => {
    if (!id || !mesId) return;
    let ativa = true;
    void buscarAssinatura(userId, mesId, id).then(
      (item) => {
        if (ativa) definirAssinatura(item);
      },
      (falha) => {
        if (!ativa) return;
        console.error('Falha ao carregar a Assinatura', falha);
        definirErro(true);
      },
    );
    return () => {
      ativa = false;
    };
  }, [userId, mesId, id, tentativa]);

  if (mesId && (!id || assinatura)) {
    return <Formulario {...{ userId, mesId, assinatura, aoFechar }} />;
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
  assinatura,
  aoFechar,
}: {
  userId: string;
  mesId: string;
  assinatura?: Assinatura;
  aoFechar: () => void;
}) {
  const [nome, definirNome] = useState(assinatura?.nome ?? '');
  const [valorCentavos, definirValor] = useState(
    assinatura?.valorCentavos ?? 0,
  );
  const [confirmando, definirConfirmando] = useState(false);
  const [processando, definirProcessando] = useState(false);
  const [concluido, definirConcluido] = useState(false);
  const [erro, definirErro] = useState<string>();
  const valorInvalido = valorCentavos > VALOR_MAXIMO_ASSINATURA_CENTAVOS;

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
    const valores = { nome: nome.trim(), valorCentavos };
    return gravar(
      () =>
        assinatura
          ? atualizarAssinatura(userId, mesId, assinatura.id, valores)
          : criarAssinatura(userId, mesId, valores),
      'Não foi possível salvar',
    );
  }

  const rodape =
    confirmando && assinatura ? (
      <>
        <Texto variante="corpoForte">
          Remover {assinatura.nome} deste Mês?
        </Texto>
        <View style={estilos.acoes}>
          <Botao
            titulo="Cancelar"
            variante="secundario"
            desabilitado={processando}
            aoPressionar={() => {
              definirErro(undefined);
              definirConfirmando(false);
            }}
          />
          <Botao
            titulo="Remover"
            variante="perigo"
            carregando={processando}
            aoPressionar={() =>
              gravar(
                () => removerAssinatura(userId, mesId, assinatura.id),
                'Não foi possível remover',
              )
            }
          />
        </View>
      </>
    ) : (
      <>
        <Botao
          titulo="Salvar"
          expandido
          desabilitado={!nome.trim() || valorInvalido}
          carregando={processando}
          aoPressionar={salvar}
        />
        <View style={estilos.acoes}>
          <Botao
            titulo="Cancelar"
            variante="texto"
            desabilitado={processando}
            aoPressionar={aoFechar}
          />
        </View>
      </>
    );

  return (
    <Tela
      icone={{ nome: 'autorenew', categoria: 'assinatura' }}
      titulo={assinatura ? `Editar ${assinatura.nome}` : 'Nova Assinatura'}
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
          rotulo="Valor"
          centavos={valorCentavos}
          aoMudar={definirValor}
          editable={!processando && !confirmando}
          erro={
            valorInvalido
              ? `Informe um valor de até ${formatarBRL(VALOR_MAXIMO_ASSINATURA_CENTAVOS)}.`
              : undefined
          }
        />
      </Cartao>
      {assinatura && !confirmando && (
        <Botao
          variante="textoPerigo"
          icone="trash-can-outline"
          titulo="Remover"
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
  acoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: espaco.xs,
  },
});
