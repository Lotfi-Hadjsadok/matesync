create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

alter table public.gifts add column if not exists couple_id uuid references public.couples(id) on delete cascade;
alter table public.gifts add column if not exists created_by uuid references auth.users(id) on delete cascade;
alter table public.gifts add column if not exists title text;
alter table public.gifts add column if not exists description text;
alter table public.gifts add column if not exists points_cost integer default 1;
alter table public.gifts add column if not exists redeemed_by uuid references auth.users(id);
alter table public.gifts add column if not exists redeemed_at timestamptz;

update public.gifts set points_cost = 1 where points_cost is null;
update public.gifts set title = coalesce(nullif(trim(title), ''), '(gift)') where title is null;

delete from public.gifts
where couple_id is null
   or created_by is null
   or title is null;

alter table public.gifts alter column couple_id set not null;
alter table public.gifts alter column created_by set not null;
alter table public.gifts alter column title set not null;
alter table public.gifts alter column points_cost set not null;

alter table public.gifts drop constraint if exists gifts_points_cost_check;
alter table public.gifts add constraint gifts_points_cost_check check (points_cost > 0);

alter table public.gifts enable row level security;

drop policy if exists "Couple members can read gifts" on public.gifts;
drop policy if exists "Couple members can create gifts" on public.gifts;
drop policy if exists "Couple members can update gifts" on public.gifts;

create policy "Couple members can read gifts"
  on public.gifts for select
  using (
    exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );

create policy "Couple members can create gifts"
  on public.gifts for insert
  with check (
    auth.uid() = created_by
    and exists (
      select 1 from public.couples c
      where c.id = couple_id
        and c.status = 'active'
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );

create policy "Couple members can update gifts"
  on public.gifts for update
  using (
    exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );

create index if not exists idx_gifts_couple on public.gifts(couple_id);
