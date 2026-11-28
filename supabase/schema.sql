-- Pode rodar quantas vezes quiser
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, goal text,
  updated_at timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists "perfil do dono" on public.profiles;
create policy "perfil do dono" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
