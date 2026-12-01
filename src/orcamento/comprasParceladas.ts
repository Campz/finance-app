export type DadosCompraParcelada = {
  nome: string;
  valorParcelaCentavos: number;
  parcelaAtual: number;
  totalParcelas: number;
};

export type CompraParcelada = DadosCompraParcelada & {
  id: string;
  ordem: number;
};

export const VALOR_MAXIMO_PARCELA_CENTAVOS = 2_147_483_647;
const MAXIMO_PARCELAS = 2_147_483_647;

export function lerParcelas(atual: string, total: string) {
  const digitos = /^\d+$/;
  if (!digitos.test(atual.trim()) || !digitos.test(total.trim())) return null;

  const parcelaAtual = Number(atual);
  const totalParcelas = Number(total);
  if (
    parcelaAtual < 1 ||
    parcelaAtual > totalParcelas ||
    totalParcelas > MAXIMO_PARCELAS
  ) {
    return null;
  }
  return { parcelaAtual, totalParcelas };
}

export function totalParcelasCentavos(
  parcelas: readonly Pick<DadosCompraParcelada, 'valorParcelaCentavos'>[],
): number {
  return parcelas.reduce(
    (total, parcela) => total + parcela.valorParcelaCentavos,
    0,
  );
}
