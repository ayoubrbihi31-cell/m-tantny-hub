import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PHONE } from "@/lib/store";

export default async function Product({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ s?: string }> }) {
  const { id } = await params;
  const { s } = await searchParams;
  const { data: p } = await (await createClient()).from("store_products").select("*").eq("id", Number(id)).single();
  if (!p) notFound();
  async function order(f: FormData) {
    "use server";
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const { error } = await (await createClient()).from("store_orders").insert({ product_id: Number(id), full_name: v("full_name"), phone: v("phone"), city: v("city"), address: [v("address"), v("choice")].filter(Boolean).join(" | "), quantity: Number(v("quantity")) });
    redirect(`/product/${id}?s=${error ? "error" : "ok"}`);
  }
  return (
    <div className="wrap max-w-xl">
      {p.image_url && <img src={p.image_url} alt={p.name} className="w-full rounded-xl bg-white" />}
      <h1 className="mt-3 text-2xl font-black">{p.name}</h1>
      <div className="text-xl">{p.price} درهم</div>
      <p className="my-2 whitespace-pre-line">{p.description}</p>
      <a className="chip inline-block" href={`https://wa.me/${PHONE}?text=${encodeURIComponent("أريد الاستفسار عن " + p.name)}`}>واتساب</a>
      {s === "ok" && <p className="mt-3 font-bold text-green-400">وصلنا طلبك، سنتصل بك لتأكيده.</p>}
      {s === "error" && <p className="mt-3 font-bold text-red-400">لم يُرسل الطلب. راجع المعلومات وحاول مجدداً.</p>}
      <form action={order} className="mt-4 grid gap-2">
        <input name="full_name" placeholder="الاسم الكامل" required className="field" />
        <input name="phone" type="tel" placeholder="رقم الهاتف" required className="field" />
        <input name="city" placeholder="المدينة" required className="field" />
        <input name="address" placeholder="العنوان" required className="field" />
        {p.options && <input name="choice" placeholder={`اللون أو الحجم: ${p.options}`} className="field" />}
        <input name="quantity" type="number" min="1" max="20" defaultValue="1" aria-label="الكمية" className="field" />
        <button className="btn">اطلب الآن (الدفع عند الاستلام)</button>
      </form>
    </div>
  );
}
