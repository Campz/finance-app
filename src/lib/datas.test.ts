import { describe, expect, it } from 'vitest';

import { formatarMes, formatarMesCurto } from './datas';

describe('formatarMes', () => {
  it('escreve o nome do mês por extenso', () => {
    expect(formatarMes(2026, 12)).toBe('Dezembro de 2026');
    expect(formatarMes(2027, 1)).toBe('Janeiro de 2027');
    expect(formatarMes(2027, 3)).toBe('Março de 2027');
  });

  it('tem forma curta para listas', () => {
    expect(formatarMesCurto(2026, 12)).toBe('dez/2026');
    expect(formatarMesCurto(2027, 3)).toBe('mar/2027');
  });

  it('recusa mês fora de 1–12', () => {
    expect(() => formatarMes(2026, 0)).toThrow(RangeError);
    expect(() => formatarMes(2026, 13)).toThrow(RangeError);
  });
});
