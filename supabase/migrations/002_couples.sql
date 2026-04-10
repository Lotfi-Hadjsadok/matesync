create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid references auth.users(id) on delete cascade not null,
  user2_id uuid references auth.users(id) on delete cascade,
  invite_code text unique not null,
  status text not null default 'pending' check (status in ('pending', 'active', 'dissolved')),
  created_at timestamptz not null default now()
);

alter table public.couples enable row level security;

create policy "Couple members can read their couple"
  on public.couples for select
  using (auth.uid() = user1_id or auth.uid() = user2_id);

create policy "Authenticated users can create a couple"
  on public.couples for insert
  with check (auth.uid() = user1_id);

create policy "Couple members can update their couple"
  on public.couples for update
  using (auth.uid() = user1_id or auth.uid() = user2_id);

create index idx_couples_invite_code on public.couples(invite_code);
create index idx_couples_user1 on public.couples(user1_id);
create index idx_couples_user2 on public.couples(user2_id);
