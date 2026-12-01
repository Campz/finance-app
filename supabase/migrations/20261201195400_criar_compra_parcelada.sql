create table public.compra_parcelada (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mes_id uuid not null,
  nome text not null check (nome ~ '[^[:space:]]'),
  valor_parcela_centavos integer not null check (valor_parcela_centavos >= 0),
  parcela_atual integer not null check (parcela_atual >= 1),
  total_parcelas integer not null check (total_parcelas >= parcela_atual),
  ordem integer generated always as identity,
  created_at timestamptz not null default now(),
  foreign key (user_id, mes_id) references public.mes (user_id, id) on delete cascade
);

create index compra_parcelada_usuario_mes_ordem_idx
on public.compra_parcelada (user_id, mes_id, ordem, id);

alter table public.compra_parcelada enable row level security;

revoke all on public.compra_parcelada from anon;
grant select, insert, update, delete on public.compra_parcelada to authenticated;

create policy compra_parcelada_selecionar_dono on public.compra_parcelada
for select to authenticated
using ((select auth.uid()) = user_id);

create policy compra_parcelada_inserir_dono on public.compra_parcelada
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy compra_parcelada_atualizar_dono on public.compra_parcelada
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy compra_parcelada_excluir_dono on public.compra_parcelada
for delete to authenticated
using ((select auth.uid()) = user_id);
