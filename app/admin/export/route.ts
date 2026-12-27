import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const db = await createClient();
  if (!(await db.rpc("is_store_admin")).data) return new Response("forbidden", { status: 403 });
  const { data } = await db.from("store_orders").select("id,created_at,full_name,phone,city,address,product_name,quantity,total,commission,status");
  const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+@-]/, "'$&").replace(/"/g, '""')}"`;
  const rows = data?.length ? [Object.keys(data[0]), ...data.map((r) => Object.values(r))] : [];
  return new Response("\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\n"), { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=orders.csv" } });
}
