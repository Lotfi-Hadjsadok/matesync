create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

alter table public.tasks add column if not exists couple_id uuid references public.couples(id) on delete cascade;
alter table public.tasks add column if not exists created_by uuid references auth.users(id) on delete cascade;
alter table public.tasks add column if not exists assigned_to uuid references auth.users(id) on delete cascade;
alter table public.tasks add column if not exists title text;
alter table public.tasks add column if not exists description text;
alter table public.tasks add column if not exists points integer default 1;
alter table public.tasks add column if not exists status text default 'pending';
alter table public.tasks add column if not exists completed_at timestamptz;

alter table public.tasks drop constraint if exists tasks_status_check;

alter table public.tasks alter column status drop default;

alter table public.tasks alter column status type text using status::text;

alter table public.tasks alter column status set default 'pending';

update public.tasks set points = 1 where points is null;
update public.tasks set status = 'pending' where status is null;
update public.tasks set title = coalesce(nullif(trim(title), ''), '(untitled)') where title is null;

delete from public.tasks
where couple_id is null
   or created_by is null
   or assigned_to is null
   or title is null;

alter table public.tasks alter column couple_id set not null;
alter table public.tasks alter column created_by set not null;
alter table public.tasks alter column assigned_to set not null;
alter table public.tasks alter column title set not null;
alter table public.tasks alter column points set not null;
alter table public.tasks alter column status set not null;

alter table public.tasks drop constraint if exists tasks_points_check;
alter table public.tasks add constraint tasks_points_check check (points > 0 and points <= 100);

alter table public.tasks drop constraint if exists tasks_status_check;
alter table public.tasks add constraint tasks_status_check check (status in ('pending', 'completed', 'rejected'));

alter table public.tasks enable row level security;

drop policy if exists "Couple members can read tasks" on public.tasks;
drop policy if exists "Couple members can create tasks" on public.tasks;
drop policy if exists "Assigned user can update task status" on public.tasks;

create policy "Couple members can read tasks"
  on public.tasks for select
  using (
    exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );

create policy "Couple members can create tasks"
  on public.tasks for insert
  with check (
    auth.uid() = created_by
    and exists (
      select 1 from public.couples c
      where c.id = couple_id
        and c.status = 'active'
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );

create policy "Assigned user can update task status"
  on public.tasks for update
  using (
    auth.uid() = assigned_to
    and exists (
      select 1 from public.couples c
      where c.id = couple_id
        and (c.user1_id = auth.uid() or c.user2_id = auth.uid())
    )
  );

create index if not exists idx_tasks_couple on public.tasks(couple_id);
create index if not exists idx_tasks_assigned on public.tasks(assigned_to);
