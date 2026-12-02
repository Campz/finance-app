import { obterSupabase } from '@/lib/supabase';

export type TabelaReordenavel =
  'conta_fixa' | 'assinatura' | 'compra_parcelada';

export async function reordenarItens(
  tabela: TabelaReordenavel,
  mesId: string,
  ids: string[],
) {
  const { error } = await obterSupabase().rpc('reordenar_itens', {
    tabela,
    mes_id: mesId,
    ids,
  });
  if (error) throw error;
}
