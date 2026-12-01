export type SalarioEPercentuais = {
  salarioCentavos: number;
  percentualDizimo: number;
  percentualInvestimento: number;
};

export type NovoMes = SalarioEPercentuais & {
  ano: number;
  mes: number;
};

export type Mes = NovoMes & { id: string };

export type ContaFixa = {
  id: string;
  nome: string;
  valorTotalCentavos: number;
  percentualUsuario: number;
  pessoaId: string | null;
  paga: boolean;
  ordem: number;
};

export type EntradaResumo = SalarioEPercentuais & {
  contasFixas?: readonly Pick<
    ContaFixa,
    'valorTotalCentavos' | 'percentualUsuario'
  >[];
};

export type Resumo = {
  dizimoCentavos: number;
  tetoCartaoCentavos: number;
  contasFixasCentavos: number;
  disponivelCentavos: number;
};

export const PERCENTUAL_DIZIMO_PADRAO = 5;
export const PERCENTUAL_INVESTIMENTO_PADRAO = 35;
export const SALARIO_MAXIMO_CENTAVOS = 2_147_483_647;
export const CONTA_FIXA_MAXIMA_CENTAVOS = 2_147_483_647;

/** A escala de duas casas do percentual permite multiplicar só inteiros. */
function aplicarPercentual(centavos: number, percentual: number): number {
  const centesimos = Math.round(percentual * 100);
  return Math.round((centavos * centesimos) / 10_000);
}

export function calcularResumo({
  salarioCentavos,
  percentualDizimo,
  percentualInvestimento,
  contasFixas = [],
}: EntradaResumo): Resumo {
  const dizimoCentavos = aplicarPercentual(salarioCentavos, percentualDizimo);
  const tetoCartaoCentavos = aplicarPercentual(
    salarioCentavos,
    percentualInvestimento,
  );

  const contasFixasCentavos = contasFixas.reduce(
    (total, conta) =>
      total +
      aplicarPercentual(conta.valorTotalCentavos, conta.percentualUsuario),
    0,
  );

  return {
    dizimoCentavos,
    tetoCartaoCentavos,
    contasFixasCentavos,
    disponivelCentavos:
      salarioCentavos -
      contasFixasCentavos -
      tetoCartaoCentavos -
      dizimoCentavos,
  };
}
