import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Article({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: a } = await (await createClient()).from("magazine_posts").select("*").eq("id", Number(id) || 0).eq("published", true).single();
  if (!a) notFound();
  return (
    <article className="wrap max-w-xl">
      {a.image_url && <img src={a.image_url} alt="" className="w-full rounded-xl" />}
      <h1 className="my-3 text-2xl font-black">{a.title}</h1>
      <p className="card whitespace-pre-line leading-8">{a.body}</p>
      <div className="mt-3 flex gap-2"><Link href="/magazine" className="chip">→ المجلة</Link><Link href="/products" className="btn">شوف المنتجات</Link></div>
    </article>
  );
}
