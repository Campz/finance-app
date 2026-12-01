import { describe, expect, it } from 'vitest';

import { calcularPartesContaFixa, calcularResumo } from './index';

const salarioEPercentuais = {
  salarioCentavos: 349_200,
  percentualDizimo: 5,
  percentualInvestimento: 35,
};

describe('Contas Divididas e Acertos', () => {
  it('arredonda a parte do usuário e deixa o restante do centavo ímpar para a Pessoa', () => {
    const conta = {
      valorTotalCentavos: 4_291,
      percentualUsuario: 50,
      pessoaId: 'gabriel',
    };
    const { parteUsuarioCentavos, partePessoaCentavos } =
      calcularPartesContaFixa(conta);
    expect(parteUsuarioCentavos).toBe(2_146);
    expect(partePessoaCentavos).toBe(2_145);
    expect(parteUsuarioCentavos + partePessoaCentavos).toBe(
      conta.valorTotalCentavos,
    );

    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [conta],
    });
    expect(resumo.contasFixasCentavos).toBe(parteUsuarioCentavos);
    expect(resumo.acertos).toEqual([
      {
        pessoaId: 'gabriel',
        valorCentavos: partePessoaCentavos,
        recebido: false,
      },
    ]);
  });

  it('agrega por Pessoa, mantém a situação de cada uma e ignora situações sem Contas Divididas', () => {
    const resumo = calcularResumo({
      ...salarioEPercentuais,
      contasFixas: [
        { valorTotalCentavos: 101, percentualUsuario: 50, pessoaId: 'gabriel' },
        { valorTotalCentavos: 101, percentualUsuario: 50, pessoaId: 'gabriel' },
        { valorTotalCentavos: 101, percentualUsuario: 25, pessoaId: 'ana' },
        { valorTotalCentavos: 101, percentualUsuario: 100, pessoaId: null },
      ],
      acertos: [
        { pessoaId: 'gabriel', recebido: true },
        { pessoaId: 'bia', recebido: true },
      ],
    });

    expect(resumo.contasFixasCentavos).toBe(228);
    expect(resumo.acertos).toEqual([
      { pessoaId: 'gabriel', valorCentavos: 100, recebido: true },
      { pessoaId: 'ana', valorCentavos: 76, recebido: false },
    ]);
  });

  it('reproduz o teste-âncora da planilha completa', () => {
    const contasFixas = [
      { nome: 'Academia', valorTotalCentavos: 0, percentualUsuario: 100 },
      { nome: 'Claro', valorTotalCentavos: 4_290, percentualUsuario: 100 },
      {
        nome: 'Aluguel',
        valorTotalCentavos: 120_000,
        percentualUsuario: 50,
        pessoaId: 'gabriel',
      },
      {
        nome: 'Água',
        valorTotalCentavos: 5_000,
        percentualUsuario: 50,
        pessoaId: 'gabriel',
      },
      {
        nome: 'Luz',
        valorTotalCentavos: 17_710,
        percentualUsuario: 50,
        pessoaId: 'gabriel',
      },
      {
        nome: 'Internet',
        valorTotalCentavos: 10_360,
        percentualUsuario: 50,
        pessoaId: 'gabriel',
      },
    ];
    const assinaturas = [
      { nome: 'Netflix', valorCentavos: 2_590 },
      { nome: 'Google', valorCentavos: 1_000 },
      { nome: 'Spotify', valorCentavos: 700 },
      { nome: 'Crunchyroll', valorCentavos: 400 },
      { nome: 'ChatGPT', valorCentavos: 10_754 },
    ];
    const parcelas = [
      { nome: 'Carregador', valorParcelaCentavos: 4_150 },
      { nome: 'Passagem 2', valorParcelaCentavos: 1_400 },
      { nome: 'Dr Peanut', valorParcelaCentavos: 4_989 },
      { nome: 'Teclado', valorParcelaCentavos: 8_900 },
      { nome: 'Wepink', valorParcelaCentavos: 1_794 },
    ];

    expect(
      calcularResumo({
        ...salarioEPercentuais,
        contasFixas,
        assinaturas,
        parcelas,
      }),
    ).toMatchObject({
      dizimoCentavos: 17_460,
      tetoCartaoCentavos: 122_220,
      gastoCartaoCentavos: 36_677,
      investimentoCentavos: 85_543,
      contasFixasCentavos: 80_825,
      disponivelCentavos: 128_695,
      tetoEstourado: false,
      acertos: [
        { pessoaId: 'gabriel', valorCentavos: 76_535, recebido: false },
      ],
    });
  });
});
