import type { Database } from '@/lib/database.types';
import { obterSupabase } from '@/lib/supabase';
import type {
  EntradaResumo,
  Mes,
  NovoMes,
  SalarioEPercentuais,
} from '@/orcamento';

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

export class MesAtualDesatualizado extends Error {}

export async function abrirProximoMes(mesAtualId: string): Promise<Mes> {
  const { data, error } = await obterSupabase()
    .rpc('abrir_mes', { mes_atual_id: mesAtualId })
    .single();

  if (error?.code === 'PT409' || error?.code === '23505') {
    throw new MesAtualDesatualizado(error.message);
  }
  if (error) throw error;
  return paraMes(data);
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

const LINHAS_POR_PAGINA = 1000;

async function listarPaginas<Linha>(
  buscar: (
    inicio: number,
    fim: number,
  ) => PromiseLike<
    { data: Linha[]; error: null } | { data: null; error: unknown }
  >,
): Promise<Linha[]> {
  const linhas: Linha[] = [];
  for (let inicio = 0; ; inicio += LINHAS_POR_PAGINA) {
    const { data, error } = await buscar(
      inicio,
      inicio + LINHAS_POR_PAGINA - 1,
    );
    if (!data) throw error;
    linhas.push(...data);
    if (data.length < LINHAS_POR_PAGINA) return linhas;
  }
}

function agruparPorMes<Linha extends { mes_id: string }, Item>(
  linhas: Linha[],
  converter: (linha: Linha) => Item,
) {
  const porMes = new Map<string, Item[]>();
  for (const linha of linhas) {
    const itens = porMes.get(linha.mes_id) ?? [];
    itens.push(converter(linha));
    porMes.set(linha.mes_id, itens);
  }
  return porMes;
}

export async function listarMeses(
  userId: string,
): Promise<
  (Mes & Pick<EntradaResumo, 'contasFixas' | 'assinaturas' | 'parcelas'>)[]
> {
  const supabase = obterSupabase();
  const [meses, contas, assinaturas, parcelas] = await Promise.all([
    listarPaginas((inicio, fim) =>
      consultarMesesEmOrdem(userId).range(inicio, fim),
    ),
    listarPaginas((inicio, fim) =>
      supabase
        .from('conta_fixa')
        .select('mes_id, valor_total_centavos, percentual_usuario, pessoa_id')
        .eq('user_id', userId)
        .order('id')
        .range(inicio, fim),
    ),
    listarPaginas((inicio, fim) =>
      supabase
        .from('assinatura')
        .select('mes_id, valor_centavos')
        .eq('user_id', userId)
        .order('id')
        .range(inicio, fim),
    ),
    listarPaginas((inicio, fim) =>
      supabase
        .from('compra_parcelada')
        .select('mes_id, valor_parcela_centavos')
        .eq('user_id', userId)
        .order('id')
        .range(inicio, fim),
    ),
  ]);
  const contasPorMes = agruparPorMes(contas, (linha) => ({
    valorTotalCentavos: linha.valor_total_centavos,
    percentualUsuario: linha.percentual_usuario,
    pessoaId: linha.pessoa_id,
  }));
  const assinaturasPorMes = agruparPorMes(assinaturas, (linha) => ({
    valorCentavos: linha.valor_centavos,
  }));
  const parcelasPorMes = agruparPorMes(parcelas, (linha) => ({
    valorParcelaCentavos: linha.valor_parcela_centavos,
  }));
  return meses.map((linha) => ({
    ...paraMes(linha),
    contasFixas: contasPorMes.get(linha.id) ?? [],
    assinaturas: assinaturasPorMes.get(linha.id) ?? [],
    parcelas: parcelasPorMes.get(linha.id) ?? [],
  }));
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
