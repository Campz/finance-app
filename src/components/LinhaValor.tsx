import { Pressable, StyleSheet, View } from 'react-native';

import { formatarBRL } from '@/lib/dinheiro';

import { Texto, type TomTexto } from './Texto';
import { ValorBRL } from './ValorBRL';
import { ALVO_TOQUE, espaco, useCores } from './tema';

type Props = {
  rotulo: string;
  centavos: number;
  /** Rótulo do total à direita quando o rótulo da linha nomeia um item. */
  rotuloValor?: string;
  /** Texto menor sob o rótulo (ex.: "5% do Salário", "Parcela 2/6"). */
  detalhe?: string;
  /** Destaca a linha (ex.: Disponível): valor maior e em negrito. */
  enfase?: boolean;
  /** Coloca o valor sob o rótulo, alinhado à direita. */
  empilhada?: boolean;
  /** Cor do valor quando não negativo. */
  tom?: TomTexto;
  /** Torna a linha tocável (abrir edição do item). */
  aoPressionar?: () => void;
  /** Descrição da ação para o leitor de tela (ex.: "Editar Netflix"). */
  dicaAcessibilidade?: string;
};

/** Rótulo à esquerda, valor em reais alinhado à direita. */
export function LinhaValor({
  rotulo,
  centavos,
  rotuloValor,
  detalhe,
  enfase,
  empilhada,
  tom,
  aoPressionar,
  dicaAcessibilidade,
}: Props) {
  const cores = useCores();
  const valorFalado =
    centavos < 0 ? `menos ${formatarBRL(-centavos)}` : formatarBRL(centavos);
  const rotuloAcessivel = [rotulo, detalhe, rotuloValor, valorFalado]
    .filter(Boolean)
    .join(', ');

  const conteudo = (
    <>
      <View style={!empilhada && estilos.textos}>
        <Texto variante={enfase ? 'corpoForte' : 'corpo'}>{rotulo}</Texto>
        {detalhe && (
          <Texto variante="legenda" tom="secundario">
            {detalhe}
          </Texto>
        )}
      </View>
      <View>
        {rotuloValor && (
          <Texto variante="legenda" tom="secundario" style={estilos.valor}>
            {rotuloValor}
          </Texto>
        )}
        <ValorBRL
          centavos={centavos}
          tom={tom}
          variante={enfase ? 'destaque' : 'valor'}
          style={estilos.valor}
        />
      </View>
    </>
  );

  if (!aoPressionar) {
    return (
      <View
        style={[estilos.linha, empilhada && estilos.empilhada]}
        accessible
        accessibilityLabel={rotuloAcessivel}
      >
        {conteudo}
      </View>
    );
  }

  return (
    <Pressable
      onPress={aoPressionar}
      accessibilityRole="button"
      accessibilityLabel={rotuloAcessivel}
      accessibilityHint={dicaAcessibilidade}
      android_ripple={{ color: cores.superficieAlternativa }}
      style={({ pressed }) => [
        estilos.linha,
        empilhada && estilos.empilhada,
        pressed && { backgroundColor: cores.superficieAlternativa },
      ]}
    >
      {conteudo}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  linha: {
    minHeight: ALVO_TOQUE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
  },
  textos: { flex: 1 },
  empilhada: { flexDirection: 'column', alignItems: 'stretch', gap: 0 },
  valor: { textAlign: 'right' },
});
