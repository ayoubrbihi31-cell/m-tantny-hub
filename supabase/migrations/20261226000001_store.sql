create function public.is_store_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;
create table public.suppliers (id bigint generated always as identity primary key, name text not null unique, phone text);
create table public.store_products (id bigint generated always as identity primary key, name text not null, category text not null,
  description text, price numeric not null check (price >= 0), image_url text, options text, created_at timestamptz default now());
create table public.product_private (product_id bigint primary key references public.store_products on delete cascade,
  supplier_id bigint references public.suppliers, commission numeric not null default 0);
create table public.store_orders (id bigint generated always as identity primary key,
  product_id bigint references public.store_products on delete set null, product_name text,
  full_name text not null check (length(full_name) between 2 and 80), phone text not null check (length(phone) between 9 and 20),
  city text not null check (length(city) <= 60), address text not null check (length(address) <= 250),
  quantity int not null check (quantity between 1 and 20), total numeric, commission numeric,
  status text not null default 'new' check (status in ('new','confirmed','delivered','cancelled')),
  supplier_confirmed boolean not null default false, created_at timestamptz default now());
create function public.fill_order() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  select name, price * new.quantity into strict new.product_name, new.total from public.store_products where id = new.product_id;
  new.commission := coalesce((select commission from public.product_private where product_id = new.product_id), 0) * new.quantity;
  new.status := 'new'; new.supplier_confirmed := false;
  return new;
end $$;
create trigger trg_fill_order before insert on public.store_orders for each row execute function public.fill_order();
alter table public.suppliers enable row level security;
alter table public.store_products enable row level security;
alter table public.product_private enable row level security;
alter table public.store_orders enable row level security;
create policy read_products on public.store_products for select using (true);
create policy add_order on public.store_orders for insert with check (true);
create policy a1 on public.suppliers for all using (public.is_store_admin());
create policy a2 on public.store_products for all using (public.is_store_admin());
create policy a3 on public.product_private for all using (public.is_store_admin());
create policy a4 on public.store_orders for all using (public.is_store_admin());
grant select on public.store_products to anon, authenticated;
grant insert on public.store_orders to anon, authenticated;
grant all on public.suppliers, public.store_products, public.product_private, public.store_orders to authenticated;
