import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconeCirculo, type NomeIcone } from './Icone';
import { Texto } from './Texto';
import { elevacao, espaco, raio, useCores, type Categoria } from './tema';

type Props = PropsWithChildren<{
  titulo?: string;
  /** Ícone em círculo antes do título (cor da categoria). */
  icone?: { nome: NomeIcone; categoria: Categoria };
  /** Ação à direita do título (ex.: botão "Adicionar"). */
  acao?: ReactNode;
}>;

/** Superfície agrupadora: resumo, cada lista, formulários. */
export function Cartao({ titulo, icone, acao, children }: Props) {
  const cores = useCores();

  return (
    <View
      style={[
        estilos.cartao,
        elevacao.cartao,
        { backgroundColor: cores.superficie, borderColor: cores.borda },
      ]}
    >
      {(titulo || acao) && (
        <View style={estilos.cabecalho}>
          {icone && (
            <IconeCirculo
              nome={icone.nome}
              categoria={icone.categoria}
              tamanho={32}
            />
          )}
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

/** Divisória decorativa entre grupos de linhas dentro do Cartão. */
export function Divisoria() {
  const cores = useCores();
  return <View style={[estilos.divisoria, { backgroundColor: cores.borda }]} />;
}

const estilos = StyleSheet.create({
  cartao: {
    borderRadius: raio.cartao,
    borderWidth: 1,
    padding: espaco.md,
    gap: espaco.sm,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    marginBottom: espaco.xxs,
  },
  titulo: { flex: 1 },
  divisoria: { height: 1, marginVertical: espaco.xxs },
});
