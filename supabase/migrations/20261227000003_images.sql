insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 4194304, array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
create policy "admin uploads product images" on storage.objects for insert to authenticated
with check (bucket_id = 'products' and public.is_store_admin());
