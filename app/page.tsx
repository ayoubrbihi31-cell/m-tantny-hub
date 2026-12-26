import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CATS } from "@/lib/store";

export default async function Home({ searchParams }: { searchParams: Promise<{ c?: string; q?: string }> }) {
  const { c, q } = await searchParams;
  const db = await createClient();
  let query = db.from("store_products").select("*").order("created_at", { ascending: false });
  if (c) query = query.eq("category", c);
  if (q) query = query.ilike("name", `%${q}%`);
  const { data } = await query;
  return (
    <div className="wrap">
      <img src="/hero.jpg" alt="M-TANTNY" className="w-full rounded-xl" />
      <h1 className="mt-3 text-2xl font-black">اختيارك الأمثل للتسوق الذكي</h1>
      <form className="mt-3 flex gap-2"><input name="q" defaultValue={q} placeholder="ابحث عن منتج..." className="field" /><button className="btn">بحث</button></form>
      <nav className="mt-4 flex flex-wrap gap-2">
        <Link href="/" className="chip">الكل</Link>
        {Object.entries(CATS).map(([k, v]) => <Link key={k} href={`/?c=${k}`} className="chip">{v}</Link>)}
      </nav>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {data?.map((p) => (
          <Link key={p.id} href={`/product/${p.id}`} className="card">
            {p.image_url && <img src={p.image_url} alt={p.name} className="h-32 w-full object-contain" />}
            <b>{p.name}</b><div>{p.price} درهم</div><span className="btn mt-2 inline-block">اطلب الآن</span>
          </Link>
        ))}
      </div>
      {!data?.length && <p className="mt-4">لا توجد منتجات هنا بعد.</p>}
    </div>
  );
}
