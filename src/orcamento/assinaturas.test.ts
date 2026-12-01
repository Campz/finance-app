import { describe, expect, it } from 'vitest';

import { calcularResumo } from './index';

describe('calcularResumo com Assinaturas', () => {
  const mes = {
    salarioCentavos: 10000,
    percentualDizimo: 5,
    percentualInvestimento: 35,
  };

  it.each([
    { gasto: 1000, investimento: 2500, tetoEstourado: false },
    { gasto: 3500, investimento: 0, tetoEstourado: false },
    { gasto: 3501, investimento: -1, tetoEstourado: true },
  ])(
    'para Gasto no Cartão de $gasto centavos',
    ({ gasto, investimento, tetoEstourado }) => {
      const resumo = calcularResumo({
        ...mes,
        assinaturas: [{ valorCentavos: 500 }, { valorCentavos: gasto - 500 }],
      });

      expect(resumo).toMatchObject({
        gastoCartaoCentavos: gasto,
        investimentoCentavos: investimento,
        tetoEstourado,
      });
      expect(resumo.disponivelCentavos).toBe(
        calcularResumo(mes).disponivelCentavos,
      );
    },
  );

  it('trata Assinaturas ausentes como lista vazia', () => {
    expect(calcularResumo(mes)).toMatchObject({
      gastoCartaoCentavos: 0,
      investimentoCentavos: 3500,
      tetoEstourado: false,
    });
  });

  it('soma Assinaturas e Parcelas no mesmo Gasto no Cartão', () => {
    expect(
      calcularResumo({
        ...mes,
        assinaturas: [{ valorCentavos: 400 }],
        parcelas: [{ valorParcelaCentavos: 650 }],
      }),
    ).toMatchObject({ gastoCartaoCentavos: 1050, percentualTetoUtilizado: 30 });
  });

  it('sinaliza estouro com Teto do Cartão zero sem calcular um percentual', () => {
    expect(
      calcularResumo({
        ...mes,
        percentualInvestimento: 0,
        assinaturas: [{ valorCentavos: 1 }],
      }),
    ).toMatchObject({
      percentualTetoUtilizado: null,
      investimentoCentavos: -1,
      tetoEstourado: true,
    });
  });
});
