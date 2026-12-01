import { Stack } from 'expo-router';

import { ProvedorSessao, useSessao } from '@/auth/sessao';
import { Painel } from '@/components/Painel';

function Rotas() {
  const { sessao, carregando, erro } = useSessao();

  if (carregando || erro) {
    return <Painel titulo={erro ?? 'Entrando…'} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!sessao}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={!!sessao}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Screen name="auth/callback" />
    </Stack>
  );
}

export default function Layout() {
  return (
    <ProvedorSessao>
      <Rotas />
    </ProvedorSessao>
  );
}
