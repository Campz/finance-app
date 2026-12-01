import { useState } from 'react';
import { Button, Text } from 'react-native';

import { sair } from '@/auth/sessao';
import { Painel } from '@/components/Painel';

export default function MesAtual() {
  const [saindo, definirSaindo] = useState(false);
  const [erro, definirErro] = useState(false);

  async function encerrarSessao() {
    definirSaindo(true);
    definirErro(false);
    try {
      await sair();
    } catch {
      definirErro(true);
    } finally {
      definirSaindo(false);
    }
  }

  return (
    <Painel titulo="Nenhum Mês ainda">
      <Button
        color="#17634b"
        title="Sair"
        disabled={saindo}
        onPress={encerrarSessao}
      />
      {erro && (
        <Text accessibilityRole="alert">
          Não foi possível sair. Tente novamente.
        </Text>
      )}
    </Painel>
  );
}
