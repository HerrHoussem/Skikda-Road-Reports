-- Run once in Supabase > SQL Editor. Records when each report is closed.
alter table public.reports add column if not exists resolved_at timestamptz;

create or replace function public.set_resolved_at() returns trigger language plpgsql as $$
begin
  if new.status is distinct from 'resolved' then new.resolved_at := null;
  elsif tg_op = 'INSERT' or old.status is distinct from 'resolved' then new.resolved_at := now();
  else new.resolved_at := old.resolved_at;
  end if;
  return new;
end $$;

drop trigger if exists sk_resolved_at on public.reports;
create trigger sk_resolved_at before insert or update on public.reports
for each row execute function public.set_resolved_at();
