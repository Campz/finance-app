import { describe, expect, it } from 'vitest';

import { abrirMes, calcularResumo, type MesComItens } from './index';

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

describe('abrirMes', () => {
  it('avança um mês dentro do mesmo ano', () => {
    expect(abrirMes({ ...atual, mes: 11 })).toMatchObject({
      ano: 2026,
      mes: 12,
    });
  });

  it('passa de dezembro a janeiro e copia Salário e percentuais', () => {
    const proximo = abrirMes(atual);
    expect(proximo).toMatchObject({
      ano: 2027,
      mes: 1,
      salarioCentavos: 349_200,
      percentualDizimo: 5.25,
      percentualInvestimento: 35.75,
    });
    expect(proximo).not.toHaveProperty('id');
  });

  it('copia Contas Fixas em ordem, incluindo as pausadas, com pagamento e Acertos pendentes', () => {
    const proximo = abrirMes(atual);
    expect(proximo.contasFixas).toEqual([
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
    expect(proximo.acertos).toEqual([]);
    expect(calcularResumo(proximo).acertos).toEqual([
      { pessoaId: 'gabriel', valorCentavos: 65_400, recebido: false },
    ]);
  });

  it('copia Assinaturas em ordem', () => {
    expect(abrirMes(atual).assinaturas).toEqual([
      { nome: 'Netflix', valorCentavos: 2590, ordem: 2 },
      { nome: 'Spotify', valorCentavos: 700, ordem: 5 },
    ]);
  });

  it('avança 5/6 para 6/6, descarta 6/6 e preserva a ordem', () => {
    expect(abrirMes(atual).parcelas).toEqual([
      {
        nome: 'Carregador',
        valorParcelaCentavos: 4150,
        parcelaAtual: 6,
        totalParcelas: 6,
        ordem: 2,
      },
      {
        nome: 'Passagem',
        valorParcelaCentavos: 1400,
        parcelaAtual: 4,
        totalParcelas: 10,
        ordem: 7,
      },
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

  it('preserva a entrada e cria cópias independentes em ambos os sentidos', () => {
    const origem = structuredClone(atual);
    const proximo = abrirMes(origem);
    expect(origem).toEqual(atual);

    proximo.contasFixas[0].valorTotalCentavos = 1;
    proximo.assinaturas[0].valorCentavos = 2;
    proximo.parcelas[0].valorParcelaCentavos = 3;
    expect(origem).toEqual(atual);

    const antesDeEditarOrigem = structuredClone(proximo);
    origem.contasFixas[1].valorTotalCentavos = 1;
    origem.assinaturas[1].valorCentavos = 2;
    origem.parcelas[2].valorParcelaCentavos = 3;
    expect(proximo).toEqual(antesDeEditarOrigem);
  });
});
