import { describe, expect, it } from 'vitest';

import { calcularResumo } from './index';

const salarioEPercentuais = {
  salarioCentavos: 349200,
  percentualDizimo: 5,
  percentualInvestimento: 35,
};

describe('calcularResumo com Contas Fixas', () => {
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

  it('desconta do Disponível a parte do usuário arredondada em cada Conta Fixa', () => {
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

  it('deixa o Disponível negativo quando as despesas superam o Salário', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [{ valorTotalCentavos: 210000, percentualUsuario: 100 }],
    });

    expect(resumo.disponivelCentavos).toBe(-480);
  });
});
