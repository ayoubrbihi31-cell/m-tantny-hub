alter table public.store_products add column if not exists old_price numeric;
alter table public.store_products add column if not exists specs text;
create table public.checkouts (id uuid primary key, number bigint generated always as identity (start with 1001), created_at timestamptz default now());
alter table public.store_orders add column checkout_id uuid references public.checkouts;
create table public.messages (id bigint generated always as identity primary key,
  name text not null check (length(name) <= 80), email text not null check (length(email) <= 120),
  subject text not null check (length(subject) <= 120), body text not null check (length(body) <= 2000), created_at timestamptz default now());
alter table public.checkouts enable row level security;
alter table public.messages enable row level security;
create policy send_message on public.messages for insert with check (true);
create policy admin_messages on public.messages for all using (public.is_store_admin());
grant insert on public.messages to anon, authenticated;
grant select on public.messages to authenticated;
drop policy add_order on public.store_orders;

create function public.place_order(cid uuid, items jsonb, full_name text, phone text, city text, address text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if jsonb_array_length(items) not between 1 and 20 then raise exception 'bad cart'; end if;
  insert into public.checkouts (id) values (cid) on conflict do nothing;
  if not found then return; end if;
  insert into public.store_orders (checkout_id, product_id, quantity, full_name, phone, city, address)
  select cid, (i->>'id')::bigint, (i->>'q')::int, place_order.full_name, place_order.phone, place_order.city, place_order.address
  from jsonb_array_elements(items) i;
end $$;

create function public.get_order(cid uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('number', c.number, 'name', min(o.full_name), 'total', sum(o.total),
    'items', jsonb_agg(jsonb_build_object('name', o.product_name, 'q', o.quantity, 'total', o.total)))
  from public.checkouts c join public.store_orders o on o.checkout_id = c.id where c.id = cid group by c.number $$;
grant execute on function public.place_order, public.get_order to anon, authenticated;
