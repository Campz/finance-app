import { Stack } from 'expo-router';

import { useCores } from '@/components/tema';

export const unstable_settings = { initialRouteName: '(abas)' };

export default function Layout() {
  const cores = useCores();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: cores.fundo },
      }}
    >
      <Stack.Screen name="(abas)" />
      <Stack.Screen name="mes/[id]" />
      <Stack.Screen name="assinatura" options={{ presentation: 'modal' }} />
      <Stack.Screen name="pessoa" options={{ presentation: 'modal' }} />
      <Stack.Screen
        name="conta-fixa/[mesId]"
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="compra-parcelada"
        options={{ presentation: 'modal' }}
      />
    </Stack>
  );
}
