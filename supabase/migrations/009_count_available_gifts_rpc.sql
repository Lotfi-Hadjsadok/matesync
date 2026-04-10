-- Count gifts the current user can request (partner-created, not pending approval, redemptions left)
create or replace function public.count_available_gifts_for_viewer(p_couple_id uuid)
returns bigint
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    return 0;
  end if;

  if not exists (
    select 1 from public.couples c
    where c.id = p_couple_id
      and (c.user1_id = uid or c.user2_id = uid)
  ) then
    return 0;
  end if;

  return (
    select count(*)::bigint
    from public.gifts g
    where g.couple_id = p_couple_id
      and g.created_by <> uid
      and g.pending_requested_by is null
      and (g.max_redemptions = -1 or g.redemptions_count < g.max_redemptions)
  );
end;
$$;

grant execute on function public.count_available_gifts_for_viewer(uuid) to authenticated;
