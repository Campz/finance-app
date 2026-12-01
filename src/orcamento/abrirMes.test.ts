import { describe, expect, it } from 'vitest';

import {
  abrirMes,
  calcularResumo,
  totalAssinaturas,
  totalParcelasCentavos,
  type MesComItens,
} from './index';

const atual = {
  id: 'dez-2026',
  ano: 2026,
  mes: 12,
  salarioCentavos: 349_200,
  percentualDizimo: 5.25,
  percentualInvestimento: 35.75,
  contasFixas: [
    {
      id: 'aluguel',
      nome: 'Aluguel',
      valorTotalCentavos: 120_000,
      percentualUsuario: 45.5,
      pessoaId: 'gabriel',
      paga: true,
      ordem: 3,
    },
    {
      id: 'academia',
      nome: 'Academia',
      valorTotalCentavos: 0,
      percentualUsuario: 100,
      pessoaId: null,
      paga: true,
      ordem: 8,
    },
  ],
  assinaturas: [
    { id: 'netflix', nome: 'Netflix', valorCentavos: 2590, ordem: 2 },
    { id: 'spotify', nome: 'Spotify', valorCentavos: 700, ordem: 5 },
  ],
  parcelas: [
    {
      id: 'a',
      nome: 'Carregador',
      valorParcelaCentavos: 4150,
      parcelaAtual: 5,
      totalParcelas: 6,
      ordem: 2,
    },
    {
      id: 'b',
      nome: 'Teclado',
      valorParcelaCentavos: 8900,
      parcelaAtual: 6,
      totalParcelas: 6,
      ordem: 4,
    },
    {
      id: 'c',
      nome: 'Passagem',
      valorParcelaCentavos: 1400,
      parcelaAtual: 3,
      totalParcelas: 10,
      ordem: 7,
    },
  ],
  acertos: [{ pessoaId: 'gabriel', recebido: true }],
} satisfies MesComItens;

const planilha = {
  id: 'dez-2026',
  ano: 2026,
  mes: 12,
  salarioCentavos: 349_200,
  percentualDizimo: 5,
  percentualInvestimento: 35,
  contasFixas: [
    {
      id: 'academia',
      nome: 'Academia',
      valorTotalCentavos: 0,
      percentualUsuario: 100,
      pessoaId: null,
      paga: false,
      ordem: 1,
    },
    {
      id: 'claro',
      nome: 'Claro',
      valorTotalCentavos: 4290,
      percentualUsuario: 100,
      pessoaId: null,
      paga: false,
      ordem: 2,
    },
    {
      id: 'aluguel',
      nome: 'Aluguel',
      valorTotalCentavos: 120_000,
      percentualUsuario: 50,
      pessoaId: 'gabriel',
      paga: true,
      ordem: 3,
    },
    {
      id: 'agua',
      nome: 'Água',
      valorTotalCentavos: 5000,
      percentualUsuario: 50,
      pessoaId: 'gabriel',
      paga: true,
      ordem: 4,
    },
    {
      id: 'luz',
      nome: 'Luz',
      valorTotalCentavos: 17_710,
      percentualUsuario: 50,
      pessoaId: 'gabriel',
      paga: true,
      ordem: 5,
    },
    {
      id: 'internet',
      nome: 'Internet',
      valorTotalCentavos: 10_360,
      percentualUsuario: 50,
      pessoaId: 'gabriel',
      paga: false,
      ordem: 6,
    },
  ],
  assinaturas: [
    { id: 'netflix', nome: 'Netflix', valorCentavos: 2590, ordem: 1 },
    { id: 'google', nome: 'Google', valorCentavos: 1000, ordem: 2 },
    { id: 'spotify', nome: 'Spotify', valorCentavos: 700, ordem: 3 },
    { id: 'crunchyroll', nome: 'Crunchyroll', valorCentavos: 400, ordem: 4 },
    { id: 'chatgpt', nome: 'ChatGPT', valorCentavos: 10_754, ordem: 5 },
  ],
  parcelas: [
    {
      id: 'carregador',
      nome: 'Carregador',
      valorParcelaCentavos: 4150,
      parcelaAtual: 5,
      totalParcelas: 6,
      ordem: 1,
    },
    {
      id: 'passagem',
      nome: 'Passagem 2',
      valorParcelaCentavos: 1400,
      parcelaAtual: 3,
      totalParcelas: 10,
      ordem: 2,
    },
    {
      id: 'dr-peanut',
      nome: 'Dr Peanut',
      valorParcelaCentavos: 4989,
      parcelaAtual: 6,
      totalParcelas: 6,
      ordem: 3,
    },
    {
      id: 'teclado',
      nome: 'Teclado',
      valorParcelaCentavos: 8900,
      parcelaAtual: 1,
      totalParcelas: 12,
      ordem: 4,
    },
    {
      id: 'wepink',
      nome: 'Wepink',
      valorParcelaCentavos: 1794,
      parcelaAtual: 5,
      totalParcelas: 5,
      ordem: 5,
    },
  ],
  acertos: [{ pessoaId: 'gabriel', recebido: true }],
} satisfies MesComItens;

