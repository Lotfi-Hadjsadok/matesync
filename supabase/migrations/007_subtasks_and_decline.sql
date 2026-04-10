-- Add sub_tasks column to tasks
alter table public.tasks add column if not exists sub_tasks jsonb not null default '[]'::jsonb;

-- Allow creator to also update task (needed for declining completed tasks back to pending)
drop policy if exists "Assigned user can update task status" on public.tasks;

create policy "Task participants can update task"
  on public.tasks for update
  using (
    (auth.uid() = assigned_to or auth.uid() = created_by)
    and exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );
