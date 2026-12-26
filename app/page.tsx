import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CATS } from "@/lib/store";

export default async function Home({ searchParams }: { searchParams: Promise<{ c?: string; q?: string }> }) {
  const { c, q } = await searchParams;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
    return <p className="wrap">المتجر قيد الإعداد: مفاتيح Supabase غير مضافة في Vercel.</p>;
  const db = await createClient();
  let query = db.from("store_products").select("*").order("created_at", { ascending: false });
  if (c) query = query.eq("category", c);
  if (q) query = query.ilike("name", `%${q}%`);
  const { data } = await query;
  return (
    <div className="wrap">
      <section className="hero">
        <img src="/hero.jpg" alt="دراجة كهربائية وسكوتر ودراجة نارية" />
        <div className="p-4"><h1 className="text-4xl font-black italic" dir="ltr">M-TAN<span className="green">TNY</span></h1>
          <p className="font-bold">اختيارك الأمثل للتسوق الذكي!</p>
          <ul className="my-2 text-sm"><li>✅ منتجات عالية الجودة</li><li>✅ أسعار منافسة</li><li>✅ توصيل سريع وآمن</li></ul>
          <a href="#products" className="btn inline-block">🛒 تسوق الآن</a></div>
      </section>
      <div className="strip"><span>🏅 منتجات أصلية</span><span>🎁 عروض مميزة</span><span>🎧 دعم على مدار الساعة</span><span>🚚 توصيل لجميع المدن</span><span>🛡️ الدفع عند الاستلام</span></div>
      <h2 className="title">أقسام المتجر</h2>
      <nav className="grid grid-cols-3 gap-2 sm:grid-cols-7">
        {Object.entries(CATS).map(([k, v]) => (
          <Link key={k} href={`/?c=${k}#products`} className="cat">
            {k === "toy" ? <span className="toy">🧸</span> : <img src={`/${k}.jpg`} alt="" />}<b>{v}</b>
          </Link>
        ))}
      </nav>
      <div id="offers" className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="banner">🛵 التوصيل مجاني<small>لكل أنحاء المغرب</small></div>
        <div className="banner">🏆 الأكثر مبيعاً<small>جودة عالية، ثقة أكبر</small></div>
        <div className="banner">🎁 عروض خيالية، خصم حتى 50%<small>لا تفوت الفرصة!</small></div>
      </div>
      <h2 className="title" id="products">{c && CATS[c] ? CATS[c] : "أحدث المنتجات"}</h2>
      <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="ابحث عن منتج..." className="field" /><button className="btn">بحث</button></form>
      <Link href="/#products" className="chip mt-2 inline-block">عرض الكل</Link>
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
