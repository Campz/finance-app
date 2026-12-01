import { totalAssinaturas, type DadosAssinatura } from './assinaturas';
import { totalParcelasCentavos } from './comprasParceladas';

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

export type { Assinatura, DadosAssinatura } from './assinaturas';
export {
  totalAssinaturas,
  VALOR_MAXIMO_ASSINATURA_CENTAVOS,
} from './assinaturas';

export type {
  CompraParcelada,
  DadosCompraParcelada,
} from './comprasParceladas';
export {
  lerParcelas,
  totalParcelasCentavos,
  VALOR_MAXIMO_PARCELA_CENTAVOS,
} from './comprasParceladas';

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
  assinaturas?: readonly Pick<DadosAssinatura, 'valorCentavos'>[];
  parcelas?: readonly { valorParcelaCentavos: number }[];
};

export type Resumo = {
  dizimoCentavos: number;
  tetoCartaoCentavos: number;
  contasFixasCentavos: number;
  gastoCartaoCentavos: number;
  percentualTetoUtilizado: number | null;
  investimentoCentavos: number;
  tetoEstourado: boolean;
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
  assinaturas = [],
  parcelas = [],
}: EntradaResumo): Resumo {
  const dizimoCentavos = aplicarPercentual(salarioCentavos, percentualDizimo);
  const tetoCartaoCentavos = aplicarPercentual(
    salarioCentavos,
    percentualInvestimento,
  );
  const gastoCartaoCentavos =
    totalAssinaturas(assinaturas) + totalParcelasCentavos(parcelas);
  const investimentoCentavos = tetoCartaoCentavos - gastoCartaoCentavos;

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
    gastoCartaoCentavos,
    percentualTetoUtilizado:
      tetoCartaoCentavos === 0
        ? null
        : (gastoCartaoCentavos / tetoCartaoCentavos) * 100,
    investimentoCentavos,
    tetoEstourado: investimentoCentavos < 0,
    disponivelCentavos:
      salarioCentavos -
      contasFixasCentavos -
      tetoCartaoCentavos -
      dizimoCentavos,
  };
}
