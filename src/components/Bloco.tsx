import { StyleSheet, View } from 'react-native';

import { formatarBRL } from '@/lib/dinheiro';

import { IconeCirculo, type NomeIcone } from './Icone';
import { Texto } from './Texto';
import { ValorBRL } from './ValorBRL';
import { espaco, raio, useCores, type Categoria } from './tema';

type Props = {
  rotulo: string;
  centavos: number;
  detalhe?: string;
  icone: NomeIcone;
  categoria: Categoria;
};

/**
 * Bloco de um número do resumo (Salário, Contas Fixas…), em grade de duas
 * colunas. Lido como um único elemento: "Dízimo, 5% do Salário, R$ 174,60".
 */
export function Bloco({ rotulo, centavos, detalhe, icone, categoria }: Props) {
  const cores = useCores();
  const valorFalado =
    centavos < 0 ? `menos ${formatarBRL(-centavos)}` : formatarBRL(centavos);

  return (
    <View
      accessible
      accessibilityLabel={[rotulo, detalhe, valorFalado]
        .filter(Boolean)
        .join(', ')}
      style={[estilos.bloco, { backgroundColor: cores.superficieElevada }]}
    >
      <View style={estilos.topo}>
        <IconeCirculo nome={icone} categoria={categoria} tamanho={28} />
        <Texto variante="rotulo" tom="secundario" style={estilos.rotulo}>
          {rotulo}
        </Texto>
      </View>
      <ValorBRL centavos={centavos} variante="valorGrande" />
      {detalhe && (
        <Texto variante="legenda" tom="secundario">
          {detalhe}
        </Texto>
      )}
    </View>
  );
}

/** Grade de Blocos: duas colunas, uma quando a fonte está muito grande. */
export function GradeBlocos({ children }: { children: React.ReactNode }) {
  return <View style={estilos.grade}>{children}</View>;
}

const estilos = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.xs },
  bloco: {
    flexGrow: 1,
    flexBasis: 140,
    borderRadius: raio.bloco,
    padding: espaco.sm,
    gap: espaco.xxs,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.xs,
    marginBottom: espaco.xxs,
  },
  rotulo: { flex: 1 },
});
