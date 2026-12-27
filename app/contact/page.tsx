import { getSettings } from "@/lib/settings";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function send(f: FormData) {
  "use server";
  const v = (k: string) => String(f.get(k) ?? "").trim();
  const { error } = await (await createClient()).from("messages").insert({ name: v("name"), email: v("email"), subject: v("subject"), body: v("body") });
  redirect(`/contact?s=${error ? "error" : "ok"}`);
}
export default async function Contact({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const set = await getSettings();
  return (
    <div className="wrap grid max-w-xl gap-2">
      <h1 className="title">اتصل بنا</h1>
      <a className="btn" href={`https://wa.me/${set.whatsapp}`}>💬 واتساب</a>
      <a className="chip text-center" href={`tel:+${set.phone}`}>📞 +{set.phone}</a>
      <a className="chip text-center" href={`mailto:${set.email}`}>✉️ {set.email}</a>
      {s === "ok" && <p className="card">وصلتنا رسالتك، شكراً. غادي نجاوبوك.</p>}
      {s === "error" && <p className="card">ما تصيفطاتش الرسالة. عاود أو راسلنا فواتساب.</p>}
      <form action={send} className="mt-3 grid gap-2">
        <input name="name" placeholder="الاسم" required maxLength={80} className="field" />
        <input name="email" type="email" placeholder="البريد الإلكتروني" required className="field" />
        <input name="subject" placeholder="الموضوع" required maxLength={120} className="field" />
        <textarea name="body" placeholder="الرسالة" required maxLength={2000} rows={4} className="field" />
        <button className="btn">إرسال</button>
      </form>
    </div>
  );
}
