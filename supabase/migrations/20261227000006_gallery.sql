alter table public.store_products add column if not exists images text[] not null default '{}';
