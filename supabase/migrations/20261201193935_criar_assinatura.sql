alter table public.mes add unique (user_id, id);

create table public.assinatura (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mes_id uuid not null,
  nome text not null check (nome ~ '[^[:space:]]'),
  valor_centavos integer not null check (valor_centavos >= 0),
  ordem integer generated always as identity,
  created_at timestamptz not null default now(),
  foreign key (user_id, mes_id) references public.mes (user_id, id) on delete cascade
);

create index assinatura_usuario_mes_ordem_idx
on public.assinatura (user_id, mes_id, ordem, id);

alter table public.assinatura enable row level security;

revoke all on public.assinatura from anon;
grant select, insert, update, delete on public.assinatura to authenticated;

create policy assinatura_selecionar_dono on public.assinatura
for select to authenticated
using ((select auth.uid()) = user_id);

create policy assinatura_inserir_dono on public.assinatura
for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy assinatura_atualizar_dono on public.assinatura
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy assinatura_excluir_dono on public.assinatura
for delete to authenticated
using ((select auth.uid()) = user_id);
