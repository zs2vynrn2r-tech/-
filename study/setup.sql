-- 수퍼베이스 SQL Editor에서 한 번 실행
create table public.study_progress (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null default '{}' check (pg_column_size(data) < 200000)
);
alter table public.study_progress enable row level security;
revoke all on public.study_progress from anon;
grant select, insert, update on public.study_progress to authenticated;
create policy "own row" on public.study_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
