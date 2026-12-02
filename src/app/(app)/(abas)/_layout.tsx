import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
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

export default function Abas() {
  const cores = useCores();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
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

const estilos = StyleSheet.create({
  rotulo: { fontFamily: fontes.seminegrito, fontSize: 12, marginTop: 2 },
});
