create table public.pessoa (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null check (nome ~ '[^[:space:]]'),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create index pessoa_user_id_idx on public.pessoa (user_id);

alter table public.pessoa enable row level security;

revoke all on public.pessoa from anon;
grant select, insert, update, delete on public.pessoa to authenticated;

create policy pessoa_selecionar_dono on public.pessoa
for select to authenticated using ((select auth.uid()) = user_id);

create policy pessoa_inserir_dono on public.pessoa
for insert to authenticated with check ((select auth.uid()) = user_id);

create policy pessoa_atualizar_dono on public.pessoa
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy pessoa_excluir_dono on public.pessoa
for delete to authenticated using ((select auth.uid()) = user_id);

-- Preserva as Contas Divididas de qualquer Mês ao impedir a exclusão da Pessoa vinculada.
-- O vínculo é verificado ao fim da transação para permitir a exclusão em cascata do dono.
alter table public.conta_fixa
add constraint conta_fixa_pessoa_id_user_id_fkey
  foreign key (pessoa_id, user_id) references public.pessoa (id, user_id)
  on delete no action deferrable initially deferred;

create index conta_fixa_pessoa_dono_idx on public.conta_fixa (pessoa_id, user_id);

create table public.acerto (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mes_id uuid not null,
  pessoa_id uuid not null,
  recebido boolean not null default false,
  created_at timestamptz not null default now(),
  unique (mes_id, pessoa_id),
  foreign key (mes_id, user_id) references public.mes (id, user_id) on delete cascade,
  foreign key (pessoa_id, user_id) references public.pessoa (id, user_id) on delete cascade
);

create index acerto_user_id_idx on public.acerto (user_id);
create index acerto_pessoa_dono_idx on public.acerto (pessoa_id, user_id);

alter table public.acerto enable row level security;

revoke all on public.acerto from anon;
grant select, insert, update, delete on public.acerto to authenticated;

create policy acerto_selecionar_dono on public.acerto
for select to authenticated using ((select auth.uid()) = user_id);

create policy acerto_inserir_dono on public.acerto
for insert to authenticated with check ((select auth.uid()) = user_id);

create policy acerto_atualizar_dono on public.acerto
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy acerto_excluir_dono on public.acerto
for delete to authenticated using ((select auth.uid()) = user_id);
