import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Botao } from '@/components/Botao';
import { Texto } from '@/components/Texto';
import { ALVO_TOQUE, espaco, raio, useCores } from '@/components/tema';
import type { Pessoa } from '@/orcamento';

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
  const opcoes = [{ id: null, nome: 'Sem divisão' }, ...pessoas];

  return (
    <View style={estilos.campo}>
      <Texto variante="rotulo">Dividir com uma Pessoa</Texto>
      <Botao
        titulo={pessoa?.nome ?? 'Sem divisão'}
        variante="secundario"
        accessibilityLabel={`Dividir com uma Pessoa, ${pessoa?.nome ?? 'sem divisão'}`}
        accessibilityState={{
          expanded: aberto,
          disabled: desabilitado || !pessoas.length,
        }}
        desabilitado={desabilitado || !pessoas.length}
        aoPressionar={() => definirAberto(!aberto)}
      />
      {pessoas.length === 0 && (
        <Texto variante="legenda" tom="secundario">
          Cadastre uma Pessoa na aba Pessoas para dividir esta conta.
        </Texto>
      )}
      {aberto && (
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Pessoas"
          style={estilos.opcoes}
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
                  {
                    backgroundColor:
                      selecionada || pressed
                        ? cores.superficieAlternativa
                        : cores.superficie,
                  },
                ]}
              >
                <Texto variante={selecionada ? 'corpoForte' : 'corpo'}>
                  {selecionada ? `✓ ${nome}` : nome}
                </Texto>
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
  opcoes: { gap: espaco.xxs },
  opcao: {
    borderRadius: raio.campo,
    justifyContent: 'center',
    minHeight: ALVO_TOQUE,
    paddingHorizontal: espaco.sm,
  },
});
