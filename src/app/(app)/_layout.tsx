import { Stack, useRouter } from 'expo-router';

import { Botao } from '@/components/Botao';
import { useCores } from '@/components/tema';

export const unstable_settings = { initialRouteName: '(abas)' };

export default function Layout() {
  const cores = useCores();
  const router = useRouter();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: cores.fundo },
      }}
    >
      <Stack.Screen name="(abas)" />
      <Stack.Screen
        name="mes/[id]"
        options={{
          headerShown: true,
          title: 'Histórico',
          headerBackVisible: false,
          headerLeft: () => (
            <Botao
              variante="texto"
              titulo="Voltar"
              aoPressionar={() => router.back()}
            />
          ),
          headerStyle: { backgroundColor: cores.superficie },
          headerTintColor: cores.texto,
        }}
      />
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
