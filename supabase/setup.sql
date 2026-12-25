create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(btrim(text)) between 3 and 280),
  cat text not null check (cat in ('wish', 'secret', 'regret', 'unsaid')),
  created_at timestamptz not null default now(),
  hearts integer not null default 0 check (hearts >= 0),
  reports integer not null default 0 check (reports >= 0)
);

alter table public.notes enable row level security;

drop policy if exists "Public can read notes" on public.notes;
create policy "Public can read notes"
  on public.notes for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can add notes" on public.notes;
create policy "Anyone can add notes"
  on public.notes for insert
  to anon, authenticated
  with check (true);

grant usage on schema public to anon, authenticated;
revoke all on table public.notes from anon, authenticated;
grant select on table public.notes to anon, authenticated;
grant insert (text, cat) on table public.notes to anon, authenticated;

create or replace function public.heart_note(note_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.notes
  set hearts = hearts + 1
  where id = note_id;
end;
$$;

create or replace function public.report_note(note_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.notes
  set reports = reports + 1
  where id = note_id;
end;
$$;

revoke all on function public.heart_note(uuid) from public;
revoke all on function public.report_note(uuid) from public;
grant execute on function public.heart_note(uuid) to anon, authenticated;
grant execute on function public.report_note(uuid) to anon, authenticated;
