import { Related } from "@/components/related";
import { getSettings } from "@/lib/settings";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Reviews } from "@/components/reviews";
import { Gallery } from "@/components/gallery";
import { Buy } from "@/components/shop";

export default async function Product({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string }> }) {
  const { id } = await params;
  const { r } = await searchParams;
  const set = await getSettings();
  const { data: p } = await (await createClient()).from("store_products").select("*").eq("id", Number(id)).single();
  if (!p) notFound();
  return (
    <div className="wrap max-w-xl">
      {p.image_url && <Gallery images={p.images?.length ? p.images : [p.image_url]} name={p.name} />}
      <h1 className="mt-3 text-2xl font-black">{p.name}</h1>
      <div className="text-xl">{p.price} درهم {p.old_price > p.price && <s className="text-base opacity-60">{p.old_price}</s>}</div>
      <p className="my-2 whitespace-pre-line">{p.description}</p>
      <a className="chip inline-block" href={`https://wa.me/${set.whatsapp}?text=${encodeURIComponent("أريد الاستفسار عن " + p.name)}`}>واتساب</a>
      {p.specs && <><h2 className="title">المواصفات</h2><p className="whitespace-pre-line">{p.specs}</p></>}
      {p.options && <p>الألوان والأحجام: {p.options}</p>}
      <div className="mt-4"><Buy p={p} /></div>
      <Reviews id={p.id} result={r} />
      <Related id={p.id} category={p.category} price={p.price} />
    </div>
  );
}
