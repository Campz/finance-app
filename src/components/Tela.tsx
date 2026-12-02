import type { PropsWithChildren, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from './Botao';
import { IconeCirculo, type NomeIcone } from './Icone';
import { Texto } from './Texto';
import {
  elevacao,
  espaco,
  LARGURA_MAXIMA,
  useCores,
  type Categoria,
} from './tema';

type Props = PropsWithChildren<{
  /** Título da tela, anunciado como cabeçalho. */
  titulo?: string;
  /** Linha pequena acima do título (ex.: "Mês Atual"). */
  sobretitulo?: string;
  /** Botão de voltar acima do título (Mês aberto pelo Histórico). */
  voltar?: { titulo: string; aoPressionar: () => void };
  /** Ícone em círculo ao lado do título (formulários de item). */
  icone?: { nome: NomeIcone; categoria: Categoria };
  /** Centraliza o conteúdo na vertical (login, estados vazios). */
  centralizada?: boolean;
  rolagemBloqueada?: boolean;
  /** Ações fixas no rodapé, ao alcance do polegar (ex.: Salvar). */
  rodape?: ReactNode;
}>;

/** Moldura de toda tela: área segura, rolagem, largura máxima e rodapé fixo. */
export function Tela({
  titulo,
  sobretitulo,
  icone,
  voltar,
  centralizada,
  rolagemBloqueada,
  rodape,
  children,
}: Props) {
  const cores = useCores();

  return (
    <SafeAreaView
      style={[estilos.raiz, { backgroundColor: cores.fundo }]}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <KeyboardAvoidingView
        style={estilos.raiz}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          scrollEnabled={!rolagemBloqueada}
          contentContainerStyle={[
            estilos.conteudo,
            centralizada && estilos.centralizada,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={estilos.coluna}>
            {voltar && (
              <View style={estilos.voltar}>
                <Botao
                  variante="texto"
                  icone="chevron-left"
                  titulo={voltar.titulo}
                  accessibilityLabel={`Voltar para ${voltar.titulo}`}
                  aoPressionar={voltar.aoPressionar}
                />
              </View>
            )}
            {(titulo || sobretitulo) && (
              <View style={estilos.cabecalho}>
                {icone && (
                  <IconeCirculo
                    nome={icone.nome}
                    categoria={icone.categoria}
                    tamanho={48}
                  />
                )}
                <View style={estilos.titulos}>
                  {sobretitulo && (
                    <Texto variante="sobretitulo" tom="primaria">
                      {sobretitulo}
                    </Texto>
                  )}
                  {titulo && (
                    <Texto variante="titulo" accessibilityRole="header">
                      {titulo}
                    </Texto>
                  )}
                </View>
              </View>
            )}
            {children}
          </View>
        </ScrollView>
        {rodape && (
          <View
            style={[
              estilos.rodape,
              elevacao.flutuante,
              {
                backgroundColor: cores.superficie,
                borderTopColor: cores.borda,
              },
            ]}
          >
            <View style={estilos.coluna}>{rodape}</View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  conteudo: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: espaco.md,
    paddingTop: espaco.lg,
    paddingBottom: espaco.xl,
  },
  centralizada: { justifyContent: 'center' },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    paddingTop: espaco.xs,
  },
  titulos: { flex: 1, gap: espaco.xxs },
  voltar: { marginLeft: -espaco.sm, marginBottom: -espaco.sm },
  coluna: { width: '100%', maxWidth: LARGURA_MAXIMA, gap: espaco.md },
  rodape: {
    alignItems: 'center',
    paddingHorizontal: espaco.md,
    paddingVertical: espaco.sm,
    borderTopWidth: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
});
