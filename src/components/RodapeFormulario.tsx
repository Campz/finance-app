import { StyleSheet, View } from 'react-native';

import { Botao } from './Botao';
import { Texto } from './Texto';
import { espaco } from './tema';

/** Rodapé fixo de formulário: Salvar (largo) e Cancelar abaixo. */
export function RodapeSalvar({
  aoSalvar,
  aoCancelar,
  carregando,
  desabilitado,
  titulo = 'Salvar',
}: {
  aoSalvar: () => void;
  aoCancelar: () => void;
  carregando: boolean;
  desabilitado: boolean;
  titulo?: string;
}) {
  return (
    <>
      <Botao
        titulo={titulo}
        expandido
        carregando={carregando}
        desabilitado={desabilitado}
        aoPressionar={aoSalvar}
      />
      <View style={estilos.centro}>
        <Botao
          titulo="Cancelar"
          variante="texto"
          desabilitado={carregando}
          aoPressionar={aoCancelar}
        />
      </View>
    </>
  );
}

/**
 * Confirmação de remoção em linha, no lugar do rodapé (sem `Alert.alert`,
 * que não funciona na web). Remover fica longe do Salvar.
 */
export function ConfirmacaoRemocao({
  pergunta,
  ocupado,
  aoCancelar,
  aoRemover,
}: {
  pergunta: string;
  ocupado: boolean;
  aoCancelar: () => void;
  aoRemover: () => void;
}) {
  return (
    <View style={estilos.confirmacao} accessibilityLiveRegion="polite">
      <Texto variante="corpoForte" style={estilos.pergunta}>
        {pergunta}
      </Texto>
      <View style={estilos.acoes}>
        <View style={estilos.acao}>
          <Botao
            titulo="Cancelar"
            variante="secundario"
            expandido
            desabilitado={ocupado}
            aoPressionar={aoCancelar}
          />
        </View>
        <View style={estilos.acao}>
          <Botao
            titulo="Remover"
            variante="perigo"
            icone="trash-can-outline"
            expandido
            carregando={ocupado}
            aoPressionar={aoRemover}
          />
        </View>
      </View>
    </View>
  );
}

/** "Remover" ao fim do conteúdo do formulário de edição. */
export function BotaoRemover({
  desabilitado,
  aoPressionar,
}: {
  desabilitado: boolean;
  aoPressionar: () => void;
}) {
  return (
    <Botao
      variante="textoPerigo"
      icone="trash-can-outline"
      titulo="Remover"
      desabilitado={desabilitado}
      aoPressionar={aoPressionar}
    />
  );
}

const estilos = StyleSheet.create({
  centro: { flexDirection: 'row', justifyContent: 'center' },
  confirmacao: { gap: espaco.sm, paddingVertical: espaco.xxs },
  pergunta: { textAlign: 'center' },
  acoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.xs },
  acao: { flexGrow: 1, flexBasis: 140 },
});
