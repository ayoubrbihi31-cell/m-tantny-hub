import { getProducts } from "@/lib/products";
import { Card } from "@/components/shop";

export async function Related({ id, category, price }: { id: number; category: string; price: number }) {
  const all = (await getProducts()).filter((p) => p.id !== id);
  const score = (p: any) => (p.category === category ? 0 : 1e9) + Math.abs(p.price - price);
  const list = all.sort((a, b) => score(a) - score(b)).slice(0, 4);
  if (!list.length) return null;
  return (
    <section>
      <h2 className="title">منتجات مشابهة</h2>
      <div className="grid2">{list.map((p) => <Card key={p.id} p={p} />)}</div>
    </section>
  );
}
