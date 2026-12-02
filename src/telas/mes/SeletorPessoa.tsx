import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Icone, IconeCirculo } from '@/components/Icone';
import { Texto } from '@/components/Texto';
import { ALVO_TOQUE, espaco, raio, useCores } from '@/components/tema';
import type { Pessoa } from '@/orcamento';

const SEM_DIVISAO = 'Sem divisão';

function Marcador({ nome }: { nome: string | null }) {
  return nome ? (
    <Avatar nome={nome} tamanho={32} />
  ) : (
    <IconeCirculo
      nome="account-off-outline"
      categoria="primaria"
      tamanho={32}
    />
  );
}

/** Campo que abre a lista de Pessoas (com "Sem divisão") para a Conta Fixa. */
export function SeletorPessoa({
  pessoas,
  pessoaId,
  desabilitado,
  aoSelecionar,
}: {
  pessoas: readonly Pessoa[];
  pessoaId: string | null;
  desabilitado: boolean;
  aoSelecionar: (id: string | null) => void;
}) {
  const [aberto, definirAberto] = useState(false);
  const cores = useCores();
  const pessoa = pessoas.find(({ id }) => id === pessoaId);
  const opcoes = [{ id: null, nome: SEM_DIVISAO }, ...pessoas];
  const inativo = desabilitado || !pessoas.length;

  return (
    <View style={estilos.campo}>
      <Texto variante="rotulo" tom="secundario" accessible={false}>
        Dividir com uma Pessoa
      </Texto>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Dividir com uma Pessoa, ${pessoa?.nome ?? 'sem divisão'}`}
        accessibilityState={{ expanded: aberto, disabled: inativo }}
        disabled={inativo}
        onPress={() => definirAberto(!aberto)}
        style={({ pressed }) => [
          estilos.caixa,
          {
            backgroundColor: pressed ? cores.superficieElevada : cores.campo,
            borderColor: aberto ? cores.primaria : cores.bordaCampo,
            borderWidth: aberto ? 2 : 1,
          },
          inativo && estilos.inativo,
        ]}
      >
        <Marcador nome={pessoa?.nome ?? null} />
        <Texto variante="corpoForte" style={estilos.nome}>
          {pessoa?.nome ?? SEM_DIVISAO}
        </Texto>
        <Icone
          nome={aberto ? 'chevron-up' : 'chevron-down'}
          cor={cores.textoSecundario}
          tamanho={24}
        />
      </Pressable>
      {pessoas.length === 0 && (
        <Texto variante="legenda" tom="secundario">
          Cadastre uma Pessoa na aba Pessoas para dividir esta conta.
        </Texto>
      )}
      {aberto && (
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Pessoas"
          style={[
            estilos.opcoes,
            {
              backgroundColor: cores.superficieElevada,
              borderColor: cores.borda,
            },
          ]}
        >
          {opcoes.map(({ id, nome }) => {
            const selecionada = id === pessoaId;
            return (
              <Pressable
                key={id ?? 'sem-divisao'}
                accessibilityRole="radio"
                accessibilityLabel={nome}
                aria-checked={selecionada}
                accessibilityState={{
                  checked: selecionada,
                  disabled: desabilitado,
                }}
                disabled={desabilitado}
                onPress={() => {
                  aoSelecionar(id);
                  definirAberto(false);
                }}
                style={({ pressed }) => [
                  estilos.opcao,
                  pressed && { backgroundColor: cores.superficieAlternativa },
                ]}
              >
                <Marcador nome={id ? nome : null} />
                <Texto
                  variante={selecionada ? 'corpoForte' : 'corpo'}
                  style={estilos.nome}
                >
                  {nome}
                </Texto>
                {selecionada && <Icone nome="check" cor={cores.primaria} />}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { gap: espaco.xxs },
  caixa: {
    minHeight: ALVO_TOQUE + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    borderRadius: raio.campo,
    paddingHorizontal: espaco.sm,
  },
  inativo: { opacity: 0.5 },
  nome: { flex: 1, minWidth: 0 },
  opcoes: {
    borderRadius: raio.campo,
    borderWidth: 1,
    padding: espaco.xxs,
    marginTop: espaco.xxs,
  },
  opcao: {
    minHeight: ALVO_TOQUE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    paddingHorizontal: espaco.xs,
    borderRadius: raio.campo - 4,
  },
});
