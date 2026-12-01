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

function consultarMeses(userId: string) {
  return obterSupabase().from('mes').select().eq('user_id', userId);
}

function consultarMesesEmOrdem(userId: string) {
  return consultarMeses(userId)
    .order('ano', { ascending: false })
    .order('mes', { ascending: false });
}

export async function buscarMesAtual(userId: string): Promise<Mes | null> {
  const { data, error } = await consultarMesesEmOrdem(userId)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data ? paraMes(data) : null;
}

export async function buscarMes(
  userId: string,
  id: string,
): Promise<Mes | null> {
  const { data, error } = await consultarMeses(userId)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data ? paraMes(data) : null;
}

const MESES_POR_PAGINA = 1000;

export async function listarMeses(userId: string): Promise<Mes[]> {
  const meses: Mes[] = [];
  for (let inicio = 0; ; inicio += MESES_POR_PAGINA) {
    const { data, error } = await consultarMesesEmOrdem(userId).range(
      inicio,
      inicio + MESES_POR_PAGINA - 1,
    );
    if (error) throw error;
    meses.push(...data.map(paraMes));
    if (data.length < MESES_POR_PAGINA) return meses;
  }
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
