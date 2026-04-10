-- Join flow must read a pending couple by invite_code before the user is user1/user2.
-- RLS blocks that SELECT; use a locked, security-definer RPC instead.

create or replace function public.join_couple_by_invite(p_invite_code text)
returns public.couples
language plpgsql
security definer
set search_path = public
as $$
declare
  v_couple public.couples;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  select c.* into v_couple
  from public.couples c
  where c.invite_code = upper(trim(p_invite_code))
    and c.status = 'pending'
    and c.user2_id is null
  for update;

  if not found then
    return null;
  end if;

  if v_couple.user1_id = v_uid then
    return null;
  end if;

  update public.couples c
  set user2_id = v_uid, status = 'active'
  where c.id = v_couple.id
  returning c.* into v_couple;

  return v_couple;
end;
$$;

revoke all on function public.join_couple_by_invite(text) from public;
grant execute on function public.join_couple_by_invite(text) to authenticated;
