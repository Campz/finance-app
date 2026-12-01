import type { Session, SupabaseClient } from '@supabase/supabase-js';
import {
  createContext,
  useContext,
  type PropsWithChildren,
  useEffect,
  useState,
} from 'react';

import { obterSupabase } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';

type EstadoSessao = {
  sessao: Session | null;
  carregando: boolean;
  erro: string | null;
};

const ContextoSessao = createContext<EstadoSessao>({
  sessao: null,
  carregando: true,
  erro: null,
});

function AcompanharSessao({
  cliente,
  children,
}: PropsWithChildren<{ cliente: SupabaseClient<Database> }>) {
  const [estado, definirEstado] = useState<EstadoSessao>({
    sessao: null,
    carregando: true,
    erro: null,
  });

  useEffect(() => {
    const { data } = cliente.auth.onAuthStateChange((_evento, sessao) => {
      definirEstado({ sessao, carregando: false, erro: null });
    });

    return () => data.subscription.unsubscribe();
  }, [cliente]);

  return (
    <ContextoSessao.Provider value={estado}>{children}</ContextoSessao.Provider>
  );
}

export function ProvedorSessao({ children }: PropsWithChildren) {
  let cliente;
  try {
    cliente = obterSupabase();
  } catch (erro) {
    const mensagem =
      erro instanceof Error
        ? erro.message
        : 'Não foi possível iniciar a autenticação.';
    return (
      <ContextoSessao.Provider
        value={{ sessao: null, carregando: false, erro: mensagem }}
      >
        {children}
      </ContextoSessao.Provider>
    );
  }

  return <AcompanharSessao cliente={cliente}>{children}</AcompanharSessao>;
}

export function useSessao() {
  return useContext(ContextoSessao);
}

export async function sair() {
  const { error } = await obterSupabase().auth.signOut();
  if (error) throw error;
}
