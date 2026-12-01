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

export type EntradaResumo = SalarioEPercentuais;

export type Resumo = {
  dizimoCentavos: number;
  tetoCartaoCentavos: number;
  disponivelCentavos: number;
};

export const PERCENTUAL_DIZIMO_PADRAO = 5;
export const PERCENTUAL_INVESTIMENTO_PADRAO = 35;
export const SALARIO_MAXIMO_CENTAVOS = 2_147_483_647;

/** A escala de duas casas do percentual permite multiplicar só inteiros. */
function aplicarPercentual(centavos: number, percentual: number): number {
  const centesimos = Math.round(percentual * 100);
  return Math.round((centavos * centesimos) / 10_000);
}

export function calcularResumo({
  salarioCentavos,
  percentualDizimo,
  percentualInvestimento,
}: EntradaResumo): Resumo {
  const dizimoCentavos = aplicarPercentual(salarioCentavos, percentualDizimo);
  const tetoCartaoCentavos = aplicarPercentual(
    salarioCentavos,
    percentualInvestimento,
  );

  return {
    dizimoCentavos,
    tetoCartaoCentavos,
    disponivelCentavos: salarioCentavos - tetoCartaoCentavos - dizimoCentavos,
  };
}
