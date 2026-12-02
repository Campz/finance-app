import { StyleSheet, View } from 'react-native';

import { raio, useCores } from './tema';

type Props = {
  /** Fração usada (0 a 1; acima de 1 enche a barra). */
  fracao: number;
  /** Cor do preenchimento; o padrão é a primária. */
  tom?: 'primaria' | 'atencao' | 'perigo';
};

/**
 * Barra de progresso decorativa: o número que ela representa sempre aparece
 * em texto ao lado, então ela fica fora do leitor de tela.
 */
export function BarraProgresso({ fracao, tom = 'primaria' }: Props) {
  const cores = useCores();
  const largura = `${Math.min(Math.max(fracao, 0), 1) * 100}%` as const;

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[estilos.trilho, { backgroundColor: cores.superficieAlternativa }]}
    >
      <View
        style={[
          estilos.preenchimento,
          { width: largura, backgroundColor: cores[tom] },
        ]}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  trilho: { height: 10, borderRadius: raio.pilula, overflow: 'hidden' },
  preenchimento: { height: '100%', borderRadius: raio.pilula },
});
