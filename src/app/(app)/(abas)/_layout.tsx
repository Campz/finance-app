import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';

import { ALVO_TOQUE, useCores } from '@/components/tema';

export default function Abas() {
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
          tabBarAccessibilityLabel: 'Mês',
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons
              name="calendar-month"
              color={focused ? cores.primaria : cores.textoSecundario}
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
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons
              name="history"
              color={focused ? cores.primaria : cores.textoSecundario}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="pessoas"
        options={{
          title: 'Pessoas',
          tabBarAccessibilityLabel: 'Pessoas',
          tabBarIcon: ({ focused, size }) => (
            <MaterialCommunityIcons
              name="account-multiple"
              color={focused ? cores.primaria : cores.textoSecundario}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
