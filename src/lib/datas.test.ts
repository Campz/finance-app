import { describe, expect, it } from 'vitest';

import { formatarMes, formatarMesCurto } from './datas';

describe('formatarMes', () => {
  it.each([
    [2026, 1, 'Janeiro de 2026'],
    [2026, 2, 'Fevereiro de 2026'],
    [2026, 3, 'Março de 2026'],
    [2026, 4, 'Abril de 2026'],
    [2026, 5, 'Maio de 2026'],
    [2026, 6, 'Junho de 2026'],
    [2026, 7, 'Julho de 2026'],
    [2026, 8, 'Agosto de 2026'],
    [2026, 9, 'Setembro de 2026'],
    [2026, 10, 'Outubro de 2026'],
    [2026, 11, 'Novembro de 2026'],
    [2026, 12, 'Dezembro de 2026'],
  ])('%i/%i → %s', (ano, mes, esperado) => {
    expect(formatarMes(ano, mes)).toBe(esperado);
  });

  it('atravessa a virada de ano de dezembro para janeiro', () => {
    expect(formatarMes(2026, 12)).toBe('Dezembro de 2026');
    expect(formatarMes(2027, 1)).toBe('Janeiro de 2027');
  });

  it('escreve anos com mais de quatro dígitos', () => {
    expect(formatarMes(10000, 1)).toBe('Janeiro de 10000');
  });

  it.each([0, 13, -1, 1.5, Number.NaN])(
    'recusa o mês %s fora de 1–12',
    (mes) => {
      expect(() => formatarMes(2026, mes)).toThrow(RangeError);
    },
  );
});

describe('formatarMesCurto', () => {
  it.each([
    [2026, 1, 'jan/2026'],
    [2026, 2, 'fev/2026'],
    [2026, 3, 'mar/2026'],
    [2026, 4, 'abr/2026'],
    [2026, 5, 'mai/2026'],
    [2026, 6, 'jun/2026'],
    [2026, 7, 'jul/2026'],
    [2026, 8, 'ago/2026'],
    [2026, 9, 'set/2026'],
    [2026, 10, 'out/2026'],
    [2026, 11, 'nov/2026'],
    [2026, 12, 'dez/2026'],
  ])('%i/%i → %s', (ano, mes, esperado) => {
    expect(formatarMesCurto(ano, mes)).toBe(esperado);
  });

  it('atravessa a virada de ano de dezembro para janeiro', () => {
    expect(formatarMesCurto(2026, 12)).toBe('dez/2026');
    expect(formatarMesCurto(2027, 1)).toBe('jan/2027');
  });

  it.each([0, 13, -1, 1.5, Number.NaN])(
    'recusa o mês %s fora de 1–12',
    (mes) => {
      expect(() => formatarMesCurto(2026, mes)).toThrow(RangeError);
    },
  );
});
