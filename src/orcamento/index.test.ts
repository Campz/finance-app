import { describe, expect, it } from 'vitest';

import { calcularResumo } from './index';

describe('calcularResumo', () => {
  it('reproduz o caso-âncora da planilha: Salário de R$ 3.492,00, Dízimo 5% e Investimento 35%', () => {
    expect(
      calcularResumo({
        salarioCentavos: 349200,
        percentualDizimo: 5,
        percentualInvestimento: 35,
      }),
    ).toEqual({
      dizimoCentavos: 17460,
      tetoCartaoCentavos: 122220,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: 0,
      investimentoCentavos: 122220,
      tetoEstourado: false,
      disponivelCentavos: 209520,
    });
  });

  it('devolve tudo zerado quando o Salário é zero', () => {
    expect(
      calcularResumo({
        salarioCentavos: 0,
        percentualDizimo: 5,
        percentualInvestimento: 35,
      }),
    ).toEqual({
      dizimoCentavos: 0,
      tetoCartaoCentavos: 0,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: null,
      investimentoCentavos: 0,
      tetoEstourado: false,
      disponivelCentavos: 0,
    });
  });

  it('deixa o Salário inteiro disponível quando os percentuais são zero', () => {
    expect(
      calcularResumo({
        salarioCentavos: 349200,
        percentualDizimo: 0,
        percentualInvestimento: 0,
      }),
    ).toEqual({
      dizimoCentavos: 0,
      tetoCartaoCentavos: 0,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: null,
      investimentoCentavos: 0,
      tetoEstourado: false,
      disponivelCentavos: 349200,
    });
  });

  it('reserva o Salário inteiro no Dízimo quando o percentual é 100', () => {
    expect(
      calcularResumo({
        salarioCentavos: 349200,
        percentualDizimo: 100,
        percentualInvestimento: 0,
      }),
    ).toEqual({
      dizimoCentavos: 349200,
      tetoCartaoCentavos: 0,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: null,
      investimentoCentavos: 0,
      tetoEstourado: false,
      disponivelCentavos: 0,
    });
  });

  it('reserva o Salário inteiro no Teto do Cartão quando o percentual é 100', () => {
    expect(
      calcularResumo({
        salarioCentavos: 349200,
        percentualDizimo: 0,
        percentualInvestimento: 100,
      }),
    ).toEqual({
      dizimoCentavos: 0,
      tetoCartaoCentavos: 349200,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: 0,
      investimentoCentavos: 349200,
      tetoEstourado: false,
      disponivelCentavos: 0,
    });
  });

  it('deixa o Disponível negativo quando Dízimo e Investimento somam 200%', () => {
    expect(
      calcularResumo({
        salarioCentavos: 349200,
        percentualDizimo: 100,
        percentualInvestimento: 100,
      }),
    ).toEqual({
      dizimoCentavos: 349200,
      tetoCartaoCentavos: 349200,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: 0,
      investimentoCentavos: 349200,
      tetoEstourado: false,
      disponivelCentavos: -349200,
    });
  });

  it('aceita percentuais com casa decimal', () => {
    expect(
      calcularResumo({
        salarioCentavos: 349200,
        percentualDizimo: 5.5,
        percentualInvestimento: 35.25,
      }),
    ).toEqual({
      dizimoCentavos: 19206,
      tetoCartaoCentavos: 123093,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: 0,
      investimentoCentavos: 123093,
      tetoEstourado: false,
      disponivelCentavos: 206901,
    });
  });

  it('arredonda para cima quando o valor cai exatamente no meio centavo', () => {
    expect(
      calcularResumo({
        salarioCentavos: 125,
        percentualDizimo: 50,
        percentualInvestimento: 0,
      }),
    ).toEqual({
      dizimoCentavos: 63,
      tetoCartaoCentavos: 0,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: null,
      investimentoCentavos: 0,
      tetoEstourado: false,
      disponivelCentavos: 62,
    });
  });

  it('arredonda para baixo quando o valor fica abaixo do meio centavo', () => {
    expect(
      calcularResumo({
        salarioCentavos: 125,
        percentualDizimo: 25,
        percentualInvestimento: 0,
      }),
    ).toEqual({
      dizimoCentavos: 31,
      tetoCartaoCentavos: 0,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: null,
      investimentoCentavos: 0,
      tetoEstourado: false,
      disponivelCentavos: 94,
    });
  });

  it('arredonda Dízimo e Teto ao centavo antes de calcular o Disponível', () => {
    expect(
      calcularResumo({
        salarioCentavos: 2501,
        percentualDizimo: 5.5,
        percentualInvestimento: 35.25,
      }),
    ).toEqual({
      dizimoCentavos: 138,
      tetoCartaoCentavos: 882,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: 0,
      investimentoCentavos: 882,
      tetoEstourado: false,
      disponivelCentavos: 1481,
    });
  });

  it('deixa o Disponível negativo quando os percentuais somam mais de 100%', () => {
    expect(
      calcularResumo({
        salarioCentavos: 349200,
        percentualDizimo: 60,
        percentualInvestimento: 60,
      }),
    ).toEqual({
      dizimoCentavos: 209520,
      tetoCartaoCentavos: 209520,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: 0,
      investimentoCentavos: 209520,
      tetoEstourado: false,
      disponivelCentavos: -69840,
    });
  });

  it('devolve apenas inteiros em centavos', () => {
    const resumo = calcularResumo({
      salarioCentavos: 12345,
      percentualDizimo: 33.33,
      percentualInvestimento: 66.67,
    });

    expect(Number.isInteger(resumo.dizimoCentavos)).toBe(true);
    expect(Number.isInteger(resumo.tetoCartaoCentavos)).toBe(true);
    expect(Number.isInteger(resumo.disponivelCentavos)).toBe(true);
  });

  it('calcula com o Salário máximo aceito pelo app', () => {
    expect(
      calcularResumo({
        salarioCentavos: 2147483647,
        percentualDizimo: 5,
        percentualInvestimento: 35,
      }),
    ).toEqual({
      dizimoCentavos: 107374182,
      tetoCartaoCentavos: 751619276,
      contasFixasCentavos: 0,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: 0,
      investimentoCentavos: 751619276,
      tetoEstourado: false,
      disponivelCentavos: 1288490189,
    });
  });
});
