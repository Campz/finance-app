import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function Painel({
  titulo,
  children,
}: PropsWithChildren<{ titulo: string }>) {
  return (
    <View style={estilos.tela}>
      <View style={estilos.painel}>
        <Text accessibilityRole="header" style={estilos.titulo}>
          {titulo}
        </Text>
        {children}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f1f5f3',
    padding: 24,
  },
  painel: {
    width: '100%',
    maxWidth: 440,
    gap: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
    padding: 28,
  },
  titulo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#123429',
  },
});
