"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { GROUPS } from "@/lib/settings-fields";

export async function admin() {
  const db = await createClient();
  if (!(await db.rpc("is_store_admin")).data) redirect("/login?next=/admin");
  return db;
}
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const done = (tab: string, ok: boolean): never => redirect(`/admin?tab=${tab}&m=${ok ? "ok" : "error"}&t=${Date.now()}`);

export async function saveProduct(f: FormData) {
  const db = await admin();
  const id = Number(f.get("id")) || 0;
  let image = text(f, "image_url");
  const images: string[] = [];
  for (const file of (f.getAll("file") as File[]).filter((x) => x.size).slice(0, 6)) {
    const path = `${crypto.randomUUID()}.${file.type.split("/")[1] || "jpg"}`;
    const up = await db.storage.from("products").upload(path, file, { contentType: file.type });
    if (up.error) done("products", false);
    images.push(db.storage.from("products").getPublicUrl(path).data.publicUrl);
  }
  if (images.length) image = images[0];
  const row = { name: text(f, "name"), category: text(f, "category"), price: Number(f.get("price")), old_price: Number(f.get("old_price")) || null,
    description: text(f, "description"), specs: text(f, "specs"), options: text(f, "options"), ...(image && { image_url: image, images: images.length ? images : [image] }) };
  const res = id ? await db.from("store_products").update(row).eq("id", id).select("id").single() : await db.from("store_products").insert(row).select("id").single();
  if (res.error) done("products", false);
  const extra: { product_id: number; commission?: number; supplier_id?: number } = { product_id: res.data!.id };
  if (text(f, "commission")) extra.commission = Number(f.get("commission"));
  if (text(f, "supplier")) extra.supplier_id = (await db.from("suppliers").upsert({ name: text(f, "supplier") }, { onConflict: "name" }).select("id").single()).data?.id;
  const side = await db.from("product_private").upsert(extra);
  done("products", !side.error);
}
export async function removeProduct(f: FormData) {
  const { error } = await (await admin()).from("store_products").delete().eq("id", Number(f.get("id")));
  done("products", !error);
}
export async function saveOrder(f: FormData) {
  const { error } = await (await admin()).from("store_orders").update({ status: text(f, "status"), supplier_confirmed: f.get("ok") === "on" }).eq("id", Number(f.get("id")));
  done("orders", !error);
}
export async function saveReview(f: FormData) {
  const db = await admin();
  const id = Number(f.get("id"));
  const res = f.get("do") === "delete" ? await db.from("reviews").delete().eq("id", id) : await db.from("reviews").update({ approved: f.get("do") === "show", reply: text(f, "reply") || null }).eq("id", id);
  done("reviews", !res.error);
}
export async function saveSettings(f: FormData) {
  const db = await admin();
  const g = text(f, "group");
  const rows = (GROUPS[g]?.fields ?? []).map(([key]) => ({ key, value: text(f, key) }));
  const { error } = await db.from("settings").upsert(rows);
  redirect(`/admin?tab=settings&s=${g}&m=${error ? "error" : "ok"}`);
}
export async function saveArticle(f: FormData) {
  const db = await admin();
  const id = Number(f.get("id")) || 0;
  if (f.get("do") === "delete") done("magazine", !(await db.from("magazine_posts").delete().eq("id", id)).error);
  const row: Record<string, unknown> = { title: text(f, "title"), body: text(f, "body"), published: f.get("published") === "on" };
  const file = f.get("file") as File | null;
  if (file && file.size) {
    const path = `${crypto.randomUUID()}.jpg`;
    const up = await db.storage.from("products").upload(path, file, { contentType: file.type });
    if (up.error) done("magazine", false);
    row.image_url = db.storage.from("products").getPublicUrl(path).data.publicUrl;
  }
  const res = id ? await db.from("magazine_posts").update(row).eq("id", id) : await db.from("magazine_posts").insert(row);
  done("magazine", !res.error);
}
