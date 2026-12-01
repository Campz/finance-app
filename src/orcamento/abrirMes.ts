import type { ContaFixa, Mes, NovoMes, SituacaoAcerto } from './index';
import type { Assinatura } from './assinaturas';
import type { CompraParcelada } from './comprasParceladas';

export type MesComItens = Mes & {
  contasFixas: readonly ContaFixa[];
  assinaturas: readonly Assinatura[];
  parcelas: readonly CompraParcelada[];
  acertos?: readonly SituacaoAcerto[];
};

type MesAberto = NovoMes & {
  contasFixas: Omit<ContaFixa, 'id'>[];
  assinaturas: Omit<Assinatura, 'id'>[];
  parcelas: Omit<CompraParcelada, 'id'>[];
  acertos: SituacaoAcerto[];
};

export function abrirMes(atual: MesComItens): MesAberto {
  const dezembro = atual.mes === 12;

  return {
    ano: dezembro ? atual.ano + 1 : atual.ano,
    mes: dezembro ? 1 : atual.mes + 1,
    salarioCentavos: atual.salarioCentavos,
    percentualDizimo: atual.percentualDizimo,
    percentualInvestimento: atual.percentualInvestimento,
    contasFixas: atual.contasFixas.map(
      ({ nome, valorTotalCentavos, percentualUsuario, pessoaId, ordem }) => ({
        nome,
        valorTotalCentavos,
        percentualUsuario,
        pessoaId,
        paga: false,
        ordem,
      }),
    ),
    assinaturas: atual.assinaturas.map(({ nome, valorCentavos, ordem }) => ({
      nome,
      valorCentavos,
      ordem,
    })),
    parcelas: atual.parcelas
      .filter(({ parcelaAtual, totalParcelas }) => parcelaAtual < totalParcelas)
      .map(
        ({
          nome,
          valorParcelaCentavos,
          parcelaAtual,
          totalParcelas,
          ordem,
        }) => ({
          nome,
          valorParcelaCentavos,
          parcelaAtual: parcelaAtual + 1,
          totalParcelas,
          ordem,
        }),
      ),
    // O Acerto é pendente até o registro de recebimento ser criado.
    acertos: [],
  };
}
