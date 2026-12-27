import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PHONE } from "@/lib/store";
import { Buy } from "@/components/shop";

export default async function Product({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: p } = await (await createClient()).from("store_products").select("*").eq("id", Number(id)).single();
  if (!p) notFound();
  return (
    <div className="wrap max-w-xl">
      {p.image_url && <img src={p.image_url} alt={p.name} className="w-full rounded-xl bg-white" />}
      <h1 className="mt-3 text-2xl font-black">{p.name}</h1>
      <div className="text-xl">{p.price} درهم</div>
      <p className="my-2 whitespace-pre-line">{p.description}</p>
      <a className="chip inline-block" href={`https://wa.me/${PHONE}?text=${encodeURIComponent("أريد الاستفسار عن " + p.name)}`}>واتساب</a>
      {p.old_price > p.price && <s className="block opacity-60">{p.old_price} DH</s>}
      {p.specs && <><h2 className="title">المواصفات</h2><p className="whitespace-pre-line">{p.specs}</p></>}
      {p.options && <p>الألوان والأحجام: {p.options}</p>}
      <div className="mt-4"><Buy p={p} /></div>
    </div>
  );
}
