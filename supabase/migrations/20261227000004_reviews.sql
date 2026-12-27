create table public.reviews (id bigint generated always as identity primary key,
  product_id bigint not null references public.store_products on delete cascade,
  name text not null check (length(name) between 2 and 60), phone text not null check (length(phone) between 9 and 20),
  rating int not null check (rating between 1 and 5), body text not null check (length(body) between 3 and 1000),
  verified boolean not null default false, approved boolean not null default false, reply text,
  created_at timestamptz default now(), unique (product_id, phone));
create function public.check_review() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.approved := false; new.reply := null;
  new.verified := exists(select 1 from public.store_orders where product_id = new.product_id and phone = new.phone and status = 'delivered');
  return new;
end $$;
create trigger trg_check_review before insert on public.reviews for each row execute function public.check_review();
alter table public.reviews enable row level security;
create policy read_reviews on public.reviews for select using (approved);
create policy add_review on public.reviews for insert with check (true);
create policy admin_reviews on public.reviews for all using (public.is_store_admin());
revoke all on public.reviews from anon, authenticated;
grant select (id, product_id, name, rating, body, verified, approved, reply, created_at) on public.reviews to anon;
grant insert (product_id, name, phone, rating, body) on public.reviews to anon, authenticated;
grant select, update, delete on public.reviews to authenticated;
