import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, Text } from 'react-native';

import { entrarComGoogle } from '@/auth/entrarComGoogle';
import { Painel } from '@/components/Painel';

export default function Login() {
  const { falha } = useLocalSearchParams<{ falha?: string }>();
  const [entrando, definirEntrando] = useState(false);
  const [erro, definirErro] = useState(falha === '1');

  async function entrar() {
    definirEntrando(true);
    definirErro(false);
    try {
      await entrarComGoogle();
    } catch {
      definirErro(true);
    } finally {
      definirEntrando(false);
    }
  }

  return (
    <Painel titulo="Controle de Gastos">
      <Button
        color="#17634b"
        title={entrando ? 'Entrando…' : 'Entrar com Google'}
        disabled={entrando}
        onPress={entrar}
      />
      {erro && (
        <Text accessibilityRole="alert">
          Não foi possível entrar. Tente novamente.
        </Text>
      )}
    </Painel>
  );
}
