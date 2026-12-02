import { StyleSheet, View } from 'react-native';

import { Texto } from './Texto';
import { categoriaDoNome, coresCategoria, ICONE_LISTA, raio } from './tema';

/** Inicial do nome num círculo colorido (cor estável por nome). Decorativo. */
export function Avatar({
  nome,
  tamanho = ICONE_LISTA,
}: {
  nome: string;
  tamanho?: number;
}) {
  const { cor, fundo } = coresCategoria[categoriaDoNome(nome)];
  return (
    <View
      accessible={false}
      style={[
        estilos.avatar,
        { width: tamanho, height: tamanho, backgroundColor: fundo },
      ]}
    >
      <Texto variante="corpoForte" style={{ color: cor }}>
        {nome.trim().charAt(0).toUpperCase()}
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  avatar: {
    borderRadius: raio.pilula,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
