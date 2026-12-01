-- YEAR END PARTY 2026
-- Jalankan sekali di Supabase > SQL Editor.
-- RSVP hanya meminta nama; nama tersebut dipublikasikan pada guest list.
-- Kuota dikunci di database agar tidak bisa terlewati saat pendaftaran bersamaan.

create table if not exists public.public_guest_list (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  created_at timestamptz not null default now()
);

alter table public.public_guest_list enable row level security;

drop policy if exists "Anyone can view public guest names" on public.public_guest_list;
create policy "Anyone can view public guest names"
on public.public_guest_list for select
to anon, authenticated
using (true);

revoke all on public.public_guest_list from anon, authenticated;
grant select on public.public_guest_list to anon, authenticated;

create or replace function public.register_event_guest(p_name text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  current_count integer;
begin
  if p_name is null or length(trim(p_name)) = 0 or length(trim(p_name)) > 80 then
    raise exception 'Nama tidak valid. Maksimal 80 karakter.';
  end if;

  -- Lock transaksi supaya pendaftaran bersamaan tidak melewati kuota 24.
  perform pg_advisory_xact_lock(hashtext('year-end-party-2026-capacity'));
  select count(*) into current_count from public.public_guest_list;

  if current_count >= 24 then
    return json_build_object('status', 'full');
  end if;

  insert into public.public_guest_list(display_name)
  values (trim(p_name));

  return json_build_object('status', 'registered');
end;
$$;

revoke all on function public.register_event_guest(text) from public;
grant execute on function public.register_event_guest(text) to anon, authenticated;
