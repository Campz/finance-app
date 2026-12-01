import { describe, expect, it } from 'vitest';

import { calcularResumo } from './index';

const salarioEPercentuais = {
  salarioCentavos: 349200,
  percentualDizimo: 5,
  percentualInvestimento: 35,
};

describe('calcularResumo com Contas Fixas', () => {
  it('soma zero quando a lista de Contas Fixas está vazia', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [],
    });

    expect(resumo.contasFixasCentavos).toBe(0);
    expect(resumo.disponivelCentavos).toBe(209520);
  });

  it('trata a ausência do campo de Contas Fixas como lista vazia', () => {
    expect(calcularResumo(salarioEPercentuais)).toEqual(
      calcularResumo({ ...salarioEPercentuais, contasFixas: [] }),
    );
  });

  it('desconta a única Conta Fixa do usuário do Disponível', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [{ valorTotalCentavos: 4290, percentualUsuario: 100 }],
    });

    expect(resumo.contasFixasCentavos).toBe(4290);
    expect(resumo.disponivelCentavos).toBe(205230);
  });

  it('soma várias Contas Fixas do usuário', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [
        { valorTotalCentavos: 4290, percentualUsuario: 100 },
        { valorTotalCentavos: 15000, percentualUsuario: 100 },
        { valorTotalCentavos: 1200, percentualUsuario: 100 },
      ],
    });

    expect(resumo.contasFixasCentavos).toBe(20490);
    expect(resumo.disponivelCentavos).toBe(189030);
  });

  it('mantém o total em zero quando a única Conta Fixa tem valor 0', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [{ valorTotalCentavos: 0, percentualUsuario: 100 }],
    });

    expect(resumo.contasFixasCentavos).toBe(0);
    expect(resumo.disponivelCentavos).toBe(209520);
  });

  it('soma Contas Fixas incluindo um item de valor zero', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [
        { valorTotalCentavos: 0, percentualUsuario: 100 },
        { valorTotalCentavos: 4290, percentualUsuario: 100 },
      ],
    });

    expect(resumo.contasFixasCentavos).toBe(4290);
  });

  it('não arredonda a parte do usuário quando o percentual é 100', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [{ valorTotalCentavos: 4291, percentualUsuario: 100 }],
    });

    expect(resumo.contasFixasCentavos).toBe(4291);
  });

  it('arredonda para cima a parte do usuário em 50%', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [{ valorTotalCentavos: 4291, percentualUsuario: 50 }],
    });

    expect(resumo.contasFixasCentavos).toBe(2146);
    expect(resumo.disponivelCentavos).toBe(207374);
  });

  it('arredonda a parte do usuário em 33,33% ao centavo', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [{ valorTotalCentavos: 12345, percentualUsuario: 33.33 }],
    });

    expect(resumo.contasFixasCentavos).toBe(4115);
    expect(resumo.disponivelCentavos).toBe(205405);
  });

  it('arredonda a parte do usuário de cada Conta Fixa separadamente', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [
        { valorTotalCentavos: 120001, percentualUsuario: 50 },
        { valorTotalCentavos: 4291, percentualUsuario: 50 },
      ],
    });

    expect(resumo.contasFixasCentavos).toBe(62147);
    expect(resumo.disponivelCentavos).toBe(147373);
  });

  it('calcula o Disponível como Salário menos Contas Fixas, Teto do Cartão e Dízimo', () => {
    const resumo = calcularResumo({
      salarioCentavos: 500000,
      percentualDizimo: 5,
      percentualInvestimento: 35,
      contasFixas: [{ valorTotalCentavos: 4290, percentualUsuario: 100 }],
    });

    expect(resumo).toEqual({
      dizimoCentavos: 25000,
      tetoCartaoCentavos: 175000,
      contasFixasCentavos: 4290,
      gastoCartaoCentavos: 0,
      percentualTetoUtilizado: 0,
      investimentoCentavos: 175000,
      tetoEstourado: false,
      disponivelCentavos: 295710,
    });
  });

  it('deixa o Disponível negativo quando as Contas Fixas excedem o Salário', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [{ valorTotalCentavos: 210000, percentualUsuario: 100 }],
    });

    expect(resumo.disponivelCentavos).toBe(-480);
  });

  it('devolve todos os resultados em centavos inteiros com percentuais fracionados', () => {
    const resumo = calcularResumo({
      salarioCentavos: 12345,
      percentualDizimo: 33.33,
      percentualInvestimento: 66.67,
      contasFixas: [
        { valorTotalCentavos: 12345, percentualUsuario: 33.33 },
        { valorTotalCentavos: 4291, percentualUsuario: 50 },
      ],
    });

    expect(Number.isInteger(resumo.dizimoCentavos)).toBe(true);
    expect(Number.isInteger(resumo.tetoCartaoCentavos)).toBe(true);
    expect(Number.isInteger(resumo.contasFixasCentavos)).toBe(true);
    expect(Number.isInteger(resumo.disponivelCentavos)).toBe(true);
  });
});
