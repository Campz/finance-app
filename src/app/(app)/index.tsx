import { useState } from 'react';

import { sair } from '@/auth/sessao';
import { Aviso } from '@/components/Aviso';
import { Botao } from '@/components/Botao';
import { Estado } from '@/components/Estado';
import { Tela } from '@/components/Tela';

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
    <Tela
      centralizada
      rodape={
        <Botao
          variante="texto"
          titulo="Sair"
          carregando={saindo}
          aoPressionar={encerrarSessao}
        />
      }
    >
      <Estado
        tipo="vazio"
        titulo="Nenhum Mês ainda"
        mensagem="Crie seu primeiro Mês para planejar o Salário, o Dízimo e o Teto do Cartão."
      />
      {erro && (
        <Aviso
          tom="perigo"
          titulo="Não foi possível sair"
          mensagem="Tente novamente."
        />
      )}
    </Tela>
  );
}
