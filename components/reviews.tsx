import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Submit } from "@/components/submit";

const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export async function Reviews({ id, result }: { id: number; result?: string }) {
  const { data } = await (await createClient()).from("reviews").select("id,name,rating,body,verified,reply,created_at").eq("product_id", id).eq("approved", true).order("created_at", { ascending: false });
  const l = data ?? [];
  async function add(f: FormData) {
    "use server";
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const { error } = await (await createClient()).from("reviews").insert({ product_id: id, name: v("name"), phone: v("phone"), rating: Number(v("rating")), body: v("body") });
    redirect(`/product/${id}?r=${error ? (error.code === "23505" ? "dup" : "error") : "ok"}#reviews`);
  }
  return (
    <section id="reviews">
      <h2 className="title">آراء الزبناء</h2>
      {l.length ? (
        <div className="card mb-2">
          <b className="text-3xl">{(l.reduce((a, x) => a + x.rating, 0) / l.length).toFixed(1)}</b> من 5 ({l.length})
          {[5, 4, 3, 2, 1].map((n) => <div key={n} className="flex items-center gap-2 text-sm">{n} ★<progress max={l.length} value={l.filter((x) => x.rating === n).length} className="flex-1" /></div>)}
        </div>
      ) : <p className="mb-2">ما كاين حتى تقييم دابا. كون أول واحد.</p>}
      {l.map((x) => (
        <div key={x.id} className="card mb-2">
          <div className="stars">{stars(x.rating)}</div><b>{x.name}</b> {x.verified && <span className="green text-xs">✔ شراء موثق</span>}
          <p>{x.body}</p><small>{new Date(x.created_at).toLocaleDateString("ar-MA")}</small>
          {x.reply && <p className="mt-1 text-sm"><b>رد المتجر:</b> {x.reply}</p>}
        </div>
      ))}
      {result === "ok" && <p className="card">شكراً! رأيك غادي يبان من بعد المراجعة.</p>}
      {result === "dup" && <p className="card">سبق ليك قيمتي هاد المنتج.</p>}
      {result === "error" && <p className="card">ما تصيفطش التقييم. تأكد من المعلومات.</p>}
      <form action={add} className="mt-2 grid gap-2">
        <select name="rating" required className="field" aria-label="التقييم" defaultValue=""><option value="" disabled>اختار التقييم</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{stars(n)}</option>)}</select>
        <input name="name" placeholder="الاسم" required minLength={2} maxLength={60} className="field" />
        <input name="phone" type="tel" placeholder="رقم الهاتف (ما كيبانش للناس)" required minLength={9} maxLength={20} className="field" />
        <textarea name="body" placeholder="رأيك فالمنتج" required minLength={3} maxLength={1000} className="field" />
        <Submit>صيفط التقييم</Submit>
      </form>
    </section>
  );
}
