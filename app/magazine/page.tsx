import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Magazine() {
  const { data } = await (await createClient()).from("magazine_posts").select("id,title,body,image_url").eq("published", true).order("id", { ascending: false });
  return (
    <div className="wrap">
      <h1 className="title">📰 مجلة M-TANTNY</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        {data?.map((a) => (
          <Link key={a.id} href={`/magazine/${a.id}`} className="card">
            {a.image_url && <img src={a.image_url} alt="" className="h-40 w-full rounded-lg object-cover" />}
            <b className="mt-2 block">{a.title}</b><p className="text-sm opacity-70">{a.body.slice(0, 90)}…</p><span className="green font-bold">اقرا المقال ←</span>
          </Link>
        ))}
      </div>
      {!data?.length && <p>المقالات جاية قريباً.</p>}
    </div>
  );
}
