import { describe, expect, it } from 'vitest';

import { calcularResumo, totalAssinaturas } from './index';

// Salário de R$ 100,00: Dízimo 5% = R$ 5,00, Teto do Cartão 35% = R$ 35,00
// e Disponível = R$ 60,00.
const mes = {
  salarioCentavos: 10000,
  percentualDizimo: 5,
  percentualInvestimento: 35,
};

describe('totalAssinaturas', () => {
  it('soma o valor de todas as Assinaturas', () => {
    expect(
      totalAssinaturas([
        { valorCentavos: 2590 },
        { valorCentavos: 1000 },
        { valorCentavos: 700 },
      ]),
    ).toBe(4290);
  });

  it('devolve zero quando não há Assinaturas', () => {
    expect(totalAssinaturas([])).toBe(0);
  });
});

describe('calcularResumo com Assinaturas e Parcelas', () => {
  it('usa a soma das Assinaturas como Gasto no Cartão', () => {
    expect(
      calcularResumo({
        ...mes,
        assinaturas: [
          { valorCentavos: 1000 },
          { valorCentavos: 700 },
          { valorCentavos: 400 },
        ],
      }),
    ).toMatchObject({ gastoCartaoCentavos: 2100 });
  });

  it('soma as Parcelas informadas ao valor das Assinaturas no Gasto no Cartão', () => {
    expect(
      calcularResumo({
        ...mes,
        assinaturas: [{ valorCentavos: 400 }],
        parcelas: [{ valorParcelaCentavos: 650 }],
      }),
    ).toMatchObject({
      gastoCartaoCentavos: 1050,
      percentualTetoUtilizado: 30,
    });
  });

  it('calcula o Gasto no Cartão só com as Parcelas quando não há Assinaturas', () => {
    expect(
      calcularResumo({
        ...mes,
        parcelas: [
          { valorParcelaCentavos: 300 },
          { valorParcelaCentavos: 250 },
        ],
      }),
    ).toMatchObject({ gastoCartaoCentavos: 550 });
  });

  it('devolve Gasto no Cartão zero quando não há Assinaturas nem Parcelas', () => {
    expect(calcularResumo(mes)).toMatchObject({ gastoCartaoCentavos: 0 });
  });

  it('trata a ausência dos campos como listas vazias', () => {
    expect(calcularResumo({ ...mes, assinaturas: [], parcelas: [] })).toEqual(
      calcularResumo(mes),
    );
  });

  it('calcula o Investimento como Teto do Cartão menos Gasto no Cartão', () => {
    expect(
      calcularResumo({
        ...mes,
        assinaturas: [{ valorCentavos: 1200 }],
      }),
    ).toMatchObject({
      tetoCartaoCentavos: 3500,
      gastoCartaoCentavos: 1200,
      investimentoCentavos: 2300,
    });
  });

  it('mantém o Investimento positivo e a flag falsa quando o Gasto fica abaixo do Teto', () => {
    expect(
      calcularResumo({
        ...mes,
        assinaturas: [{ valorCentavos: 1000 }],
      }),
    ).toMatchObject({
      investimentoCentavos: 2500,
      tetoEstourado: false,
    });
  });

  it('zera o Investimento e mantém a flag falsa quando o Gasto é igual ao Teto', () => {
    expect(
      calcularResumo({
        ...mes,
        assinaturas: [{ valorCentavos: 3500 }],
      }),
    ).toMatchObject({
      investimentoCentavos: 0,
      tetoEstourado: false,
    });
  });

  it('deixa o Investimento negativo e liga a flag quando o Gasto passa o Teto', () => {
    expect(
      calcularResumo({
        ...mes,
        assinaturas: [{ valorCentavos: 3501 }],
      }),
    ).toMatchObject({
      investimentoCentavos: -1,
      tetoEstourado: true,
    });
  });

  it('não altera o Disponível ao adicionar Assinaturas', () => {
    const semAssinaturas = calcularResumo(mes);
    const comAssinaturas = calcularResumo({
      ...mes,
      assinaturas: [{ valorCentavos: 2590 }, { valorCentavos: 1000 }],
    });

    expect(comAssinaturas.disponivelCentavos).toBe(
      semAssinaturas.disponivelCentavos,
    );
  });

  it('devolve Gasto no Cartão e Investimento em centavos inteiros', () => {
    const resumo = calcularResumo({
      salarioCentavos: 12345,
      percentualDizimo: 33.33,
      percentualInvestimento: 66.67,
      assinaturas: [{ valorCentavos: 1234 }],
      parcelas: [{ valorParcelaCentavos: 567 }],
    });

    expect(Number.isInteger(resumo.gastoCartaoCentavos)).toBe(true);
    expect(Number.isInteger(resumo.investimentoCentavos)).toBe(true);
  });

  it('reproduz o caso real: Salário de R$ 3.492,00, 35% de Investimento e cinco Assinaturas e cinco Parcelas', () => {
    const resumo = calcularResumo({
      salarioCentavos: 349200,
      percentualDizimo: 5,
      percentualInvestimento: 35,
      assinaturas: [2590, 1000, 700, 400, 10754].map((valorCentavos) => ({
        valorCentavos,
      })),
      parcelas: [4150, 1400, 4989, 8900, 1794].map((valorParcelaCentavos) => ({
        valorParcelaCentavos,
      })),
    });

    expect(resumo).toMatchObject({
      gastoCartaoCentavos: 36677,
      tetoCartaoCentavos: 122220,
      investimentoCentavos: 85543,
      tetoEstourado: false,
    });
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
