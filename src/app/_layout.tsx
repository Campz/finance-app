import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ProvedorSessao, useSessao } from '@/auth/sessao';
import { Estado } from '@/components/Estado';
import { Tela } from '@/components/Tela';
import { useCores } from '@/components/tema';

function Rotas() {
  const { sessao, carregando, erro } = useSessao();
  const cores = useCores();

  if (erro) {
    return (
      <Tela centralizada>
        <Estado
          tipo="erro"
          titulo="Não foi possível iniciar o app"
          mensagem={erro}
        />
      </Tela>
    );
  }

  if (carregando) {
    return (
      <Tela centralizada>
        <Estado tipo="carregando" titulo="Entrando…" />
      </Tela>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: cores.fundo },
      }}
    >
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
      <StatusBar style="auto" />
      <Rotas />
    </ProvedorSessao>
  );
}
