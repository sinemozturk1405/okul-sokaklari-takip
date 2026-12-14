-- Sokaklar Dönüşüyor okul takip uygulaması
-- Güncel güvenlik ayarları: tabloyu yalnızca giriş yapmış kullanıcılar okuyup değiştirebilir.
-- Supabase > SQL Editor bölümünde tamamını bir kez daha çalıştırın.

create table if not exists public.school_tracker_state (
  id integer primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.school_tracker_state enable row level security;

-- Önce anonim erişimi ve eski herkese açık okuma politikasını kaldır.
revoke all on table public.school_tracker_state from anon;
revoke all on table public.school_tracker_state from public;
grant select, insert, update on public.school_tracker_state to authenticated;

drop policy if exists "Public can read school tracker" on public.school_tracker_state;
drop policy if exists "Signed-in users can read school tracker" on public.school_tracker_state;
drop policy if exists "Signed-in users can insert school tracker" on public.school_tracker_state;
drop policy if exists "Signed-in users can update school tracker" on public.school_tracker_state;

create policy "Signed-in users can read school tracker"
on public.school_tracker_state
for select
to authenticated
using (auth.uid() is not null);

create policy "Signed-in users can insert school tracker"
on public.school_tracker_state
for insert
to authenticated
with check (auth.uid() is not null);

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
