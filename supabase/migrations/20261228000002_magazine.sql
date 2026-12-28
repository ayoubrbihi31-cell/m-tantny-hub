create table public.magazine_posts (id bigint generated always as identity primary key,
  title text not null check (length(title) <= 150), body text not null check (length(body) <= 10000),
  image_url text, published boolean not null default false, created_at timestamptz default now());
alter table public.magazine_posts enable row level security;
create policy read_posts on public.magazine_posts for select using (published);
create policy admin_posts on public.magazine_posts for all using (public.is_store_admin());
grant select on public.magazine_posts to anon;
grant select, insert, update, delete on public.magazine_posts to authenticated;
insert into public.magazine_posts (title, body, image_url, published) values
('كيفاش تختار دراجة لولدك', 'العمر كيعطيك فكرة أولى، ولكن القياس هو الأهم.

تقريباً: عجلة 12 لصغار من 2 لـ4 سنين، وعجلة 16 من 4 لـ7، وعجلة 20 من 6 لـ10.

قبل الشرا، خلي الولد يقدر يحط رجليه فالأرض وهو جالس، وتأكد أن الفرامل ساهلة على يديه. والخوذة ضرورية من النهار الأول.', '/bike.jpg', true),
('5 نصائح باش تعيش بطارية السكوتر أكثر', '1. استعمل الشارجور الأصلي.
2. ما تخليش البطارية تفرغ كاملة.
3. ما تشارجيهاش بلا مراقبة أو طول الليل.
4. خزن السكوتر فبلاصة ناشفة وبعيدة على الحرارة.
5. إلا غتخليه مدة طويلة، شارجيه من وقت لوقت.

وديما تبع التعليمات ديال الشركة المصنعة.', '/scooter.jpg', true),
('السلامة قبل كل خرجة', 'قبل ما تركب، راجع 4 حوايج: الفرامل، نفخ العجلات، شد الكيدون والسرج، والضو إلا كان الحال ظلام.

البس الخوذة، ولبس شي حاجة كتبان، واحترم قانون السير.', '/ebike.jpg', true);
