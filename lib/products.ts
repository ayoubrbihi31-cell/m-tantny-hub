import { createClient } from "@/lib/supabase/server";

export async function getProducts(c?: string, q?: string, sort?: string) {
  const db = await createClient();
  let query = db.from("store_products").select("*");
  if (c) query = query.eq("category", c);
  if (q) query = query.ilike("name", `%${q}%`);
  const { data } = await (sort === "low" ? query.order("price") : sort === "high" ? query.order("price", { ascending: false }) : query.order("created_at", { ascending: false }));
  return data ?? [];
}
