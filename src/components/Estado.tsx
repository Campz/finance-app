import type { PropsWithChildren } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { IconeCirculo, type NomeIcone } from './Icone';
import { Texto } from './Texto';
import { espaco, useCores } from './tema';

type Props = PropsWithChildren<{
  tipo: 'carregando' | 'vazio' | 'erro';
  titulo: string;
  mensagem?: string;
  /** Ícone do estado vazio (padrão: calendário com +). */
  icone?: NomeIcone;
}>;

/**
 * Estado de uma tela ou seção sem conteúdo para mostrar.
 * `children` recebe a ação (ex.: "Tentar de novo", "Criar primeiro Mês").
 */
export function Estado({
  tipo,
  titulo,
  mensagem,
  icone = 'calendar-plus',
  children,
}: Props) {
  const cores = useCores();

  return (
    <View
      style={estilos.estado}
      accessibilityRole={tipo === 'erro' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      {tipo === 'carregando' && (
        <ActivityIndicator size="large" color={cores.primaria} />
      )}
      {tipo === 'vazio' && (
        <IconeCirculo nome={icone} categoria="primaria" tamanho={64} />
      )}
      {tipo === 'erro' && (
        <IconeCirculo nome="wifi-off" categoria="perigo" tamanho={64} />
      )}
      <Texto
        variante="secao"
        tom={tipo === 'erro' ? 'perigo' : 'padrao'}
        accessibilityRole="header"
        style={estilos.centro}
      >
        {titulo}
      </Texto>
      {mensagem && (
        <Texto tom="secundario" style={estilos.centro}>
          {mensagem}
        </Texto>
      )}
      {children && <View style={estilos.acoes}>{children}</View>}
    </View>
  );
}

const estilos = StyleSheet.create({
  estado: {
    alignItems: 'center',
    gap: espaco.xs,
    paddingVertical: espaco.xl,
    paddingHorizontal: espaco.md,
  },
  centro: { textAlign: 'center' },
  acoes: { marginTop: espaco.sm, alignItems: 'center', gap: espaco.xs },
});
