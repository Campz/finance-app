import { router, useIsFocused } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { sair } from '@/auth/sessao';
import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Estado } from '@/components/Estado';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';
import { Icone, IconeCirculo } from '@/components/Icone';
import {
  ALVO_TOQUE,
  categoriaDoNome,
  coresCategoria,
  espaco,
  ICONE_LISTA,
  raio,
  useCores,
} from '@/components/tema';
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
      <Cartao>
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
            <Avatar nome={nome} />
            <Texto variante="corpoForte" style={estilos.nome}>
              {nome}
            </Texto>
            <Icone nome="chevron-right" cor={cores.textoSecundario} />
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Adicionar Pessoa"
          onPress={() => router.push('/pessoa')}
          style={({ pressed }) => [
            estilos.linha,
            pressed && { backgroundColor: cores.superficieAlternativa },
          ]}
        >
          <IconeCirculo nome="plus" categoria="primaria" />
          <Texto variante="corpoForte" tom="primaria" style={estilos.nome}>
            Adicionar Pessoa
          </Texto>
        </Pressable>
      </Cartao>
      <Cartao titulo="Conta">
        {email && (
          <View style={estilos.conta}>
            <Avatar nome={email} />
            <Texto style={estilos.nome}>{email}</Texto>
          </View>
        )}
        {erroAoSair && (
          <Aviso
            tom="perigo"
            titulo="Não foi possível sair"
            mensagem="Tente novamente."
          />
        )}
        <Botao
          titulo="Sair"
          icone="logout"
          variante="texto"
          carregando={saindo}
          aoPressionar={encerrarSessao}
        />
      </Cartao>
    </Tela>
  );
}

function Avatar({ nome }: { nome: string }) {
  const { cor, fundo } = coresCategoria[categoriaDoNome(nome)];
  return (
    <View
      style={[estilos.avatar, { backgroundColor: fundo }]}
      accessible={false}
    >
      <Texto variante="corpoForte" style={{ color: cor }}>
        {nome.trim().charAt(0).toUpperCase()}
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: {
    minHeight: ALVO_TOQUE + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    marginHorizontal: -espaco.xs,
    paddingHorizontal: espaco.xs,
    borderRadius: raio.bloco,
  },
  conta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    minHeight: ALVO_TOQUE,
  },
  nome: { flex: 1, minWidth: 0 },
  avatar: {
    width: ICONE_LISTA,
    height: ICONE_LISTA,
    borderRadius: raio.pilula,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
