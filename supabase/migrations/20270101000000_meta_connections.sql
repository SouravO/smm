-- Connected Facebook logins. The app encrypts the token before it gets here.
create table public.meta_connections (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  user_id text not null,
  token text not null check (token like 'enc1:%'),
  details jsonb not null,
  primary key (owner_id, user_id)
);

alter table public.meta_connections enable row level security;
revoke all on public.meta_connections from anon, authenticated;
grant select, insert, update, delete on public.meta_connections to authenticated;

create policy "owner only" on public.meta_connections for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
