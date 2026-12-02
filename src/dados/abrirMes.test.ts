import { readdir, readFile } from 'node:fs/promises';

import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { abrirMes, type Mes, type MesComItens } from '../orcamento';

const dono = '00000000-0000-0000-0000-000000000001';
const outroDono = '00000000-0000-0000-0000-000000000002';
const db = new PGlite();

async function criarMes(mes: number, ano = 2026) {
  const { rows } = await db.query<{ id: string }>(
    `insert into public.mes (ano, mes, salario_centavos, percentual_dizimo, percentual_investimento)
     values ($1, $2, 349200, 5.25, 35.75) returning id`,
    [ano, mes],
  );
  return rows[0].id;
}

async function criarOrigem(mes: number) {
  const mesId = await criarMes(mes);
  const { rows } = await db.query<{ id: string }>(
    "insert into public.pessoa (nome) values ('Gabriel') returning id",
  );
  const pessoaId = rows[0].id;
  await db.query(
    `insert into public.conta_fixa (mes_id, nome, valor_total_centavos, percentual_usuario, pessoa_id, paga, ordem)
     values ($1, 'Academia', 0, 100, null, true, 9), ($1, 'Aluguel', 120000, 45.50, $2, true, 3)`,
    [mesId, pessoaId],
  );
  await db.query(
    `insert into public.assinatura (mes_id, nome, valor_centavos)
     values ($1, 'Netflix', 2590), ($1, 'Spotify', 700)`,
    [mesId],
  );
  await db.query(
    `insert into public.compra_parcelada (mes_id, nome, valor_parcela_centavos, parcela_atual, total_parcelas)
     values ($1, 'Carregador', 4150, 5, 6), ($1, 'Teclado', 8900, 6, 6), ($1, 'Passagem', 1400, 3, 10)`,
    [mesId],
  );
  await db.query(
    'insert into public.acerto (mes_id, pessoa_id, recebido) values ($1, $2, true)',
    [mesId, pessoaId],
  );
  return mesId;
}

async function lerMes(id: string): Promise<MesComItens> {
  const [meses, contasFixas, assinaturas, parcelas, acertos] =
    await Promise.all([
      db.query<Mes>(
        `select id, ano, mes, salario_centavos as "salarioCentavos",
         percentual_dizimo::float8 as "percentualDizimo", percentual_investimento::float8 as "percentualInvestimento"
       from public.mes where id = $1`,
        [id],
      ),
      db.query<MesComItens['contasFixas'][number]>(
        `select id, nome, valor_total_centavos as "valorTotalCentavos", percentual_usuario::float8 as "percentualUsuario",
         pessoa_id as "pessoaId", paga, ordem::float8
       from public.conta_fixa where mes_id = $1 order by ordem, id`,
        [id],
      ),
      db.query<MesComItens['assinaturas'][number]>(
        `select id, nome, valor_centavos as "valorCentavos", ordem
       from public.assinatura where mes_id = $1 order by ordem, id`,
        [id],
      ),
      db.query<MesComItens['parcelas'][number]>(
        `select id, nome, valor_parcela_centavos as "valorParcelaCentavos",
         parcela_atual as "parcelaAtual", total_parcelas as "totalParcelas", ordem
       from public.compra_parcelada where mes_id = $1 order by ordem, id`,
        [id],
      ),
      db.query<{ pessoaId: string; recebido: boolean }>(
        'select pessoa_id as "pessoaId", recebido from public.acerto where mes_id = $1',
        [id],
      ),
    ]);
  return {
    ...meses.rows[0],
    contasFixas: contasFixas.rows,
    assinaturas: assinaturas.rows,
    parcelas: parcelas.rows,
    acertos: acertos.rows,
  };
}

function abrirNoBanco(id: string) {
  return db.query<{ id: string }>('select * from public.abrir_mes($1)', [id]);
}

function comoUsuario(id: string) {
  return db.exec(
    `reset role; set role authenticated; set request.jwt.claim.sub = '${id}';`,
  );
}

