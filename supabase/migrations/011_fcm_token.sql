alter table public.profiles
  add column if not exists fcm_token text;

drop policy if exists "Users can read own profile" on public.profiles;

create policy "Couple members can read profiles"
  on public.profiles for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.couples c
      where c.status in ('pending', 'active')
        and (
          (c.user1_id = auth.uid() and c.user2_id = user_id)
          or (c.user2_id = auth.uid() and c.user1_id = user_id)
        )
    )
  );
