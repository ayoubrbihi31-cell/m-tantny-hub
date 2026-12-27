create table public.settings (key text primary key, value text not null check (length(value) <= 2000));
alter table public.settings enable row level security;
create policy read_settings on public.settings for select using (true);
create policy admin_settings on public.settings for all using (public.is_store_admin());
grant select on public.settings to anon;
grant select, insert, update, delete on public.settings to authenticated;
