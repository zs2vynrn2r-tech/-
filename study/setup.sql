-- 이미 적용됨 (마이그레이션 create_study_progress). 새 프로젝트로 옮길 때만 실행.
create table public.study_progress (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null default '{}' check (pg_column_size(data) < 200000)
);
alter table public.study_progress enable row level security;
revoke all on public.study_progress from anon;
grant select, insert, update on public.study_progress to authenticated;
-- app_metadata는 서버에서만 정할 수 있어, 누가 스스로 가입해도 이 표는 쓰지 못한다.
create policy "own row" on public.study_progress for all to authenticated
  using (user_id = (select auth.uid()) and (select auth.jwt()->'app_metadata'->>'study') = 'true')
  with check (user_id = (select auth.uid()) and (select auth.jwt()->'app_metadata'->>'study') = 'true');

-- 회차별 기출 PDF (이미 적용됨, private_papers_bucket). 친구끼리만: 비공개 저장소, 로그인한 study 사용자만 읽는다.
insert into storage.buckets (id, name, public) values ('papers', 'papers', false);
create policy "study reads papers" on storage.objects for select to authenticated
  using (bucket_id = 'papers' and (select auth.jwt()->'app_metadata'->>'study') = 'true');

-- 관리자 화면 (이미 적용됨, admin_report): jaden 계정만 친구들의 이름·아이디와 기록을 읽는다.
-- 실명은 여기 두지 않고 auth.users의 raw_app_meta_data->>'name'에만 넣는다 (마이그레이션 admin_report_show_names).
create function public.admin_report() returns table(name text, data jsonb)
language sql stable security definer set search_path = '' as $$
  select coalesce((u.raw_app_meta_data->>'name') || ' (' || split_part(u.email, '@', 1) || ')', split_part(u.email, '@', 1)), coalesce(p.data, '{}'::jsonb)
  from auth.users u left join public.study_progress p on p.user_id = u.id
  where u.raw_app_meta_data->>'study' = 'true'
    and exists (select 1 from auth.users a where a.id = (select auth.uid()) and a.email = 'jaden@study.example.com')
$$;
revoke execute on function public.admin_report() from public, anon;
grant execute on function public.admin_report() to authenticated;
