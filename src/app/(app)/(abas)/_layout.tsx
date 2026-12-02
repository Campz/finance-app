import { Tabs } from 'expo-router';
import { BottomTabBar, type BottomTabBarProps } from 'expo-router/tabs';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icone } from '@/components/Icone';
import { ALVO_TOQUE, fontes, useCores } from '@/components/tema';

const abas = [
  { name: 'index', title: 'Mês', icone: 'calendar-month' },
  { name: 'historico', title: 'Histórico', icone: 'history' },
  { name: 'pessoas', title: 'Pessoas', icone: 'account-multiple' },
] as const;

/** Altura útil da barra, sem a área segura inferior. */
const ALTURA_BARRA = 72;

/** Traço acima da aba ativa: mais ou menos a largura do rótulo. */
const INDICADOR = { largura: 56, altura: 4 };

export default function Abas() {
  const cores = useCores();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      tabBar={(props) => <BarraComIndicador {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.textoSecundario,
        tabBarLabelStyle: estilos.rotulo,
        tabBarStyle: {
          backgroundColor: cores.superficie,
          borderTopColor: cores.borda,
          borderTopWidth: StyleSheet.hairlineWidth,
          // Altura fixa desliga o ajuste automático: soma a área segura.
          height: ALTURA_BARRA + bottom,
          paddingTop: 6,
          paddingBottom: 6 + bottom,
        },
        tabBarItemStyle: { minHeight: ALVO_TOQUE },
        sceneStyle: { backgroundColor: cores.fundo },
      }}
    >
      {abas.map(({ name, title, icone }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel: title,
            tabBarIcon: ({ focused }) => (
              <Icone
                nome={icone}
                tamanho={26}
                cor={focused ? cores.primaria : cores.textoSecundario}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

/**
 * A barra padrão com um traço menta encostado no topo, centralizado sobre a
 * aba ativa. O traço desliza até a nova aba (decorativo; o estado ativo já
 * está no ícone, no rótulo e no `selected` da aba).
 */
function BarraComIndicador(props: BottomTabBarProps) {
  const cores = useCores();
  const indice = props.state.index;
  const total = props.state.routes.length;
  const [largura, definirLargura] = useState(0);
  const [posicao] = useState(() => new Animated.Value(indice));

  useEffect(() => {
    Animated.timing(posicao, {
      toValue: indice,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [indice, posicao]);

  const larguraAba = largura / total;
  const primeiro = (larguraAba - INDICADOR.largura) / 2;
  const translateX =
    total > 1
      ? posicao.interpolate({
          inputRange: [0, total - 1],
          outputRange: [primeiro, primeiro + larguraAba * (total - 1)],
        })
      : primeiro;

  return (
    <View onLayout={(e) => definirLargura(e.nativeEvent.layout.width)}>
      <BottomTabBar {...props} />
      {largura > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            estilos.indicador,
            { backgroundColor: cores.primaria, transform: [{ translateX }] },
          ]}
        />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  rotulo: { fontFamily: fontes.seminegrito, fontSize: 12, marginTop: 2 },
  indicador: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: INDICADOR.largura,
    height: INDICADOR.altura,
    borderTopLeftRadius: INDICADOR.altura,
    borderTopRightRadius: INDICADOR.altura,
  },
});
