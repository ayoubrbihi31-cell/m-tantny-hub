import { createClient } from "@/lib/supabase/server";
import { CATS } from "@/lib/store";
import { matches } from "@/lib/search";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return Response.json([]);
  const { data } = await (await createClient()).from("store_products").select("*");
  const found = (data ?? []).filter((p) => matches([p.name, CATS[p.category], p.specs, p.description, p.options].join(" "), q));
  return Response.json(found.slice(0, 6).map((p) => ({ id: p.id, name: p.name, price: p.price, image: p.image_url })));
}
