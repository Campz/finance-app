import type { Database } from '@/lib/database.types';
import { obterSupabase } from '@/lib/supabase';
import type { ContaFixa } from '@/orcamento';

type LinhaContaFixa = Database['public']['Tables']['conta_fixa']['Row'];
type DadosContaFixa = Pick<ContaFixa, 'nome' | 'valorTotalCentavos'> &
  Partial<Pick<ContaFixa, 'pessoaId' | 'percentualUsuario'>>;

function paraContaFixa(linha: LinhaContaFixa): ContaFixa {
  return {
    id: linha.id,
    nome: linha.nome,
    valorTotalCentavos: linha.valor_total_centavos,
    percentualUsuario: linha.percentual_usuario,
    pessoaId: linha.pessoa_id,
    paga: linha.paga,
    ordem: linha.ordem,
  };
}

export async function listarContasFixas(userId: string, mesId: string) {
  const { data, error } = await obterSupabase()
    .from('conta_fixa')
    .select()
    .eq('user_id', userId)
    .eq('mes_id', mesId)
    .order('ordem')
    .order('id');

  if (error) throw error;
  return data.map(paraContaFixa);
}

export async function buscarContaFixa(
  userId: string,
  mesId: string,
  id: string,
) {
  const { data, error } = await obterSupabase()
    .from('conta_fixa')
    .select()
    .eq('user_id', userId)
    .eq('mes_id', mesId)
    .eq('id', id)
    .single();

  if (error) throw error;
  return paraContaFixa(data);
}

export async function criarContaFixa(
  userId: string,
  mesId: string,
  valores: DadosContaFixa,
) {
  const { error } = await obterSupabase().from('conta_fixa').insert({
    user_id: userId,
    mes_id: mesId,
    nome: valores.nome,
    valor_total_centavos: valores.valorTotalCentavos,
    pessoa_id: valores.pessoaId,
    percentual_usuario: valores.percentualUsuario,
  });

  if (error) throw error;
}

export async function atualizarContaFixa(
  userId: string,
  mesId: string,
  id: string,
  valores: Partial<DadosContaFixa & Pick<ContaFixa, 'paga'>>,
) {
  const { error } = await obterSupabase()
    .from('conta_fixa')
    .update({
      nome: valores.nome,
      valor_total_centavos: valores.valorTotalCentavos,
      pessoa_id: valores.pessoaId,
      percentual_usuario: valores.percentualUsuario,
      paga: valores.paga,
    })
    .eq('user_id', userId)
    .eq('mes_id', mesId)
    .eq('id', id)
    .select('id')
    .single();

  if (error) throw error;
}

export async function removerContaFixa(
  userId: string,
  mesId: string,
  id: string,
) {
  const { error } = await obterSupabase()
    .from('conta_fixa')
    .delete()
    .eq('user_id', userId)
    .eq('mes_id', mesId)
    .eq('id', id);

  if (error) throw error;
}
