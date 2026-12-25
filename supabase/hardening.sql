-- Run once in Supabase SQL Editor (after the first notes table script).
-- Server-side guards that can't be bypassed from the browser, and store nothing about visitors.

create index if not exists notes_created_idx on notes (created_at desc);

create or replace function notes_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare recent int;
begin
  new.text := btrim(new.text);
  if char_length(new.text) < 3 then raise exception 'too short'; end if;
  if new.text ~* '\y(fuck|shit|bitch|asshole|cunt|bastard|slut|whore|nigger|faggot)\w*' then
    raise exception 'please rephrase';
  end if;
  -- site-wide throttle (no per-person tracking, so anonymity stays intact)
  select count(*) into recent from notes where created_at > now() - interval '1 minute';
  if recent >= 20 then raise exception 'wall is busy'; end if;
  new.hearts := 0;
  new.reports := 0;
  return new;
end $$;

drop trigger if exists notes_guard_trg on notes;
create trigger notes_guard_trg before insert on notes
for each row execute function notes_guard();
