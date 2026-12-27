import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CATS, PHONE } from "@/lib/store";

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
        <img src="/hero2.jpg" alt="دراجة كهربائية وسكوتر ودراجة نارية" />
        <div className="p-4">
          <h1 className="text-2xl font-black">اختيارك الأمثل <span className="green">للتسوق الذكي</span></h1>
          <p className="mt-1 text-sm opacity-80">دراجات وسكوترات وسيارات أطفال، والدفع عند الاستلام.</p>
          <div className="mt-3 flex gap-2"><Link href="/#products" className="btn">🛒 تسوق الآن</Link><a href={`https://wa.me/${PHONE}`} className="chip">اطلب عبر واتساب</a></div>
        </div>
      </section>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs font-bold sm:grid-cols-4">
        {["🚚 توصيل لجميع المدن", "💵 الدفع عند الاستلام", "🎧 دعم عبر واتساب", "🎁 عروض مميزة"].map((t) => <div key={t} className="card">{t}</div>)}
      </div>
      <h2 className="title">أقسام المتجر</h2>
      <nav className="grid grid-cols-3 gap-2 sm:grid-cols-7">
        {Object.entries(CATS).map(([k, v]) => (
          <Link key={k} href={`/?c=${k}#products`} className="cat">
            {k === "toy" ? <span className="toy">🧸</span> : <img src={`/${k}.jpg`} alt="" />}<b>{v}</b>
          </Link>
        ))}
      </nav>
      <div id="offers" className="mt-3 grid gap-2 sm:grid-cols-3">
        {[["🛵 التوصيل مجاني", "لكل أنحاء المغرب"], ["🏆 الأكثر مبيعاً", "اسأل عن المنتجات المطلوبة"], ["🎁 عروض خيالية، خصم حتى 50%", "اضغط لمعرفة العروض"]].map(([t, d]) => (
          <a key={t} className="banner" href={`https://wa.me/${PHONE}?text=${encodeURIComponent("السلام، بغيت نعرف على: " + t)}`}>{t}<small>{d} ←</small></a>
        ))}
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
      {!data?.length && (
        <div className="card mt-4 text-center"><p>المنتجات ديال هاد القسم غادي تتزاد قريباً.</p>
          <a className="btn mt-3 inline-block" href={`https://wa.me/${PHONE}?text=${encodeURIComponent("السلام، بغيت نسول على " + (c && CATS[c] ? CATS[c] : "المنتجات"))}`}>سولنا فواتساب</a></div>
      )}
    </div>
  );
}
