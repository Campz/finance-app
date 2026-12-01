import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { entrarComGoogle } from '@/auth/entrarComGoogle';
import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Cartao } from '@/components/Cartao';
import { Tela } from '@/components/Tela';
import { Texto } from '@/components/Texto';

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
    <Tela centralizada>
      <Cartao>
        <Texto variante="titulo" accessibilityRole="header">
          Controle de Gastos
        </Texto>
        <Texto tom="secundario">
          Planeje o Salário do mês: contas, cartão, investimento e o que sobra
          livre.
        </Texto>
        {erro && (
          <Aviso
            tom="perigo"
            titulo="Não foi possível entrar"
            mensagem="Tente novamente."
          />
        )}
        <Botao
          titulo={entrando ? 'Entrando…' : 'Entrar com Google'}
          carregando={entrando}
          expandido
          aoPressionar={entrar}
        />
      </Cartao>
    </Tela>
  );
}
