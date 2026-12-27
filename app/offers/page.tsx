import { getProducts } from "@/lib/products";
import { Card } from "@/components/shop";

export default async function Offers() {
  const data = (await getProducts()).filter((p) => p.old_price > p.price);
  return (
    <div className="wrap"><h1 className="title">🔥 العروض</h1>
      <div className="grid2">{data.map((p) => <Card key={p.id} p={p} />)}</div>
      {!data.length && <p>ما كاين حتى عرض دابا.</p>}
    </div>
  );
}