describe('abrirMes', () => {
  it('avança de janeiro para fevereiro no mesmo ano', () => {
    expect(abrirMes({ ...atual, mes: 1 })).toMatchObject({
      ano: 2026,
      mes: 2,
    });
  });

  it('avança de novembro para dezembro no mesmo ano', () => {
    expect(abrirMes({ ...atual, mes: 11 })).toMatchObject({
      ano: 2026,
      mes: 12,
    });
  });

  it('passa de dezembro para janeiro do ano seguinte', () => {
    const proximo = abrirMes(atual);
    expect(proximo).toMatchObject({ ano: 2027, mes: 1 });
    expect(proximo).not.toHaveProperty('id');
  });

  it('copia o Salário e os percentuais', () => {
    expect(abrirMes(atual)).toMatchObject({
      salarioCentavos: 349_200,
      percentualDizimo: 5.25,
      percentualInvestimento: 35.75,
    });
  });

  it('copia as Contas Fixas com a divisão preservada e todas não pagas', () => {
    expect(abrirMes(atual).contasFixas).toEqual([
      {
        nome: 'Aluguel',
        valorTotalCentavos: 120_000,
        percentualUsuario: 45.5,
        pessoaId: 'gabriel',
        paga: false,
        ordem: 3,
      },
      {
        nome: 'Academia',
        valorTotalCentavos: 0,
        percentualUsuario: 100,
        pessoaId: null,
        paga: false,
        ordem: 8,
      },
    ]);
  });

  it('copia as Assinaturas preservando valores e ordem', () => {
    expect(abrirMes(atual).assinaturas).toEqual([
      { nome: 'Netflix', valorCentavos: 2590, ordem: 2 },
      { nome: 'Spotify', valorCentavos: 700, ordem: 5 },
    ]);
  });

  it('avança a Parcela de 5/6 para 6/6', () => {
    expect(abrirMes(atual).parcelas[0]).toEqual({
      nome: 'Carregador',
      valorParcelaCentavos: 4150,
      parcelaAtual: 6,
      totalParcelas: 6,
      ordem: 2,
    });
  });

  it('descarta a Compra Parcelada que estava em 6/6', () => {
    const nomes = abrirMes(atual).parcelas.map(({ nome }) => nome);
    expect(nomes).not.toContain('Teclado');
  });

  it('descarta a Compra Parcelada que estava em 1/1', () => {
    const proximo = abrirMes({
      ...atual,
      parcelas: [
        {
          id: 'wepink',
          nome: 'Wepink',
          valorParcelaCentavos: 1794,
          parcelaAtual: 1,
          totalParcelas: 1,
          ordem: 1,
        },
      ],
    });
    expect(proximo.parcelas).toEqual([]);
  });

  it('avança a Parcela de 1/12 para 2/12', () => {
    const proximo = abrirMes({
      ...atual,
      parcelas: [
        {
          id: 'teclado',
          nome: 'Teclado',
          valorParcelaCentavos: 8900,
          parcelaAtual: 1,
          totalParcelas: 12,
          ordem: 1,
        },
      ],
    });
    expect(proximo.parcelas).toEqual([
      {
        nome: 'Teclado',
        valorParcelaCentavos: 8900,
        parcelaAtual: 2,
        totalParcelas: 12,
        ordem: 1,
      },
    ]);
  });

  it('preserva a ordem das Parcelas ao avançar e descartar', () => {
    expect(abrirMes(atual).parcelas.map(({ nome }) => nome)).toEqual([
      'Carregador',
      'Passagem',
    ]);
  });

  it('abre o Mês com as listas vazias quando a origem não tem itens', () => {
    expect(
      abrirMes({
        ...atual,
        contasFixas: [],
        assinaturas: [],
        parcelas: [],
        acertos: undefined,
      }),
    ).toMatchObject({
      contasFixas: [],
      assinaturas: [],
      parcelas: [],
      acertos: [],
    });
  });

  it('zera os Acertos e os deixa pendentes no novo Mês', () => {
    const proximo = abrirMes(atual);
    expect(proximo.acertos).toEqual([]);
    expect(calcularResumo(proximo).acertos).toEqual([
      { pessoaId: 'gabriel', valorCentavos: 65_400, recebido: false },
    ]);
  });

  it('não altera o Mês de origem', () => {
    const origem = structuredClone(atual);
    abrirMes(origem);
    expect(origem).toEqual(atual);
  });

  it('cria cópias independentes: editar o novo Mês não altera o de origem', () => {
    const origem = structuredClone(atual);
    const proximo = abrirMes(origem);

    proximo.contasFixas[0].valorTotalCentavos = 1;
    proximo.assinaturas[0].valorCentavos = 2;
    proximo.parcelas[0].valorParcelaCentavos = 3;

    expect(origem).toEqual(atual);
  });

  it('cria cópias independentes: editar o Mês de origem não altera o novo', () => {
    const origem = structuredClone(atual);
    const proximo = abrirMes(origem);
    const antesDeEditarOrigem = structuredClone(proximo);

    origem.contasFixas[1].valorTotalCentavos = 1;
    origem.assinaturas[1].valorCentavos = 2;
    origem.parcelas[2].valorParcelaCentavos = 3;

    expect(proximo).toEqual(antesDeEditarOrigem);
  });

  it('mantém Contas Fixas e Assinaturas e reduz o Gasto no Cartão apenas pelas Parcelas descartadas', () => {
    const anterior = calcularResumo(planilha);
    const proximo = abrirMes(planilha);
    const seguinte = calcularResumo(proximo);

    expect(anterior).toMatchObject({
      contasFixasCentavos: 80_825,
      gastoCartaoCentavos: 36_677,
    });

    // Assinaturas e Contas Fixas continuam iguais; só as Parcelas mudam.
    expect(seguinte.contasFixasCentavos).toBe(anterior.contasFixasCentavos);
    expect(totalAssinaturas(proximo.assinaturas)).toBe(
      totalAssinaturas(planilha.assinaturas),
    );
    expect(seguinte.gastoCartaoCentavos).toBe(
      anterior.gastoCartaoCentavos - 4989 - 1794,
    );
    expect(totalParcelasCentavos(proximo.parcelas)).toBe(
      totalParcelasCentavos(planilha.parcelas) - 4989 - 1794,
    );
    expect(seguinte.investimentoCentavos).toBe(
      anterior.investimentoCentavos + 4989 + 1794,
    );
    expect(seguinte.disponivelCentavos).toBe(anterior.disponivelCentavos);
    expect(seguinte.acertos).toEqual([
      { pessoaId: 'gabriel', valorCentavos: 76_535, recebido: false },
    ]);
  });
});
