import { matches } from "@/lib/search";
import { CATS } from "@/lib/store";
import { createClient } from "@/lib/supabase/server";

export async function getProducts(c?: string, q?: string, sort?: string, min?: string, max?: string) {
  const db = await createClient();
  let query = db.from("store_products").select("*");
  if (c) query = query.eq("category", c);
  if (Number(min) > 0) query = query.gte("price", Number(min));
  if (Number(max) > 0) query = query.lte("price", Number(max));
  const { data } = await (sort === "low" ? query.order("price") : sort === "high" ? query.order("price", { ascending: false }) : query.order("created_at", { ascending: false }));
  const { data: r } = await db.from("reviews").select("product_id,rating").eq("approved", true);
  return (data ?? []).filter((p) => !q || matches([p.name, CATS[p.category], p.specs, p.description, p.options].join(" "), q)).map((p) => {
    const l = (r ?? []).filter((x) => x.product_id === p.id);
    return { ...p, reviews: l.length, stars: l.length ? l.reduce((a, x) => a + x.rating, 0) / l.length : 0 };
  });
}
