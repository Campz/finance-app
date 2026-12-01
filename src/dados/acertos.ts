import { obterSupabase } from '@/lib/supabase';
import type { SituacaoAcerto } from '@/orcamento';

export async function listarSituacoesAcerto(
  userId: string,
  mesId: string,
): Promise<SituacaoAcerto[]> {
  const { data, error } = await obterSupabase()
    .from('acerto')
    .select('pessoa_id, recebido')
    .eq('user_id', userId)
    .eq('mes_id', mesId);

  if (error) throw error;
  return data.map(({ pessoa_id, recebido }) => ({
    pessoaId: pessoa_id,
    recebido,
  }));
}

export async function marcarAcertoRecebido(
  userId: string,
  mesId: string,
  pessoaId: string,
) {
  const { error } = await obterSupabase()
    .from('acerto')
    .upsert(
      { user_id: userId, mes_id: mesId, pessoa_id: pessoaId, recebido: true },
      { onConflict: 'mes_id,pessoa_id' },
    );

  if (error) throw error;
}
