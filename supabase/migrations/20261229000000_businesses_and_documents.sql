-- Businesses and their saved results. Every row belongs to the signed-in user who created it.
create table public.businesses (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name <> ''),
  page_id text unique,
  ad_account_id text unique,
  brief jsonb,
  created_at timestamptz not null default now()
);
create unique index businesses_owner_name on public.businesses (owner_id, lower(name));

-- One row per saved result, mirroring the app's former JSON files.
create table public.business_documents (
  business_id text not null references public.businesses (id) on delete cascade,
  name text not null check (name in ('snapshot', 'analysis', 'competitors', 'research', 'draft', 'review', 'plan-input', 'plan')),
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (business_id, name)
);

alter table public.businesses enable row level security;
alter table public.business_documents enable row level security;

revoke all on public.businesses, public.business_documents from anon, authenticated;
grant select, insert, update on public.businesses, public.business_documents to authenticated;

create policy "owner only" on public.businesses for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "owner only" on public.business_documents for all to authenticated
  using (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.businesses b where b.id = business_id and b.owner_id = (select auth.uid())));
