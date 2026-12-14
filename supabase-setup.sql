-- Sokaklar Dönüşüyor okul takip uygulaması
-- Supabase > SQL Editor bölümünde bu dosyanın tamamını bir kez çalıştırın.

create table if not exists public.school_tracker_state (
  id integer primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.school_tracker_state enable row level security;

grant select on public.school_tracker_state to anon, authenticated;
grant insert, update on public.school_tracker_state to authenticated;

drop policy if exists "Public can read school tracker" on public.school_tracker_state;
create policy "Public can read school tracker"
on public.school_tracker_state
for select
to anon, authenticated
using (true);

drop policy if exists "Signed-in users can insert school tracker" on public.school_tracker_state;
create policy "Signed-in users can insert school tracker"
on public.school_tracker_state
for insert
to authenticated
with check (auth.uid() is not null);

drop policy if exists "Signed-in users can update school tracker" on public.school_tracker_state;
create policy "Signed-in users can update school tracker"
on public.school_tracker_state
for update
to authenticated
using (auth.uid() is not null)
with check (auth.uid() is not null);

do $$
begin
  alter publication supabase_realtime add table public.school_tracker_state;
exception
  when duplicate_object then null;
end $$;
