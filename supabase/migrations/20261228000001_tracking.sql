alter table public.store_orders drop constraint store_orders_status_check;
alter table public.store_orders add constraint store_orders_status_check check (status in ('new','confirmed','preparing','shipping','delivered','cancelled'));
create table public.order_events (order_id bigint not null references public.store_orders on delete cascade, status text not null, at timestamptz not null default now());
alter table public.order_events enable row level security;
create policy admin_events on public.order_events for select using (public.is_store_admin());
grant select on public.order_events to authenticated;
insert into public.order_events (order_id, status, at) select id, 'new', created_at from public.store_orders;
create function public.log_status() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.order_events (order_id, status) values (new.id, new.status);
  end if;
  return new;
end $$;
create trigger trg_log_status after insert or update on public.store_orders for each row execute function public.log_status();
create function public.track_order(num bigint, ph text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_agg(jsonb_build_object('name', o.product_name, 'q', o.quantity, 'total', o.total, 'status', o.status,
    'events', (select jsonb_object_agg(x.status, x.at) from (select status, max(at) as at from public.order_events where order_id = o.id group by status) x)) order by o.id)
  from public.checkouts c join public.store_orders o on o.checkout_id = c.id
  where c.number = num and right(regexp_replace(o.phone, '[^0-9]', '', 'g'), 9) = right(regexp_replace(ph, '[^0-9]', '', 'g'), 9)
    and length(regexp_replace(ph, '[^0-9]', '', 'g')) >= 9 $$;
grant execute on function public.track_order to anon, authenticated;
