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

export { abrirMes, type MesComItens } from './abrirMes';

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

export type Pessoa = { id: string; nome: string };

export type SituacaoAcerto = { pessoaId: string; recebido: boolean };

export type Acerto = SituacaoAcerto & { valorCentavos: number };

export type EntradaResumo = SalarioEPercentuais & {
  contasFixas?: readonly (Pick<
    ContaFixa,
    'valorTotalCentavos' | 'percentualUsuario'
  > &
    Partial<Pick<ContaFixa, 'pessoaId'>>)[];
  acertos?: readonly SituacaoAcerto[];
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
  /** Presente quando há Contas Divididas. */
  acertos?: Acerto[];
};

export const PERCENTUAL_DIZIMO_PADRAO = 5;
export const PERCENTUAL_INVESTIMENTO_PADRAO = 35;
export const SALARIO_MAXIMO_CENTAVOS = 2_147_483_647;
export const CONTA_FIXA_MAXIMA_CENTAVOS = 2_147_483_647;
export const PERCENTUAL_CONTA_DIVIDIDA_PADRAO = 50;

/** A escala de duas casas do percentual permite multiplicar só inteiros. */
function aplicarPercentual(centavos: number, percentual: number): number {
  const centesimos = Math.round(percentual * 100);
  return Math.round((centavos * centesimos) / 10_000);
}

export function calcularPartesContaFixa({
  valorTotalCentavos,
  percentualUsuario,
}: Pick<ContaFixa, 'valorTotalCentavos' | 'percentualUsuario'>) {
  const parteUsuarioCentavos = aplicarPercentual(
    valorTotalCentavos,
    percentualUsuario,
  );
  return {
    parteUsuarioCentavos,
    partePessoaCentavos: valorTotalCentavos - parteUsuarioCentavos,
  };
}

export function calcularResumo({
  salarioCentavos,
  percentualDizimo,
  percentualInvestimento,
  contasFixas = [],
  acertos = [],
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

  const recebidosPorPessoa = new Map(
    acertos.map(({ pessoaId, recebido }) => [pessoaId, recebido]),
  );
  const totalPorPessoa = new Map<string, number>();
  let contasFixasCentavos = 0;
  for (const conta of contasFixas) {
    const { parteUsuarioCentavos, partePessoaCentavos } =
      calcularPartesContaFixa(conta);
    contasFixasCentavos += parteUsuarioCentavos;
    if (conta.pessoaId) {
      totalPorPessoa.set(
        conta.pessoaId,
        (totalPorPessoa.get(conta.pessoaId) ?? 0) + partePessoaCentavos,
      );
    }
  }

  const acertosCalculados = Array.from(
    totalPorPessoa,
    ([pessoaId, valorCentavos]) => ({
      pessoaId,
      valorCentavos,
      recebido: recebidosPorPessoa.get(pessoaId) ?? false,
    }),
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
    ...(acertosCalculados.length > 0 && { acertos: acertosCalculados }),
  };
}
