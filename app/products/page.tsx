import Link from "next/link";
import { getProducts } from "@/lib/products";
import { CATS } from "@/lib/store";
import { Card } from "@/components/shop";

export default async function Products({ searchParams }: { searchParams: Promise<{ c?: string; q?: string; sort?: string }> }) {
  const { c, q, sort } = await searchParams;
  const data = await getProducts(c, q, sort);
  return (
    <div className="wrap">
      <h1 className="title">{(c && CATS[c]) || "جميع المنتجات"}</h1>
      <nav className="strip"><Link href="/products" className="chip">الكل</Link>{Object.entries(CATS).map(([k, v]) => <Link key={k} href={`/products?c=${k}`} className={c === k ? "btn" : "chip"}>{v}</Link>)}</nav>
      <form className="my-2 flex gap-2">{c && <input type="hidden" name="c" value={c} />}{q && <input type="hidden" name="q" value={q} />}
        <select name="sort" defaultValue={sort} className="field"><option value="">الأحدث</option><option value="low">الثمن: من الأقل</option><option value="high">الثمن: من الأعلى</option></select><button className="btn">رتب</button></form>
      <div className="grid2">{data.map((p) => <Card key={p.id} p={p} />)}</div>
      {!data.length && <p>ما كاين حتى منتج هنا دابا.</p>}
    </div>
  );
}
