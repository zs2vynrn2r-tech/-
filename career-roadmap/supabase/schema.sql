-- Paste the whole file into the Supabase SQL Editor and run it once.

-- Each person's own answers, roadmap and checks. Row level security keeps every row to its owner.
create table public.docs (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  key text not null check (key in ('profile', 'roadmap', 'checks', 'consent')),
  body jsonb not null check (length(body::text) <= 200000),
  primary key (user_id, key)
);
alter table public.docs enable row level security;
revoke all on public.docs from anon, authenticated;
grant select, insert, update, delete on public.docs to authenticated, service_role;
create policy "own rows" on public.docs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- One row per person, day and step. "who" is a keyed hash of the sign-in ID, so that
-- making the same ID again does not reset the daily limit. Rows of earlier days are deleted.
create table public.runs (
  day date not null,
  who text not null,
  kind text not null check (kind in ('facts', 'plan', 'guide', 'days', 'videos')),
  input text,
  tries int not null default 0,
  done boolean not null default false,
  result jsonb,
  primary key (day, who, kind)
);
alter table public.runs enable row level security;
revoke all on public.runs from anon, authenticated;
grant select, insert, update, delete on public.runs to service_role;

-- Asks to run one step. Answers go, cached (with the result), limit (this person) or full (whole site).
create function public.take_run(p_who text, p_kind text, p_input text, p_total int) returns jsonb
language plpgsql set search_path = '' as $$
declare
  d date := (now() at time zone 'Asia/Seoul')::date;
  r public.runs;
begin
  perform pg_advisory_xact_lock(20261223);
  delete from public.runs where day < d - 1;
  select * into r from public.runs where day = d and who = p_who and kind = p_kind;
  if r.result is not null and r.input = p_input then
    return jsonb_build_object('state', 'cached', 'result', r.result);
  end if;
  if r.tries >= 3
    or (p_kind in ('days', 'videos') and r.done)
    or (p_kind not in ('days', 'videos') and (select count(*) from public.runs where day = d and who = p_who and kind in ('plan', 'guide') and done) = 2)
  then return '{"state":"limit"}'; end if;
  if (select coalesce(sum(tries), 0) from public.runs where day = d and kind = p_kind) >= p_total then
    return '{"state":"full"}';
  end if;
  insert into public.runs (day, who, kind, input, tries) values (d, p_who, p_kind, p_input, 1)
    on conflict (day, who, kind) do update set input = p_input, tries = public.runs.tries + 1, done = false, result = null;
  return '{"state":"go"}';
end $$;

-- Functions are open to everyone by default; only the server may call this one.
revoke execute on function public.take_run from public, anon, authenticated;
grant execute on function public.take_run to service_role;
