-- Award points to assigned_to user when task is completed
create or replace function public.handle_task_completed()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if new.status = 'completed' and old.status = 'pending' then
    new.completed_at = now();
    update public.profiles
      set points = points + new.points
      where user_id = new.assigned_to;
  end if;
  return new;
end;
$$;

drop trigger if exists on_task_status_change on public.tasks;

create trigger on_task_status_change
  before update of status on public.tasks
  for each row execute function public.handle_task_completed();

-- Deduct points when a gift is redeemed
create or replace function public.handle_gift_redeemed()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  current_points integer;
begin
  if new.redeemed_by is not null and old.redeemed_by is null then
    select points into current_points
      from public.profiles
      where user_id = new.redeemed_by;

    if current_points < new.points_cost then
      raise exception 'Not enough points to redeem this gift';
    end if;

    new.redeemed_at = now();
    update public.profiles
      set points = points - new.points_cost
      where user_id = new.redeemed_by;
  end if;
  return new;
end;
$$;

drop trigger if exists on_gift_redeemed on public.gifts;

create trigger on_gift_redeemed
  before update on public.gifts
  for each row execute function public.handle_gift_redeemed();

-- Allow couple members to read each other's profiles (for partner display)
drop policy if exists "Couple members can read partner profile" on public.profiles;

create policy "Couple members can read partner profile"
  on public.profiles for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.couples c
      where c.status = 'active'
        and (
          (c.user1_id = auth.uid() and c.user2_id = user_id)
          or (c.user2_id = auth.uid() and c.user1_id = user_id)
        )
    )
  );
