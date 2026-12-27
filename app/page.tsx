import { getSettings } from "@/lib/settings";
import Link from "next/link";
import { getProducts } from "@/lib/products";
import { CATS } from "@/lib/store";
import { HomeSections } from "@/components/home-sections";
import { Card, Slider } from "@/components/shop";

export default async function Home({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const set = await getSettings();
  const data = (await getProducts()).slice(0, 8);
  return (
    <div className="wrap">
      <Slider />
      <div className="strip"><span>🏅 ضمان الجودة</span><span>🚚 توصيل لجميع المدن</span><span>🎧 دعم عبر واتساب</span><span>💵 الدفع عند الاستلام</span></div>
      <h2 className="title">أقسام المتجر</h2>
      <nav className="grid grid-cols-3 gap-2 sm:grid-cols-7">
        {Object.entries(CATS).map(([k, v]) => <Link key={k} href={`/products?c=${k}`} className="cat">{k === "toy" ? <span className="toy">🧸</span> : <img src={`/${k}.jpg`} alt="" />}<b>{v} ←</b></Link>)}
      </nav>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Link href="/offers" className="promo bg-[#e11d48]">🎁<b>العروض</b><small>شوف التخفيضات</small></Link>
        <Link href="/products?sort=low" className="promo bg-[#2563eb]">🏷️<b>أحسن الأثمنة</b><small>من الأقل</small></Link>
        <a href={`https://wa.me/${set.whatsapp}`} className="promo bg-[#15803d]">🛵<b>التوصيل مجاني</b><small>لكل المغرب</small></a>
      </div>
      {data.length > 4 && data.some((p) => p.old_price > p.price) && <><h2 className="title">🔥 العروض المميزة</h2><div className="grid2">{data.filter((p) => p.old_price > p.price).map((p) => <Card key={p.id} p={p} />)}</div></>}
      <h2 className="title">⭐ أحدث المنتجات</h2>
      <div className="grid2">{data.map((p) => <Card key={p.id} p={p} />)}</div>
      <Link href="/products" className="chip mt-3 inline-block">عرض الكل ←</Link>
      <HomeSections sent={s} />
    </div>
  );
}
