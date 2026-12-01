import { describe, expect, it } from 'vitest';

import { calcularResumo, lerParcelas } from './index';

describe('lerParcelas', () => {
  it.each([
    ['1', '1', 1, 1],
    ['2', '6', 2, 6],
    ['6', '6', 6, 6],
    [' 02 ', '6', 2, 6],
    ['2147483647', '2147483647', 2147483647, 2147483647],
  ])('aceita %s/%s', (atual, total, parcelaAtual, totalParcelas) => {
    expect(lerParcelas(atual, total)).toEqual({ parcelaAtual, totalParcelas });
  });

  it.each([
    ['', '6'],
    ['1', ''],
    ['0', '6'],
    ['-1', '6'],
    ['7', '6'],
    ['1', '0'],
    ['1.5', '6'],
    ['2', '6,5'],
    ['1e1', '10'],
    ['1', '2147483648'],
  ])('rejeita %s/%s', (atual, total) => {
    expect(lerParcelas(atual, total)).toBeNull();
  });
});

it('inclui as Parcelas no Gasto no Cartão, no Investimento e no alerta', () => {
  expect(
    calcularResumo({
      salarioCentavos: 10000,
      percentualDizimo: 5,
      percentualInvestimento: 35,
      assinaturas: [{ valorCentavos: 1000 }],
      parcelas: [{ valorParcelaCentavos: 2000 }, { valorParcelaCentavos: 550 }],
    }),
  ).toMatchObject({
    gastoCartaoCentavos: 3550,
    investimentoCentavos: -50,
    tetoEstourado: true,
  });
});