beforeAll(async () => {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated;
    insert into auth.users values ('${dono}'), ('${outroDono}');
  `);

  const pasta = new URL('../../supabase/migrations/', import.meta.url);
  const arquivos = (await readdir(pasta))
    .filter((nome) => nome.endsWith('.sql'))
    .sort();
  for (const nome of arquivos) {
    await db.exec(await readFile(new URL(nome, pasta), 'utf8'));
  }
});

beforeEach(async () => {
  await db.exec('reset role; truncate public.mes, public.pessoa cascade');
  await comoUsuario(dono);
});

afterAll(async () => {
  await db.close();
});

describe('RPC abrir_mes', () => {
  it.each([11, 12])(
    'persiste o resultado de abrirMes com origem no mês %i',
    async (mes) => {
      const atual = await lerMes(await criarOrigem(mes));
      const { rows } = await abrirNoBanco(atual.id);
      expect(rows).toHaveLength(1);
      const novo = await lerMes(rows[0].id);

      const semId = <Item extends { id: string }>({ id, ...dados }: Item) => {
        const idsAnteriores = [
          atual.id,
          ...atual.contasFixas.map((conta) => conta.id),
          ...atual.assinaturas.map((assinatura) => assinatura.id),
          ...atual.parcelas.map((parcela) => parcela.id),
        ];
        expect(idsAnteriores).not.toContain(id);
        return dados;
      };
      expect({
        ...semId(novo),
        contasFixas: novo.contasFixas.map(semId),
        assinaturas: novo.assinaturas.map(semId),
        parcelas: novo.parcelas.map(semId),
      }).toEqual(abrirMes(atual));
      expect(await lerMes(atual.id)).toEqual(atual);

      await db.query(
        "update public.conta_fixa set nome = 'Aluguel reajustado' where id = $1",
        [novo.contasFixas[0].id],
      );
      expect(await lerMes(atual.id)).toEqual(atual);
      await db.query(
        'update public.assinatura set valor_centavos = 7000 where id = $1',
        [atual.assinaturas[1].id],
      );
      expect((await lerMes(novo.id)).assinaturas).toEqual(novo.assinaturas);
    },
  );

  it('recusa origem anterior, Meses de outro dono e chamadas repetidas', async () => {
    const anterior = await criarMes(9);
    const atual = await criarOrigem(12);
    await comoUsuario(outroDono);
    const alheio = await criarMes(8, 2030);
    await expect(abrirNoBanco(atual)).rejects.toMatchObject({ code: 'PT409' });

    await db.exec('reset role; set role anon');
    await expect(abrirNoBanco(atual)).rejects.toMatchObject({ code: '42501' });

    await comoUsuario(dono);
    await expect(abrirNoBanco(alheio)).rejects.toMatchObject({ code: 'PT409' });
    await expect(abrirNoBanco(anterior)).rejects.toMatchObject({
      code: 'PT409',
    });
    const { rows } = await abrirNoBanco(atual);
    const novo = await lerMes(rows[0].id);
    await expect(abrirNoBanco(atual)).rejects.toMatchObject({ code: 'PT409' });
    expect((await db.query('select id from public.mes')).rows).toHaveLength(3);
    expect(await lerMes(novo.id)).toEqual(novo);
  });

  it('desfaz a abertura inteira se copiar um dos itens falhar', async () => {
    const origem = await lerMes(await criarOrigem(12));
    await db.exec(`
      reset role;
      alter table public.compra_parcelada add constraint falha_simulada check (parcela_atual < 6) not valid;
    `);
    try {
      await comoUsuario(dono);
      await expect(abrirNoBanco(origem.id)).rejects.toMatchObject({
        code: '23514',
      });
      expect((await db.query('select id from public.mes')).rows).toEqual([
        { id: origem.id },
      ]);
      expect(await lerMes(origem.id)).toEqual(origem);
    } finally {
      await db.exec(
        'reset role; alter table public.compra_parcelada drop constraint falha_simulada;',
      );
    }
    await comoUsuario(dono);
    expect((await abrirNoBanco(origem.id)).rows).toHaveLength(1);
  });
});

describe('RPC reordenar_itens', () => {
  const listas = [
    ['conta_fixa', 'contasFixas'],
    ['assinatura', 'assinaturas'],
    ['compra_parcelada', 'parcelas'],
  ] as const;

  function reordenar(tabela: string, mes: string, ids: (string | null)[]) {
    return db.query('select public.reordenar_itens($1, $2, $3::uuid[])', [
      tabela,
      mes,
      ids,
    ]);
  }

  it('persiste cada lista, mantém outro Mês e copia a nova ordem ao Abrir Mês', async () => {
    const anterior = await lerMes(await criarOrigem(10));
    const atual = await lerMes(await criarOrigem(11));
    for (const [tabela, chave] of listas) {
      const invertidos = atual[chave].slice().reverse();
      await reordenar(
        tabela,
        atual.id,
        invertidos.map(({ id }) => id),
      );
      expect((await lerMes(atual.id))[chave]).toEqual(
        invertidos.map((item, indice) => ({ ...item, ordem: indice + 1 })),
      );
    }
    expect(await lerMes(anterior.id)).toEqual(anterior);
    const { rows } = await abrirNoBanco(atual.id);
    const novo = await lerMes(rows[0].id);
    const esperado = abrirMes(await lerMes(atual.id));
    for (const [, chave] of listas) {
      expect(novo[chave].map(({ nome, ordem }) => ({ nome, ordem }))).toEqual(
        esperado[chave].map(({ nome, ordem }) => ({ nome, ordem })),
      );
    }
    await db.query(
      "insert into public.assinatura (mes_id, nome, valor_centavos) values ($1, 'Nova', 100)",
      [novo.id],
    );
    expect((await lerMes(novo.id)).assinaturas.at(-1)?.nome).toBe('Nova');
  });

  it('rejeita listas incompletas, repetidas, nulas ou com IDs de outro Mês e reverte a atualização', async () => {
    const atual = await lerMes(await criarOrigem(11));
    const anterior = await lerMes(await criarOrigem(10));
    const [a, b] = atual.assinaturas.map(({ id }) => id);
    for (const ids of [[a], [a, anterior.assinaturas[0].id]]) {
      await expect(
        reordenar('assinatura', atual.id, ids),
      ).rejects.toMatchObject({
        code: 'PT409',
      });
    }
    for (const ids of [
      [a, a],
      [b, null],
    ]) {
      await expect(
        reordenar('assinatura', atual.id, ids),
      ).rejects.toMatchObject({
        code: '22023',
      });
    }
    await expect(reordenar('pessoa', atual.id, [])).rejects.toMatchObject({
      code: '22023',
    });
    expect(await lerMes(atual.id)).toEqual(atual);
    expect(await lerMes(anterior.id)).toEqual(anterior);
  });

  it('nega o Mês de outro dono e impede execução por anon', async () => {
    const atual = await lerMes(await criarOrigem(11));
    const ids = atual.contasFixas.map(({ id }) => id).reverse();
    await comoUsuario(outroDono);
    await expect(reordenar('conta_fixa', atual.id, ids)).rejects.toMatchObject({
      code: '42501',
    });
    await db.exec('reset role; set role anon');
    await expect(reordenar('conta_fixa', atual.id, ids)).rejects.toMatchObject({
      code: '42501',
    });
    await comoUsuario(dono);
    expect(await lerMes(atual.id)).toEqual(atual);
  });
});
