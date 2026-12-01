import type { Database } from '@/lib/database.types';
import { obterSupabase } from '@/lib/supabase';
import type { CompraParcelada, DadosCompraParcelada } from '@/orcamento';

type LinhaCompraParcelada =
  Database['public']['Tables']['compra_parcelada']['Row'];

function paraCompraParcelada(linha: LinhaCompraParcelada): CompraParcelada {
  return {
    id: linha.id,
    nome: linha.nome,
    valorParcelaCentavos: linha.valor_parcela_centavos,
    parcelaAtual: linha.parcela_atual,
    totalParcelas: linha.total_parcelas,
    ordem: linha.ordem,
  };
}

function paraColunas(valores: DadosCompraParcelada) {
  return {
    nome: valores.nome,
    valor_parcela_centavos: valores.valorParcelaCentavos,
    parcela_atual: valores.parcelaAtual,
    total_parcelas: valores.totalParcelas,
  };
}

function consultarComprasParceladas(userId: string, mesId: string) {
  return obterSupabase()
    .from('compra_parcelada')
    .select()
    .eq('user_id', userId)
    .eq('mes_id', mesId);
}

export async function listarComprasParceladas(userId: string, mesId: string) {
  const { data, error } = await consultarComprasParceladas(userId, mesId)
    .order('ordem')
    .order('id');
  if (error) throw error;
  return data.map(paraCompraParcelada);
}

export async function buscarCompraParcelada(
  userId: string,
  mesId: string,
  id: string,
) {
  const { data, error } = await consultarComprasParceladas(userId, mesId)
    .eq('id', id)
    .single();
  if (error) throw error;
  return paraCompraParcelada(data);
}

export async function criarCompraParcelada(
  userId: string,
  mesId: string,
  valores: DadosCompraParcelada,
) {
  const { error } = await obterSupabase()
    .from('compra_parcelada')
    .insert({
      user_id: userId,
      mes_id: mesId,
      ...paraColunas(valores),
    });
  if (error) throw error;
}

export async function atualizarCompraParcelada(
  userId: string,
  mesId: string,
  id: string,
  valores: DadosCompraParcelada,
) {
  const { error } = await obterSupabase()
    .from('compra_parcelada')
    .update(paraColunas(valores))
    .eq('user_id', userId)
    .eq('mes_id', mesId)
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}

export async function removerCompraParcelada(
  userId: string,
  mesId: string,
  id: string,
) {
  const { error } = await obterSupabase()
    .from('compra_parcelada')
    .delete()
    .eq('user_id', userId)
    .eq('mes_id', mesId)
    .eq('id', id);
  if (error) throw error;
}
