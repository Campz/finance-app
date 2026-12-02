import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Texto } from './Texto';
import { ALVO_TOQUE, espaco, raio, tipografia, useCores } from './tema';

export type PropsMolduraCampo = Omit<TextInputProps, 'style'> & {
  rotulo: string;
  prefixo?: string;
  sufixo?: string;
  /** Texto de apoio sob o campo (ex.: "Padrão: 5%"). */
  ajuda?: string;
  /** Mensagem de erro; substitui a ajuda e pinta a borda. */
  erro?: string;
};

/** Rótulo + caixa com prefixo/sufixo + ajuda/erro. Base dos campos. */
export function MolduraCampo({
  rotulo,
  prefixo,
  sufixo,
  ajuda,
  erro,
  onFocus,
  onBlur,
  ...props
}: PropsMolduraCampo) {
  const cores = useCores();
  const [focado, definirFocado] = useState(false);
  const corBorda = erro
    ? cores.perigo
    : focado
      ? cores.primaria
      : cores.bordaCampo;

  return (
    <View style={estilos.campo}>
      <Texto variante="rotulo" tom="secundario" accessible={false}>
        {rotulo}
      </Texto>
      <View
        style={[
          estilos.caixa,
          {
            borderColor: corBorda,
            borderWidth: focado || erro ? 2 : 1,
            backgroundColor: cores.campo,
          },
        ]}
      >
        {prefixo && (
          <Texto variante="campo" tom="secundario" accessible={false}>
            {prefixo}
          </Texto>
        )}
        <TextInput
          accessibilityLabel={rotulo}
          accessibilityHint={erro ?? ajuda}
          placeholderTextColor={cores.textoSecundario}
          selectionColor={cores.primaria}
          maxFontSizeMultiplier={1.6}
          {...props}
          onFocus={(e) => {
            definirFocado(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            definirFocado(false);
            onBlur?.(e);
          }}
          style={[estilos.entrada, tipografia.campo, { color: cores.texto }]}
        />
        {sufixo && (
          <Texto variante="campo" tom="secundario" accessible={false}>
            {sufixo}
          </Texto>
        )}
      </View>
      {(erro || ajuda) && (
        <Texto
          variante="legenda"
          tom={erro ? 'perigo' : 'secundario'}
          accessibilityLiveRegion={erro ? 'polite' : 'none'}
        >
          {erro ?? ajuda}
        </Texto>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { gap: espaco.xxs },
  caixa: {
    minHeight: ALVO_TOQUE + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.xs,
    borderRadius: raio.campo,
    paddingHorizontal: espaco.sm,
  },
  entrada: {
    flex: 1,
    minWidth: 0,
    paddingVertical: espaco.sm,
    // Sem contorno do navegador: a borda de 2px da caixa já indica o foco.
    outlineWidth: 0,
  },
});
