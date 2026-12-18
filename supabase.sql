-- Run once in the SQL Editor of a new Supabase project.
begin;
create table if not exists public.dana_wishes (
  id bigint generated always as identity primary key,
  name text not null check (length(trim(name)) between 1 and 40),
  message text not null check (length(trim(message)) between 1 and 300)
);
alter table public.dana_wishes enable row level security;
revoke all on public.dana_wishes from public, anon, authenticated;
grant select, insert(name,message) on public.dana_wishes to anon;
drop policy if exists dana_invite on public.dana_wishes;
create policy dana_invite on public.dana_wishes for all to anon
using (encode(sha256(convert_to(current_setting('request.headers',true)::json->>'x-card-key','UTF8')),'hex') = 'ff4bd05875f0d44002681c2c851f4d28d41bd051182f199eec8485d52e6e6a91');
commit;
