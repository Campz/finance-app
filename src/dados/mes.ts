import type { Database } from '@/lib/database.types';
import { obterSupabase } from '@/lib/supabase';
import type { Mes, NovoMes, SalarioEPercentuais } from '@/orcamento';

type LinhaMes = Database['public']['Tables']['mes']['Row'];

function paraMes(linha: LinhaMes): Mes {
  return {
    id: linha.id,
    ano: linha.ano,
    mes: linha.mes,
    salarioCentavos: linha.salario_centavos,
    percentualDizimo: linha.percentual_dizimo,
    percentualInvestimento: linha.percentual_investimento,
  };
}

export async function buscarMesAtual(userId: string): Promise<Mes | null> {
  const { data, error } = await obterSupabase()
    .from('mes')
    .select()
    .eq('user_id', userId)
    .order('ano', { ascending: false })
    .order('mes', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data ? paraMes(data) : null;
}

export async function criarMes(userId: string, novo: NovoMes): Promise<Mes> {
  const { data, error } = await obterSupabase()
    .from('mes')
    .insert({
      user_id: userId,
      ano: novo.ano,
      mes: novo.mes,
      salario_centavos: novo.salarioCentavos,
      percentual_dizimo: novo.percentualDizimo,
      percentual_investimento: novo.percentualInvestimento,
    })
    .select()
    .single();

  if (error) throw error;
  return paraMes(data);
}

export async function atualizarSalarioEPercentuais(
  userId: string,
  id: string,
  valores: Partial<SalarioEPercentuais>,
): Promise<Mes> {
  const { data, error } = await obterSupabase()
    .from('mes')
    .update({
      salario_centavos: valores.salarioCentavos,
      percentual_dizimo: valores.percentualDizimo,
      percentual_investimento: valores.percentualInvestimento,
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;
  return paraMes(data);
}
