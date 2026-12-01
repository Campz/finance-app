import { describe, expect, it } from 'vitest';

import { calcularPartesContaFixa, calcularResumo } from './index';

const salarioEPercentuais = {
  salarioCentavos: 349_200,
  percentualDizimo: 5,
  percentualInvestimento: 35,
};

describe('calcularPartesContaFixa', () => {
  it.each([
    { valorTotalCentavos: 101, percentualUsuario: 0, parteUsuarioCentavos: 0 },
    { valorTotalCentavos: 101, percentualUsuario: 1, parteUsuarioCentavos: 1 },
    {
      valorTotalCentavos: 4_291,
      percentualUsuario: 33.33,
      parteUsuarioCentavos: 1_430,
    },
    {
      valorTotalCentavos: 4_291,
      percentualUsuario: 50,
      parteUsuarioCentavos: 2_146,
    },
    {
      valorTotalCentavos: 4_291,
      percentualUsuario: 66.67,
      parteUsuarioCentavos: 2_861,
    },
    {
      valorTotalCentavos: 4_291,
      percentualUsuario: 99,
      parteUsuarioCentavos: 4_248,
    },
    {
      valorTotalCentavos: 4_291,
      percentualUsuario: 100,
      parteUsuarioCentavos: 4_291,
    },
    {
      valorTotalCentavos: 12_345,
      percentualUsuario: 33.33,
      parteUsuarioCentavos: 4_115,
    },
    {
      valorTotalCentavos: 12_345,
      percentualUsuario: 66.67,
      parteUsuarioCentavos: 8_230,
    },
    { valorTotalCentavos: 1, percentualUsuario: 50, parteUsuarioCentavos: 1 },
    { valorTotalCentavos: 3, percentualUsuario: 50, parteUsuarioCentavos: 2 },
    { valorTotalCentavos: 999, percentualUsuario: 1, parteUsuarioCentavos: 10 },
    {
      valorTotalCentavos: 999,
      percentualUsuario: 99,
      parteUsuarioCentavos: 989,
    },
  ])(
    'fecha o total de $valorTotalCentavos centavos com $percentualUsuario% do usuário',
    ({ valorTotalCentavos, percentualUsuario, parteUsuarioCentavos }) => {
      const partes = calcularPartesContaFixa({
        valorTotalCentavos,
        percentualUsuario,
      });

      expect(partes.parteUsuarioCentavos).toBe(parteUsuarioCentavos);
      expect(partes.partePessoaCentavos).toBe(
        valorTotalCentavos - parteUsuarioCentavos,
      );
      expect(partes.parteUsuarioCentavos + partes.partePessoaCentavos).toBe(
        valorTotalCentavos,
      );
      expect(Number.isInteger(partes.parteUsuarioCentavos)).toBe(true);
      expect(Number.isInteger(partes.partePessoaCentavos)).toBe(true);
    },
  );
});

describe('Acertos no resumo', () => {
  it('não cria Acerto quando a Conta Fixa não tem Pessoa', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [
        { valorTotalCentavos: 4_291, percentualUsuario: 50, pessoaId: null },
      ],
    });

    expect(resumo.contasFixasCentavos).toBe(2_146);
    expect(resumo.acertos).toBeUndefined();
  });

  it('não cria Acerto para Pessoa sem Contas Divididas no Mês', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [
        { valorTotalCentavos: 4_291, percentualUsuario: 50, pessoaId: 'ana' },
      ],
      acertos: [{ pessoaId: 'gabriel', recebido: true }],
    });

    expect(resumo.acertos).toEqual([
      { pessoaId: 'ana', valorCentavos: 2_145, recebido: false },
    ]);
  });

  it('reflete a flag recebido de cada Pessoa', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [
        { valorTotalCentavos: 4_291, percentualUsuario: 50, pessoaId: 'ana' },
        {
          valorTotalCentavos: 10_101,
          percentualUsuario: 50,
          pessoaId: 'gabriel',
        },
      ],
      acertos: [
        { pessoaId: 'ana', recebido: true },
        { pessoaId: 'gabriel', recebido: false },
      ],
    });

    expect(resumo.acertos).toEqual([
      { pessoaId: 'ana', valorCentavos: 2_145, recebido: true },
      { pessoaId: 'gabriel', valorCentavos: 5_050, recebido: false },
    ]);
  });

  it('não deixa o Disponível depender da situação do Acerto', () => {
    const contaDividida = {
      valorTotalCentavos: 4_291,
      percentualUsuario: 50,
      pessoaId: 'gabriel',
    };

    const semAcerto = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [contaDividida],
    });
    const pendente = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [contaDividida],
      acertos: [{ pessoaId: 'gabriel', recebido: false }],
    });
    const recebido = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [contaDividida],
      acertos: [{ pessoaId: 'gabriel', recebido: true }],
    });

    expect(semAcerto.disponivelCentavos).toBe(207_374);
    expect(pendente.disponivelCentavos).toBe(207_374);
    expect(recebido.disponivelCentavos).toBe(207_374);
  });

  it('mantém a ordem de primeira aparição das Pessoas nos Acertos', () => {
    const entrada = {
      ...salarioEPercentuais,
      contasFixas: [
        { valorTotalCentavos: 1_000, percentualUsuario: 50, pessoaId: 'ana' },
        {
          valorTotalCentavos: 2_000,
          percentualUsuario: 50,
          pessoaId: 'gabriel',
        },
        { valorTotalCentavos: 3_000, percentualUsuario: 50, pessoaId: 'ana' },
      ],
    };

    const primeiraChamada = calcularResumo(entrada);
    const segundaChamada = calcularResumo(entrada);

    expect(primeiraChamada.acertos?.map(({ pessoaId }) => pessoaId)).toEqual([
      'ana',
      'gabriel',
    ]);
    expect(segundaChamada.acertos).toEqual(primeiraChamada.acertos);
  });
});
