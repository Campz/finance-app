import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icone, type NomeIcone } from './Icone';
import { Texto } from './Texto';
import { espaco, raio, useCores, type Cores } from './tema';

export type TomAviso = 'perigo' | 'atencao' | 'destaque';

const paleta: Record<
  TomAviso,
  { fundo: keyof Cores; texto: keyof Cores; icone: NomeIcone }
> = {
  perigo: { fundo: 'perigoSuave', texto: 'perigo', icone: 'alert-circle' },
  atencao: { fundo: 'atencaoSuave', texto: 'atencao', icone: 'information' },
  destaque: {
    fundo: 'primariaSuave',
    texto: 'textoSobrePrimariaSuave',
    icone: 'hand-coin',
  },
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
  const { fundo, texto, icone } = paleta[tom];

  return (
    <View
      accessibilityRole={tom === 'destaque' ? 'summary' : 'alert'}
      accessibilityLiveRegion={tom === 'destaque' ? 'none' : 'polite'}
      style={[
        estilos.aviso,
        { backgroundColor: cores[fundo], borderColor: cores[texto] + '40' },
      ]}
    >
      <Icone nome={icone} cor={cores[texto]} tamanho={22} />
      <View style={estilos.conteudo}>
        <Texto variante="corpoForte" style={{ color: cores[texto] }}>
          {titulo}
        </Texto>
        {mensagem && <Texto variante="rotulo">{mensagem}</Texto>}
        {children && <View style={estilos.acoes}>{children}</View>}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espaco.sm,
    borderRadius: raio.bloco,
    borderWidth: 1,
    padding: espaco.md,
  },
  conteudo: { flex: 1, gap: espaco.xxs },
  acoes: { marginTop: espaco.xs, gap: espaco.xs },
});
