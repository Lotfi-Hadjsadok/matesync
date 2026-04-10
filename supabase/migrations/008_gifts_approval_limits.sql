-- Gift limits, partner approval before redemption, point deduction on approve only

alter table public.gifts add column if not exists max_redemptions integer;
alter table public.gifts add column if not exists redemptions_count integer;
alter table public.gifts add column if not exists pending_requested_by uuid references auth.users(id) on delete set null;
alter table public.gifts add column if not exists pending_requested_at timestamptz;

update public.gifts set max_redemptions = 1 where max_redemptions is null;
update public.gifts set redemptions_count = 0 where redemptions_count is null;
update public.gifts set redemptions_count = 1 where redeemed_by is not null and redemptions_count = 0;

alter table public.gifts alter column max_redemptions set default 1;
alter table public.gifts alter column max_redemptions set not null;
alter table public.gifts alter column redemptions_count set default 0;
alter table public.gifts alter column redemptions_count set not null;

alter table public.gifts drop constraint if exists gifts_max_redemptions_check;
alter table public.gifts add constraint gifts_max_redemptions_check check (max_redemptions = -1 or max_redemptions >= 1);

alter table public.gifts drop constraint if exists gifts_redemptions_count_check;
alter table public.gifts add constraint gifts_redemptions_count_check check (redemptions_count >= 0);

-- single-use gifts that were already fulfilled must not allow more redemptions
update public.gifts
set max_redemptions = greatest(max_redemptions, redemptions_count)
where max_redemptions > 0 and max_redemptions < redemptions_count;

drop trigger if exists on_gift_redeemed on public.gifts;
drop function if exists public.handle_gift_redeemed();

drop policy if exists "Couple members can update gifts" on public.gifts;
drop policy if exists "Gift creator can update own gifts" on public.gifts;

create policy "Gift creator can update own gifts"
  on public.gifts for update
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

create or replace function public.request_gift_redemption(p_gift_id uuid)
returns public.gifts
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.gifts;
  uid uuid := auth.uid();
begin
  select * into g from public.gifts where id = p_gift_id for update;
  if not found then
    raise exception 'Gift not found';
  end if;

  if not exists (
    select 1 from public.couples c
    where c.id = g.couple_id and c.status = 'active'
      and (c.user1_id = uid or c.user2_id = uid)
  ) then
    raise exception 'Not authorized';
  end if;

  if g.created_by = uid then
    raise exception 'You cannot redeem your own gift';
  end if;

  if g.pending_requested_by is not null then
    raise exception 'A redemption is already waiting for approval';
  end if;

  if g.max_redemptions <> -1 and g.redemptions_count >= g.max_redemptions then
    raise exception 'This gift has no redemptions left';
  end if;

  update public.gifts
    set pending_requested_by = uid,
        pending_requested_at = now()
    where id = p_gift_id
    returning * into g;

  return g;
end;
$$;

create or replace function public.approve_gift_redemption(p_gift_id uuid)
returns public.gifts
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.gifts;
  pts integer;
  uid uuid := auth.uid();
begin
  select * into g from public.gifts where id = p_gift_id for update;
  if not found then
    raise exception 'Gift not found';
  end if;

  if not exists (
    select 1 from public.couples c
    where c.id = g.couple_id and c.status = 'active'
      and (c.user1_id = uid or c.user2_id = uid)
  ) then
    raise exception 'Not authorized';
  end if;

  if g.created_by <> uid then
    raise exception 'Only the gift creator can approve';
  end if;

  if g.pending_requested_by is null then
    raise exception 'Nothing to approve';
  end if;

  select p.points into pts
    from public.profiles p
    where p.user_id = g.pending_requested_by;

  if pts is null then
    raise exception 'Profile not found';
  end if;

  if pts < g.points_cost then
    raise exception 'Not enough points to redeem this gift';
  end if;

  update public.profiles
    set points = points - g.points_cost
    where user_id = g.pending_requested_by;

  update public.gifts
    set redemptions_count = g.redemptions_count + 1,
        redeemed_by = g.pending_requested_by,
        redeemed_at = now(),
        pending_requested_by = null,
        pending_requested_at = null
    where id = p_gift_id
    returning * into g;

  return g;
end;
$$;

create or replace function public.decline_gift_redemption(p_gift_id uuid)
returns public.gifts
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.gifts;
  uid uuid := auth.uid();
begin
  select * into g from public.gifts where id = p_gift_id for update;
  if not found then
    raise exception 'Gift not found';
  end if;

  if not exists (
    select 1 from public.couples c
    where c.id = g.couple_id and c.status = 'active'
      and (c.user1_id = uid or c.user2_id = uid)
  ) then
    raise exception 'Not authorized';
  end if;

  if g.created_by <> uid then
    raise exception 'Only the gift creator can decline';
  end if;

  if g.pending_requested_by is null then
    raise exception 'Nothing to decline';
  end if;

  update public.gifts
    set pending_requested_by = null,
        pending_requested_at = null
    where id = p_gift_id
    returning * into g;

  return g;
end;
$$;

grant execute on function public.request_gift_redemption(uuid) to authenticated;
grant execute on function public.approve_gift_redemption(uuid) to authenticated;
grant execute on function public.decline_gift_redemption(uuid) to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'gifts'
  ) then
    alter publication supabase_realtime add table public.gifts;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'profiles'
  ) then
    alter publication supabase_realtime add table public.profiles;
  end if;
end $$;
