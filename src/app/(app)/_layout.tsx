import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(abas)" />
      <Stack.Screen name="pessoa" options={{ presentation: 'modal' }} />
      <Stack.Screen name="assinatura" options={{ presentation: 'modal' }} />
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
