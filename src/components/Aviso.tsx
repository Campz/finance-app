import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { Texto } from './Texto';
import { espaco, raio, useCores, type Cores } from './tema';

export type TomAviso = 'perigo' | 'atencao' | 'destaque';

const paleta: Record<TomAviso, { fundo: keyof Cores; texto: keyof Cores }> = {
  perigo: { fundo: 'perigoSuave', texto: 'perigo' },
  atencao: { fundo: 'atencaoSuave', texto: 'atencao' },
  destaque: { fundo: 'primariaSuave', texto: 'textoSobrePrimariaSuave' },
};

type Props = PropsWithChildren<{
  tom: TomAviso;
  titulo: string;
  mensagem?: string;
}>;

/**
 * Faixa de aviso: erro ou teto estourado ("perigo"), algo a conferir
 * ("atencao") ou informação positiva como "A receber de Gabriel" ("destaque").
 * `children` recebe ações (ex.: botão "Marcar como recebido").
 */
export function Aviso({ tom, titulo, mensagem, children }: Props) {
  const cores = useCores();
  const { fundo, texto } = paleta[tom];

  return (
    <View
      accessibilityRole={tom === 'destaque' ? 'summary' : 'alert'}
      accessibilityLiveRegion={tom === 'destaque' ? 'none' : 'polite'}
      style={[
        estilos.aviso,
        { backgroundColor: cores[fundo], borderLeftColor: cores[texto] },
      ]}
    >
      <Texto variante="corpoForte" style={{ color: cores[texto] }}>
        {titulo}
      </Texto>
      {mensagem && <Texto variante="rotulo">{mensagem}</Texto>}
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: {
    borderRadius: raio.campo,
    borderLeftWidth: 4,
    paddingVertical: espaco.sm,
    paddingHorizontal: espaco.md,
    gap: espaco.xxs,
  },
});
