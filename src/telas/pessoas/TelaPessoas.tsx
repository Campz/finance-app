import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { sair } from '@/auth/sessao';
import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { ALVO_TOQUE, useCores } from '@/components/tema';
import { listarPessoas } from '@/dados/pessoas';
import type { Pessoa } from '@/orcamento';

export function TelaPessoas({
  userId,
  email,
}: {
  userId: string;
  email?: string;
}) {
  const cores = useCores();
  const [pessoas, definirPessoas] = useState<Pessoa[]>();
  const [erroCarga, definirErroCarga] = useState(false);
  const [tentativa, definirTentativa] = useState(0);
  const [saindo, definirSaindo] = useState(false);
  const [erroAoSair, definirErroAoSair] = useState(false);
  const focado = useIsFocused();

  useEffect(() => {
    if (!focado) return;
    let ativa = true;
    void listarPessoas(userId).then(
      (lista) => {
        if (!ativa) return;
        definirPessoas(lista);
        definirErroCarga(false);
      },
      (erro) => {
        if (!ativa) return;
        console.error('Falha ao carregar Pessoas', erro);
        definirErroCarga(true);
      },
    );
    return () => {
      ativa = false;
    };
  }, [focado, userId, tentativa]);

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

  return (
    <Tela titulo="Pessoas">
      <Cartao
        acao={
          <Botao
            titulo="Adicionar"
            variante="texto"
            aoPressionar={() => router.push('/pessoa')}
          />
        }
      >
        {erroCarga && (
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
        )}
        {!pessoas && !erroCarga && (
          <Estado tipo="carregando" titulo="Carregando…" />
        )}
        {pessoas?.length === 0 && (
          <Texto variante="legenda" tom="secundario">
            Nenhuma Pessoa cadastrada.
          </Texto>
        )}
        {pessoas?.map(({ id, nome }) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={nome}
            accessibilityHint={`Editar ${nome}`}
            onPress={() =>
              router.push({ pathname: '/pessoa', params: { pessoaId: id } })
            }
            style={({ pressed }) => [
              estilos.linha,
              pressed && { backgroundColor: cores.superficieAlternativa },
            ]}
          >
            <Texto>{nome}</Texto>
          </Pressable>
        ))}
      </Cartao>
      <Cartao titulo="Conta">
        {email && <Texto>{email}</Texto>}
        {erroAoSair && (
          <Aviso
            tom="perigo"
            titulo="Não foi possível sair"
            mensagem="Tente novamente."
          />
        )}
        <Botao
          titulo="Sair"
          variante="texto"
          carregando={saindo}
          aoPressionar={encerrarSessao}
        />
      </Cartao>
    </Tela>
  );
}

const estilos = StyleSheet.create({
  linha: { minHeight: ALVO_TOQUE, justifyContent: 'center' },
});
