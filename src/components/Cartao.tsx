import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Texto } from './Texto';
import { espaco, raio, useCores } from './tema';

type Props = PropsWithChildren<{
  titulo?: string;
  /** Ação à direita do título (ex.: botão "Adicionar"). */
  acao?: ReactNode;
}>;

/** Superfície agrupadora: resumo, cada lista, formulários. */
export function Cartao({ titulo, acao, children }: Props) {
  const cores = useCores();

  return (
    <View
      style={[
        estilos.cartao,
        { backgroundColor: cores.superficie, borderColor: cores.borda },
      ]}
    >
      {(titulo || acao) && (
        <View style={estilos.cabecalho}>
          {titulo && (
            <Texto
              variante="secao"
              accessibilityRole="header"
              style={estilos.titulo}
            >
              {titulo}
            </Texto>
          )}
          {acao}
        </View>
      )}
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    borderRadius: raio.cartao,
    borderWidth: StyleSheet.hairlineWidth,
    padding: espaco.md,
    gap: espaco.sm,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaco.xs,
  },
  titulo: { flexShrink: 1 },
});
