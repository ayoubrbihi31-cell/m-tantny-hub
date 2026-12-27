import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import { GROUPS } from "@/lib/settings-fields";
import { Submit } from "@/components/submit";

async function send(f: FormData) {
  "use server";
  const v = (k: string) => String(f.get(k) ?? "").trim();
  const { error } = await (await createClient()).from("messages").insert({ name: v("name"), email: v("email"), subject: v("subject"), body: v("body") });
  redirect(`/?s=${error ? "error" : "ok"}#contact`);
}

export async function HomeSections({ sent }: { sent?: string }) {
  const set = await getSettings();
  const { data } = await (await createClient()).from("reviews").select("id,product_id,name,rating,body,verified,store_products(name)").eq("approved", true).order("created_at", { ascending: false });
  const l: any[] = data ?? [];
  return (
    <>
      <section id="ratings">
        <h2 className="title">⭐ التقييمات</h2>
        {l.length ? (
          <div className="card">
            <b className="text-3xl">{(l.reduce((a, x) => a + x.rating, 0) / l.length).toFixed(1)}</b> من 5 ({l.length})
            {[5, 4, 3, 2, 1].map((n) => <div key={n} className="flex items-center gap-2 text-sm">{n} ★<progress max={l.length} value={l.filter((x) => x.rating === n).length} className="flex-1" /></div>)}
          </div>
        ) : <p className="card">ما كاين حتى تقييم دابا.</p>}
      </section>
      <section id="opinions">
        <h2 className="title">💬 آراء الزبناء</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {l.slice(0, 6).map((x) => (
            <Link key={x.id} href={`/product/${x.product_id}#reviews`} className="card">
              <div className="stars">{"★".repeat(x.rating)}{"☆".repeat(5 - x.rating)}</div><b>{x.name}</b> {x.verified && <span className="green text-xs">✔ شراء موثق</span>}
              <p>{x.body}</p><small>{x.store_products?.name}</small>
            </Link>
          ))}
        </div>
        <p className="mt-2 text-sm">باش تقيّم، <Link href="/products" className="green">ختار المنتج اللي شريتي</Link>.</p>
      </section>
      <section id="about">
        <h2 className="title">ℹ️ من نحن</h2>
        <div className="card">{GROUPS.about.fields.map(([k, t]) => <p key={k} className="mb-2"><b className="block">{t}</b>{set[k]}</p>)}</div>
      </section>
      <section id="contact-us">
        <h2 className="title" id="contact">📞 تواصل معنا</h2>
        <div className="grid grid-cols-3 gap-2 text-center">
          <a className="btn" href={`https://wa.me/${set.whatsapp}`}>واتساب</a><a className="chip" href={`tel:+${set.phone}`}>اتصال</a><a className="chip" href={`mailto:${set.email}`}>إيميل</a>
        </div>
        {sent === "ok" && <p className="card mt-2">وصلتنا رسالتك، شكراً.</p>}
        {sent === "error" && <p className="card mt-2">ما تصيفطاتش الرسالة. عاود أو راسلنا فواتساب.</p>}
        <form action={send} className="mt-2 grid gap-2">
          <input name="name" placeholder="الاسم" required maxLength={80} className="field" />
          <input name="email" type="email" placeholder="البريد الإلكتروني" required className="field" />
          <input name="subject" placeholder="الموضوع" required maxLength={120} className="field" />
          <textarea name="body" placeholder="الرسالة" required maxLength={2000} rows={3} className="field" />
          <Submit>إرسال</Submit>
        </form>
      </section>
    </>
  );
}
