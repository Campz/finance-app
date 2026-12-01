import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';

import { ALVO_TOQUE, useCores } from '@/components/tema';

export default function LayoutAbas() {
  const cores = useCores();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.textoSecundario,
        tabBarStyle: {
          backgroundColor: cores.superficie,
          borderTopColor: cores.borda,
        },
        tabBarItemStyle: { minHeight: ALVO_TOQUE },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mês',
          tabBarAccessibilityLabel: 'Mês Atual',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="calendar-month"
              color={typeof color === 'string' ? color : cores.textoSecundario}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="historico"
        options={{
          title: 'Histórico',
          tabBarAccessibilityLabel: 'Histórico',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="history"
              color={typeof color === 'string' ? color : cores.textoSecundario}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
