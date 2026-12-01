import { describe, expect, it } from 'vitest';

import {
  formatarBRL,
  formatarCentavosParaEntrada,
  formatarPercentual,
  percentualParaTextoEntrada,
  sanitizarEntradaPercentual,
  textoParaCentavos,
  textoParaPercentual,
} from './dinheiro';

// Os textos esperados usam espaço comum para legibilidade; o formatador usa NBSP.
const semNbsp = (texto: string) => texto.replace(/ /g, ' ');

describe('formatarBRL', () => {
  it.each([
    [123456, 'R$ 1.234,56'],
    [349200, 'R$ 3.492,00'],
    [5, 'R$ 0,05'],
    [0, 'R$ 0,00'],
    [-0, 'R$ 0,00'],
    [-1234, '-R$ 12,34'],
    [-99999999999, '-R$ 999.999.999,99'],
    [2147483647, 'R$ 21.474.836,47'],
    [-2147483647, '-R$ 21.474.836,47'],
    [99999999999, 'R$ 999.999.999,99'],
  ])('%i centavos → %s', (centavos, esperado) => {
    expect(semNbsp(formatarBRL(centavos))).toBe(esperado);
  });

  it('separa símbolo e número com espaço não separável', () => {
    expect(formatarBRL(100)).toBe('R$ 1,00');
  });

  it('recusa valores que não são centavos inteiros', () => {
    expect(() => formatarBRL(12.5)).toThrow(RangeError);
    expect(() => formatarBRL(Number.NaN)).toThrow(RangeError);
  });
});

describe('formatarCentavosParaEntrada', () => {
  it.each([
    [0, '0,00'],
    [5, '0,05'],
    [350, '3,50'],
    [349200, '3.492,00'],
    [-1234, '12,34'],
    [2147483647, '21.474.836,47'],
    [99999999999, '999.999.999,99'],
  ])('%i → %s', (centavos, esperado) => {
    expect(formatarCentavosParaEntrada(centavos)).toBe(esperado);
  });
});

describe('textoParaCentavos', () => {
  it.each([
    ['', 0],
    ['   ', 0],
    ['0,00', 0],
    ['000', 0],
    ['0,003', 3],
    ['0,05', 5],
    ['0,50', 50],
    ['3.492,00', 349200],
    ['3492,005', 3492005],
    ['1.234,5', 12345],
    ['1.234.567,89', 123456789],
    ['R$ 12,34', 1234],
    ['R$', 0],
    [',', 0],
    ['-12,34', 1234],
    ['-R$ 1.234,56', 123456],
    ['R$ 21.474.836,47', 2147483647],
    ['abc', 0],
  ])('%j → %i', (texto, esperado) => {
    expect(textoParaCentavos(texto)).toBe(esperado);
  });

  it.each([0, 5, 50, 123456, 2147483647, 99999999999])(
    'faz a ida e volta de %i centavos sem perder valor',
    (centavos) => {
      expect(textoParaCentavos(formatarCentavosParaEntrada(centavos))).toBe(
        centavos,
      );
    },
  );

  it('simula a digitação: cada dígito entra pela direita', () => {
    let centavos = 0;
    for (const digito of '349200') {
      centavos = textoParaCentavos(
        formatarCentavosParaEntrada(centavos) + digito,
      );
    }
    expect(centavos).toBe(349200);
  });

  it('apagar o último caractere remove o último dígito', () => {
    expect(textoParaCentavos('3.492,0')).toBe(34920);
  });

  it('ignora dígitos além do limite', () => {
    expect(textoParaCentavos('999.999.999,999')).toBe(99999999999);
  });
});

describe('percentuais', () => {
  it.each([
    [0, '0%'],
    [35, '35%'],
    [5, '5%'],
    [0.05, '0,05%'],
    [5.5, '5,5%'],
    [12.75, '12,75%'],
    [99.99, '99,99%'],
    [100, '100%'],
  ])('formatarPercentual(%d) → %s', (valor, esperado) => {
    expect(formatarPercentual(valor)).toBe(esperado);
  });

  it.each([
    [0, '0'],
    [0.05, '0,05'],
    [0.5, '0,5'],
    [5.5, '5,5'],
    [35, '35'],
    [99.99, '99,99'],
    [100, '100'],
  ])('percentualParaTextoEntrada(%d) → %s', (valor, esperado) => {
    expect(percentualParaTextoEntrada(valor)).toBe(esperado);
  });

  it.each([0, 0.5, 5.5, 12.75, 99.99, 100])(
    'faz a ida e volta de %d%% sem perder valor',
    (valor) => {
      expect(textoParaPercentual(percentualParaTextoEntrada(valor))).toBe(
        valor,
      );
    },
  );

  it.each([
    ['', ''],
    ['35', '35'],
    [' 35 ', '35'],
    ['35%', '35'],
    ['5.5', '5,5'],
    ['0,5', '0,5'],
    ['12,345', '12,34'],
    ['12.34.56', '12,34'],
    ['1000', '100'],
    ['999', '999'],
    ['abc5', '5'],
    ['1,2,3', '1,23'],
    [',5', ',5'],
    [',', ','],
  ])('sanitizarEntradaPercentual(%j) → %j', (texto, esperado) => {
    expect(sanitizarEntradaPercentual(texto)).toBe(esperado);
  });

  it.each([
    ['0', 0],
    ['0,00', 0],
    ['35', 35],
    ['5,5', 5.5],
    ['10.5', 10.5],
    ['10,50', 10.5],
    ['12,75%', 12.75],
    ['5 %', 5],
    ['100', 100],
    ['100,00', 100],
    [',5', 0.5],
    ['', null],
    ['   ', null],
    [',', null],
    ['%', null],
    ['101', null],
    ['100,01', null],
    ['999', null],
    ['5,555', null],
    ['-5', null],
    ['abc', null],
  ])('textoParaPercentual(%j) → %j', (texto, esperado) => {
    expect(textoParaPercentual(texto)).toBe(esperado);
  });
});
