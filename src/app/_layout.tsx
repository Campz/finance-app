import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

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
  const cores = useCores();
  // Sem a fonte, o texto apareceria em outra família e depois pularia.
  // Se o carregamento falhar, segue com a fonte do sistema.
  const [fontesProntas, erroFontes] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontesProntas && !erroFontes) {
    return <View style={{ flex: 1, backgroundColor: cores.fundo }} />;
  }

  return (
    <ProvedorSessao>
      <StatusBar style="light" />
      <Rotas />
    </ProvedorSessao>
  );
}
