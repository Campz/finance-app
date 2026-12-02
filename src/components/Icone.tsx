import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  coresCategoria,
  ICONE_LISTA,
  raio,
  useCores,
  type Categoria,
} from './tema';

export type NomeIcone = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Ícone decorativo (MaterialCommunityIcons); escondido do leitor de tela. */
export function Icone({
  nome,
  cor,
  tamanho = 20,
}: {
  nome: NomeIcone;
  cor?: string;
  tamanho?: number;
}) {
  const cores = useCores();
  return (
    <MaterialCommunityIcons
      name={nome}
      size={tamanho}
      color={cor ?? cores.texto}
      accessible={false}
      importantForAccessibility="no"
      aria-hidden
    />
  );
}

/** Ícone colorido em círculo, à esquerda das linhas de lista. */
export function IconeCirculo({
  nome,
  categoria,
  tamanho = ICONE_LISTA,
}: {
  nome: NomeIcone;
  categoria: Categoria;
  tamanho?: number;
}) {
  const { cor, fundo } = coresCategoria[categoria];
  return (
    <View
      style={[
        estilos.circulo,
        { width: tamanho, height: tamanho, backgroundColor: fundo },
      ]}
    >
      <Icone nome={nome} cor={cor} tamanho={Math.round(tamanho * 0.5)} />
    </View>
  );
}

const estilos = StyleSheet.create({
  circulo: {
    borderRadius: raio.pilula,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
