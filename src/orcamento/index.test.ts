import { describe, expect, it } from 'vitest';

import { calcularResumo } from './index';

describe('calcularResumo', () => {
  it.each([
    [349200, 5, 35, 17460, 122220, 209520],
    [2501, 5.5, 35.25, 138, 882, 1481],
    [125, 50, 1.2, 63, 2, 60],
  ])(
    'para %i centavos com Dízimo de %s%% e Investimento de %s%%, arredonda cada valor antes de calcular o Disponível',
    (
      salarioCentavos,
      percentualDizimo,
      percentualInvestimento,
      dizimoCentavos,
      tetoCartaoCentavos,
      disponivelCentavos,
    ) => {
      expect(
        calcularResumo({
          salarioCentavos,
          percentualDizimo,
          percentualInvestimento,
        }),
      ).toEqual({
        dizimoCentavos,
        tetoCartaoCentavos,
        disponivelCentavos,
      });
    },
  );
});
