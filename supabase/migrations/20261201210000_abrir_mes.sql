-- Abrir Mês: mesma regra de abrirMes (src/orcamento/abrirMes.ts). O teste
-- src/dados/abrirMes.test.ts compara o resultado desta função com abrirMes;
-- ao mudar a regra, altere os dois juntos.
create function public.abrir_mes(mes_atual_id uuid)
returns setof public.mes
language plpgsql
security invoker
set search_path = ''
rows 1
as $$
declare
  dono uuid := auth.uid();
begin
  if dono is null then
    raise exception 'É necessário entrar para abrir um Mês.' using errcode = '42501';
  end if;

  -- Um comando lê a origem inteira no mesmo snapshot. A unicidade de
  -- (user_id, ano, mes) impede que chamadas concorrentes dupliquem a abertura.
  return query
  with atual as (
    select origem.*
    from public.mes as origem
    where origem.user_id = dono
    order by origem.ano desc, origem.mes desc
    limit 1
  ), novo as (
    insert into public.mes (
      user_id, ano, mes, salario_centavos, percentual_dizimo, percentual_investimento
    )
    select dono,
      case when atual.mes = 12 then atual.ano + 1 else atual.ano end,
      case when atual.mes = 12 then 1 else atual.mes + 1 end,
      atual.salario_centavos, atual.percentual_dizimo, atual.percentual_investimento
    from atual
    where atual.id = mes_atual_id
    returning *
  ), contas_copiadas as (
    insert into public.conta_fixa (
      user_id, mes_id, nome, valor_total_centavos, percentual_usuario, pessoa_id, paga, ordem
    )
    select dono, novo.id, conta.nome, conta.valor_total_centavos,
      conta.percentual_usuario, conta.pessoa_id, false, conta.ordem
    from novo
    join public.conta_fixa as conta on conta.mes_id = mes_atual_id and conta.user_id = dono
  ), assinaturas_copiadas as (
    insert into public.assinatura (user_id, mes_id, nome, valor_centavos, ordem)
    overriding system value
    select dono, novo.id, assinatura.nome, assinatura.valor_centavos, assinatura.ordem
    from novo
    join public.assinatura as assinatura on assinatura.mes_id = mes_atual_id and assinatura.user_id = dono
  ), parcelas_avancadas as (
    insert into public.compra_parcelada (
      user_id, mes_id, nome, valor_parcela_centavos, parcela_atual, total_parcelas, ordem
    )
    overriding system value
    select dono, novo.id, compra.nome, compra.valor_parcela_centavos,
      compra.parcela_atual + 1, compra.total_parcelas, compra.ordem
    from novo
    join public.compra_parcelada as compra on compra.mes_id = mes_atual_id and compra.user_id = dono
    where compra.parcela_atual < compra.total_parcelas
  )
  -- Acertos só ganham uma linha quando o recebimento é registrado.
  select novo.* from novo;

  if not found then
    raise exception 'Só é possível abrir a partir do Mês Atual.' using errcode = 'PT409';
  end if;
end;
$$;

revoke execute on function public.abrir_mes(uuid) from public, anon;
grant execute on function public.abrir_mes(uuid) to authenticated;
