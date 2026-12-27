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
  const { data: p, error } = await db.from("store_products").insert({ name: v("name"), category: v("category"), price: Number(v("price")), image_url: v("image_url"), description: v("description"), options: v("options"), specs: v("specs"), old_price: Number(v("old_price")) || null }).select("id").single();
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
async function edit(f: FormData) {
  "use server";
  const db = await admin();
  const id = Number(f.get("id"));
  const image = String(f.get("image_url") ?? "").trim();
  await db.from("store_products").update({ name: String(f.get("name")), price: Number(f.get("price")), ...(image && { image_url: image }), old_price: Number(f.get("old_price")) || null }).eq("id", id);
  if (f.get("commission")) await db.from("product_private").upsert({ product_id: id, commission: Number(f.get("commission")) });
  revalidatePath("/admin");
}
const STATUS = { new: "جديد", confirmed: "مؤكد", delivered: "تم التوصيل", cancelled: "ملغى" };

export default async function Admin({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const db = await admin();
  const { data: orders } = await db.from("store_orders").select("*").order("created_at", { ascending: false });
  const { data: products } = await db.from("store_products").select("id,name,price,old_price").order("id");
  const { data: suppliers } = await db.from("suppliers").select("*").order("name");
  const delivered = (orders ?? []).filter((o) => o.status === "delivered");
  const customers = [...new Map((orders ?? []).map((o) => [o.phone, o])).values()];
  const sum = (ok: boolean) => (orders ?? []).filter((o) => o.status !== "cancelled" && (o.status === "delivered" && o.supplier_confirmed) === ok).reduce((t, o) => t + Number(o.commission), 0);
  return (
    <div className="wrap">
      <h1 className="text-2xl font-black">لوحة الإدارة</h1>
      <p className="my-2">عمولة متوقعة: {sum(false)} درهم | عمولة مستحقة: {sum(true)} درهم</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="card">الطلبات<b className="block">{orders?.length ?? 0}</b></div>
        <div className="card">تم توصيلها<b className="block">{delivered.length}</b></div>
        <div className="card">المبيعات الموصلة<b className="block">{delivered.reduce((t, o) => t + Number(o.total), 0)} درهم</b></div>
        <div className="card">الزبائن<b className="block">{customers.length}</b></div>
      </div>
      <h2 className="mt-4 font-bold">الطلبات</h2>
      <form className="my-2 flex gap-2"><input name="q" defaultValue={q} placeholder="ابحث بالاسم أو الهاتف" className="field" /><button className="btn">بحث</button></form>
      <a className="chip" href="/admin/export">تصدير الطلبات (CSV)</a>
      {orders?.filter((o) => !q || o.full_name.includes(q) || o.phone.includes(q)).map((o) => (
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
        <input name="old_price" type="number" min="0" placeholder="الثمن قبل التخفيض (اختياري)" className="field" />
        <textarea name="specs" placeholder="المواصفات" className="field" />
        <input name="options" placeholder="الألوان والأحجام" className="field" />
        <textarea name="description" placeholder="الوصف والمواصفات" className="field" />
        <button className="btn">إضافة</button>
      </form>
      <h2 className="mt-6 font-bold">تعديل المنتجات</h2>
      {products?.map((p) => (
        <div key={p.id} className="card mt-2">
          <form action={edit} className="grid gap-2">
            <input type="hidden" name="id" value={p.id} />
            <input name="name" defaultValue={p.name} required className="field" />
            <input name="price" type="number" min="0" defaultValue={p.price} required className="field" />
            <input name="old_price" type="number" min="0" defaultValue={p.old_price ?? ""} placeholder="قبل التخفيض" className="field" />
            <input name="commission" type="number" min="0" placeholder="عمولة جديدة (اختياري)" className="field" />
            <input name="image_url" type="url" placeholder="رابط صورة جديد (اختياري)" className="field" />
            <button className="btn">حفظ</button>
          </form>
          <form action={remove}><input type="hidden" name="id" value={p.id} /><button className="chip mt-2">حذف</button></form>
        </div>
      ))}
      <h2 className="mt-6 font-bold">رسائل الزبائن</h2>
      {(await db.from("messages").select("*").order("id", { ascending: false })).data?.map((m) => <div key={m.id} className="card mt-2"><b>{m.subject}</b><p>{m.body}</p>{m.name} | <a href={`mailto:${m.email}`}>{m.email}</a></div>)}
      <h2 className="mt-6 font-bold">الموردون</h2>
      {suppliers?.map((x) => <p key={x.id}>{x.name}</p>)}
      <h2 className="mt-6 font-bold">الزبائن</h2>
      {customers.map((o) => <p key={o.phone}>{o.full_name} | <a href={`tel:${o.phone}`}>{o.phone}</a> | {o.city}</p>)}
    </div>
  );
}
