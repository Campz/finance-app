import { obterSupabase } from '@/lib/supabase';
import type { Pessoa } from '@/orcamento';

export class PessoaVinculada extends Error {}

export async function listarPessoas(userId: string): Promise<Pessoa[]> {
  const { data, error } = await obterSupabase()
    .from('pessoa')
    .select('id, nome')
    .eq('user_id', userId)
    .order('nome')
    .order('id');

  if (error) throw error;
  return data;
}

export async function buscarPessoa(
  userId: string,
  id: string,
): Promise<Pessoa> {
  const { data, error } = await obterSupabase()
    .from('pessoa')
    .select('id, nome')
    .eq('user_id', userId)
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function criarPessoa(userId: string, nome: string) {
  const { error } = await obterSupabase()
    .from('pessoa')
    .insert({ user_id: userId, nome });

  if (error) throw error;
}

export async function renomearPessoa(userId: string, id: string, nome: string) {
  const { error } = await obterSupabase()
    .from('pessoa')
    .update({ nome })
    .eq('user_id', userId)
    .eq('id', id)
    .select('id')
    .single();

  if (error) throw error;
}

export async function removerPessoa(userId: string, id: string) {
  const { error } = await obterSupabase()
    .from('pessoa')
    .delete()
    .eq('user_id', userId)
    .eq('id', id);

  if (error?.code === '23503') throw new PessoaVinculada(error.message);
  if (error) throw error;
}
