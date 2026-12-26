import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CATS } from "@/lib/store";

async function admin() {
  const db = await createClient();
  const { data } = await db.rpc("is_store_admin");
  if (!data) redirect("/login?next=/admin");
  return db;
}
async function addProduct(f: FormData) {
  "use server";
  const db = await admin();
  const v = (k: string) => String(f.get(k) ?? "").trim();
  const { data: p, error } = await db.from("store_products").insert({ name: v("name"), category: v("category"), price: Number(v("price")), image_url: v("image_url"), description: v("description"), options: v("options") }).select("id").single();
  if (error) throw error;
  let supplier_id = null;
  if (v("supplier")) supplier_id = (await db.from("suppliers").upsert({ name: v("supplier") }, { onConflict: "name" }).select("id").single()).data?.id;
  await db.from("product_private").insert({ product_id: p.id, commission: Number(v("commission")), supplier_id });
  revalidatePath("/admin");
}
async function remove(f: FormData) {
  "use server";
  await (await admin()).from("store_products").delete().eq("id", Number(f.get("id")));
  revalidatePath("/admin");
}
async function update(f: FormData) {
  "use server";
  await (await admin()).from("store_orders").update({ status: String(f.get("status")), supplier_confirmed: f.get("ok") === "on" }).eq("id", Number(f.get("id")));
  revalidatePath("/admin");
}
const STATUS = { new: "جديد", confirmed: "مؤكد", delivered: "تم التوصيل", cancelled: "ملغى" };

export default async function Admin() {
  const db = await admin();
  const { data: orders } = await db.from("store_orders").select("*").order("created_at", { ascending: false });
  const { data: products } = await db.from("store_products").select("id,name,price").order("id");
  const sum = (ok: boolean) => (orders ?? []).filter((o) => o.status !== "cancelled" && (o.status === "delivered" && o.supplier_confirmed) === ok).reduce((t, o) => t + Number(o.commission), 0);
  return (
    <div className="wrap">
      <h1 className="text-2xl font-black">لوحة الإدارة</h1>
      <p className="my-2">عمولة متوقعة: {sum(false)} درهم | عمولة مستحقة: {sum(true)} درهم</p>
      <h2 className="mt-4 font-bold">الطلبات</h2>
      {orders?.map((o) => (
        <form action={update} key={o.id} className="card mt-2">
          <input type="hidden" name="id" value={o.id} />
          <b>{o.product_name} × {o.quantity}: {o.total} درهم</b>
          <div>{o.full_name} | <a href={`tel:${o.phone}`}>{o.phone}</a> | {o.city}، {o.address}</div>
          <select name="status" defaultValue={o.status} className="field">{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <label className="block"><input type="checkbox" name="ok" defaultChecked={o.supplier_confirmed} /> المورد أكد العمولة</label>
          <button className="btn">حفظ</button>
        </form>
      ))}
      <h2 className="mt-6 font-bold">إضافة منتج</h2>
      <form action={addProduct} className="grid gap-2">
        <input name="name" placeholder="الاسم" required className="field" />
        <select name="category" className="field">{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input name="price" type="number" min="0" placeholder="السعر" required className="field" />
        <input name="commission" type="number" min="0" placeholder="عمولتك" required className="field" />
        <input name="supplier" placeholder="المورد" className="field" />
        <input name="image_url" type="url" placeholder="رابط الصورة" className="field" />
        <input name="options" placeholder="الألوان والأحجام" className="field" />
        <textarea name="description" placeholder="الوصف والمواصفات" className="field" />
        <button className="btn">إضافة</button>
      </form>
      {products?.map((p) => (
        <form action={remove} key={p.id} className="mt-2 flex justify-between"><input type="hidden" name="id" value={p.id} /><span>{p.name}: {p.price} درهم</span><button className="chip">حذف</button></form>
      ))}
    </div>
  );
}
