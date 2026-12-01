create table public.mes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ano integer not null check (ano between 1 and 9999),
  mes integer not null check (mes between 1 and 12),
  salario_centavos integer not null check (salario_centavos >= 0),
  percentual_dizimo numeric(5,2) not null default 5 check (percentual_dizimo between 0 and 100),
  percentual_investimento numeric(5,2) not null default 35 check (percentual_investimento between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, ano, mes)
);

create function public.atualizar_timestamp_mes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger atualizar_timestamp_mes
before update on public.mes
for each row execute function public.atualizar_timestamp_mes();

alter table public.mes enable row level security;

revoke all on public.mes from anon;
grant select, insert, update, delete on public.mes to authenticated;

create policy mes_selecionar_dono on public.mes
for select to authenticated
using ((select auth.uid()) = user_id);

create policy mes_inserir_dono on public.mes
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy mes_atualizar_dono on public.mes
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy mes_excluir_dono on public.mes
for delete to authenticated
using ((select auth.uid()) = user_id);
