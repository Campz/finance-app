import type { Database } from '@/lib/database.types';
import { obterSupabase } from '@/lib/supabase';
import type { Assinatura, DadosAssinatura } from '@/orcamento';

type LinhaAssinatura = Database['public']['Tables']['assinatura']['Row'];

function paraAssinatura(linha: LinhaAssinatura): Assinatura {
  return {
    id: linha.id,
    nome: linha.nome,
    valorCentavos: linha.valor_centavos,
    ordem: linha.ordem,
  };
}

function consultarAssinaturas(userId: string, mesId: string) {
  return obterSupabase()
    .from('assinatura')
    .select()
    .eq('user_id', userId)
    .eq('mes_id', mesId);
}

export async function listarAssinaturas(userId: string, mesId: string) {
  const { data, error } = await consultarAssinaturas(userId, mesId)
    .order('ordem')
    .order('id');
  if (error) throw error;
  return data.map(paraAssinatura);
}

export async function buscarAssinatura(
  userId: string,
  mesId: string,
  id: string,
) {
  const { data, error } = await consultarAssinaturas(userId, mesId)
    .eq('id', id)
    .single();
  if (error) throw error;
  return paraAssinatura(data);
}

export async function criarAssinatura(
  userId: string,
  mesId: string,
  valores: DadosAssinatura,
) {
  const { error } = await obterSupabase().from('assinatura').insert({
    user_id: userId,
    mes_id: mesId,
    nome: valores.nome,
    valor_centavos: valores.valorCentavos,
  });
  if (error) throw error;
}

export async function atualizarAssinatura(
  userId: string,
  mesId: string,
  id: string,
  valores: DadosAssinatura,
) {
  const { error } = await obterSupabase()
    .from('assinatura')
    .update({ nome: valores.nome, valor_centavos: valores.valorCentavos })
    .eq('user_id', userId)
    .eq('mes_id', mesId)
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}

export async function removerAssinatura(
  userId: string,
  mesId: string,
  id: string,
) {
  const { error } = await obterSupabase()
    .from('assinatura')
    .delete()
    .eq('user_id', userId)
    .eq('mes_id', mesId)
    .eq('id', id);
  if (error) throw error;
}
