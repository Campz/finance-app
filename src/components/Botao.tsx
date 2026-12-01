import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
} from 'react-native';

import { Texto } from './Texto';
import { ALVO_TOQUE, espaco, raio, useCores, type Cores } from './tema';

export type VarianteBotao = 'primario' | 'secundario' | 'texto' | 'perigo';

type Props = Omit<PressableProps, 'children' | 'style' | 'onPress'> & {
  titulo: string;
  aoPressionar: () => void;
  variante?: VarianteBotao;
  /** Mostra indicador e bloqueia toques enquanto a ação roda. */
  carregando?: boolean;
  desabilitado?: boolean;
  /** Ocupa toda a largura disponível (ações principais no rodapé). */
  expandido?: boolean;
};

const aparencia: Record<
  VarianteBotao,
  { fundo: keyof Cores | null; texto: keyof Cores; borda: keyof Cores | null }
> = {
  primario: { fundo: 'primaria', texto: 'textoSobrePrimaria', borda: null },
  secundario: { fundo: null, texto: 'primaria', borda: 'primaria' },
  texto: { fundo: null, texto: 'primaria', borda: null },
  perigo: { fundo: 'perigo', texto: 'textoSobrePerigo', borda: null },
};

export function Botao({
  titulo,
  aoPressionar,
  variante = 'primario',
  carregando = false,
  desabilitado = false,
  expandido = false,
  ...props
}: Props) {
  const cores = useCores();
  const { fundo, texto, borda } = aparencia[variante];
  const inativo = desabilitado || carregando;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: inativo, busy: carregando }}
      disabled={inativo}
      onPress={aoPressionar}
      {...props}
      style={({ pressed }) => [
        estilos.botao,
        expandido && estilos.expandido,
        fundo && { backgroundColor: cores[fundo] },
        borda && { borderColor: cores[borda], borderWidth: 1.5 },
        variante === 'texto' && estilos.botaoTexto,
        pressed && estilos.pressionado,
        desabilitado && estilos.desabilitado,
      ]}
    >
      {carregando && <ActivityIndicator size="small" color={cores[texto]} />}
      <Texto variante="corpoForte" style={{ color: cores[texto] }}>
        {titulo}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    minHeight: ALVO_TOQUE,
    minWidth: ALVO_TOQUE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.xs,
    paddingHorizontal: espaco.lg,
    borderRadius: raio.pilula,
    alignSelf: 'flex-start',
  },
  expandido: { alignSelf: 'stretch' },
  botaoTexto: { paddingHorizontal: espaco.sm },
  pressionado: { opacity: 0.8 },
  desabilitado: { opacity: 0.45 },
});
