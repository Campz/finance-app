import { describe, expect, it } from 'vitest';

import { calcularResumo, lerParcelas, totalParcelasCentavos } from './index';

// Salário de R$ 100,00: Dízimo 5% = R$ 5,00, Teto do Cartão 35% = R$ 35,00
// e Disponível = R$ 60,00.
const mes = {
  salarioCentavos: 10000,
  percentualDizimo: 5,
  percentualInvestimento: 35,
};

describe('lerParcelas', () => {
  it('aceita a Parcela 1 de 1', () => {
    expect(lerParcelas('1', '1')).toEqual({
      parcelaAtual: 1,
      totalParcelas: 1,
    });
  });

  it('aceita a última Parcela 6 de 6', () => {
    expect(lerParcelas('6', '6')).toEqual({
      parcelaAtual: 6,
      totalParcelas: 6,
    });
  });

  it('aceita uma Parcela intermediária, como 2 de 6', () => {
    expect(lerParcelas('2', '6')).toEqual({
      parcelaAtual: 2,
      totalParcelas: 6,
    });
  });

  it('aceita zeros à esquerda e espaços em volta dos números', () => {
    expect(lerParcelas(' 02 ', '06')).toEqual({
      parcelaAtual: 2,
      totalParcelas: 6,
    });
  });

  it('aceita o maior total de Parcelas permitido', () => {
    expect(lerParcelas('2147483647', '2147483647')).toEqual({
      parcelaAtual: 2147483647,
      totalParcelas: 2147483647,
    });
  });

  it('rejeita a Parcela atual 0', () => {
    expect(lerParcelas('0', '6')).toBeNull();
  });

  it('rejeita a Parcela atual negativa', () => {
    expect(lerParcelas('-1', '6')).toBeNull();
  });

  it('rejeita um total de Parcelas 0', () => {
    expect(lerParcelas('0', '0')).toBeNull();
  });

  it('rejeita um total de Parcelas negativo', () => {
    expect(lerParcelas('1', '-6')).toBeNull();
  });

  it('rejeita a Parcela atual maior que o total', () => {
    expect(lerParcelas('7', '6')).toBeNull();
  });

  it('rejeita a Parcela atual decimal com ponto', () => {
    expect(lerParcelas('1.5', '6')).toBeNull();
  });

  it('rejeita a Parcela atual decimal com vírgula', () => {
    expect(lerParcelas('2,5', '6')).toBeNull();
  });

  it('rejeita o total de Parcelas decimal', () => {
    expect(lerParcelas('2', '6,5')).toBeNull();
  });

  it('rejeita a Parcela atual vazia', () => {
    expect(lerParcelas('', '6')).toBeNull();
  });

  it('rejeita o total de Parcelas vazio', () => {
    expect(lerParcelas('1', '')).toBeNull();
  });

  it('rejeita notação científica', () => {
    expect(lerParcelas('1e1', '10')).toBeNull();
  });

  it('rejeita um total de Parcelas acima do máximo permitido', () => {
    expect(lerParcelas('1', '2147483648')).toBeNull();
  });

  it('rejeita texto que não é número', () => {
    expect(lerParcelas('abc', '6')).toBeNull();
  });
});

describe('totalParcelasCentavos', () => {
  it('soma o valor de todas as Parcelas', () => {
    expect(
      totalParcelasCentavos([
        { valorParcelaCentavos: 300 },
        { valorParcelaCentavos: 250 },
      ]),
    ).toBe(550);
  });

  it('devolve zero quando não há Parcelas', () => {
    expect(totalParcelasCentavos([])).toBe(0);
  });

  it('soma o caso real da planilha: 4150+1400+4989+8900+1794 = 21233', () => {
    expect(
      totalParcelasCentavos(
        [4150, 1400, 4989, 8900, 1794].map((valorParcelaCentavos) => ({
          valorParcelaCentavos,
        })),
      ),
    ).toBe(21233);
  });
});

describe('calcularResumo com Parcelas', () => {
  it('soma Assinaturas e Parcelas no Gasto no Cartão', () => {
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

  it('usa só as Parcelas no Gasto no Cartão quando não há Assinaturas', () => {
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

  it('mantém o Investimento positivo e a flag falsa quando só as Parcelas ficam abaixo do Teto', () => {
    expect(
      calcularResumo({
        ...mes,
        parcelas: [{ valorParcelaCentavos: 1000 }],
      }),
    ).toMatchObject({
      investimentoCentavos: 2500,
      tetoEstourado: false,
    });
  });

  it('zera o Investimento e mantém a flag falsa quando só as Parcelas igualam o Teto', () => {
    expect(
      calcularResumo({
        ...mes,
        parcelas: [
          { valorParcelaCentavos: 1750 },
          { valorParcelaCentavos: 1750 },
        ],
      }),
    ).toMatchObject({
      investimentoCentavos: 0,
      tetoEstourado: false,
    });
  });

  it('deixa o Investimento negativo e liga a flag quando só as Parcelas passam o Teto', () => {
    expect(
      calcularResumo({
        ...mes,
        parcelas: [
          { valorParcelaCentavos: 2000 },
          { valorParcelaCentavos: 1501 },
        ],
      }),
    ).toMatchObject({
      investimentoCentavos: -1,
      tetoEstourado: true,
    });
  });

  it('calcula o percentual do Teto utilizado só com as Parcelas', () => {
    expect(
      calcularResumo({
        ...mes,
        parcelas: [{ valorParcelaCentavos: 1750 }],
      }),
    ).toMatchObject({ percentualTetoUtilizado: 50 });
  });

  it('não altera o Disponível ao adicionar Parcelas', () => {
    const semParcelas = calcularResumo(mes);
    const comParcelas = calcularResumo({
      ...mes,
      parcelas: [
        { valorParcelaCentavos: 4150 },
        { valorParcelaCentavos: 1400 },
      ],
    });

    expect(comParcelas.disponivelCentavos).toBe(semParcelas.disponivelCentavos);
  });

  it('sinaliza estouro com Teto do Cartão zero causado só pelas Parcelas', () => {
    expect(
      calcularResumo({
        ...mes,
        percentualInvestimento: 0,
        parcelas: [{ valorParcelaCentavos: 1 }],
      }),
    ).toMatchObject({
      percentualTetoUtilizado: null,
      investimentoCentavos: -1,
      tetoEstourado: true,
    });
  });

  it('inclui as Parcelas no Gasto no Cartão, no Investimento e no alerta', () => {
    expect(
      calcularResumo({
        ...mes,
        assinaturas: [{ valorCentavos: 1000 }],
        parcelas: [
          { valorParcelaCentavos: 2000 },
          { valorParcelaCentavos: 550 },
        ],
      }),
    ).toMatchObject({
      gastoCartaoCentavos: 3550,
      investimentoCentavos: -50,
      tetoEstourado: true,
    });
  });

  it('reproduz o caso real das Parcelas da planilha: 4150+1400+4989+8900+1794 = 21233', () => {
    const resumo = calcularResumo({
      salarioCentavos: 349200,
      percentualDizimo: 5,
      percentualInvestimento: 35,
      parcelas: [4150, 1400, 4989, 8900, 1794].map((valorParcelaCentavos) => ({
        valorParcelaCentavos,
      })),
    });

    expect(resumo).toMatchObject({
      gastoCartaoCentavos: 21233,
      tetoCartaoCentavos: 122220,
      investimentoCentavos: 100987,
      tetoEstourado: false,
    });
  });
});
