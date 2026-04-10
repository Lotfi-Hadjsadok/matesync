-- Gifts: only editable when no pending redemption; creator can delete
drop policy if exists "Gift creator can update own gifts" on public.gifts;

create policy "Gift creator can update own gifts"
  on public.gifts for update
  using (auth.uid() = created_by and pending_requested_by is null)
  with check (auth.uid() = created_by and pending_requested_by is null);

drop policy if exists "Gift creator can delete own gifts" on public.gifts;
create policy "Gift creator can delete own gifts"
  on public.gifts for delete
  using (
    auth.uid() = created_by
    and pending_requested_by is null
    and exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );

-- Tasks: creator can update/delete only while task is still pending
drop policy if exists "Creator can update own pending tasks" on public.tasks;
create policy "Creator can update own pending tasks"
  on public.tasks for update
  using (
    auth.uid() = created_by
    and status = 'pending'
    and exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  )
  with check (
    auth.uid() = created_by
    and status = 'pending'
    and exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );

drop policy if exists "Creator can delete own pending tasks" on public.tasks;
create policy "Creator can delete own pending tasks"
  on public.tasks for delete
  using (
    auth.uid() = created_by
    and status = 'pending'
    and exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );
