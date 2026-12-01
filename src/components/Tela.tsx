import type { PropsWithChildren, ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Texto } from './Texto';
import { espaco, LARGURA_MAXIMA, useCores } from './tema';

type Props = PropsWithChildren<{
  /** Título da tela, anunciado como cabeçalho. */
  titulo?: string;
  /** Linha pequena acima do título (ex.: "Mês Atual"). */
  sobretitulo?: string;
  /** Centraliza o conteúdo na vertical (login, estados vazios). */
  centralizada?: boolean;
  /** Ações fixas no rodapé, ao alcance do polegar (ex.: Salvar). */
  rodape?: ReactNode;
}>;

/** Moldura de toda tela: área segura, rolagem, largura máxima e rodapé fixo. */
export function Tela({
  titulo,
  sobretitulo,
  centralizada,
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
          contentContainerStyle={[
            estilos.conteudo,
            centralizada && estilos.centralizada,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={estilos.coluna}>
            {(titulo || sobretitulo) && (
              <View>
                {sobretitulo && (
                  <Texto variante="rotulo" tom="secundario">
                    {sobretitulo}
                  </Texto>
                )}
                {titulo && (
                  <Texto variante="titulo" accessibilityRole="header">
                    {titulo}
                  </Texto>
                )}
              </View>
            )}
            {children}
          </View>
        </ScrollView>
        {rodape && (
          <View
            style={[
              estilos.rodape,
              { backgroundColor: cores.fundo, borderTopColor: cores.borda },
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
  coluna: { width: '100%', maxWidth: LARGURA_MAXIMA, gap: espaco.md },
  rodape: {
    alignItems: 'center',
    paddingHorizontal: espaco.md,
    paddingVertical: espaco.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
