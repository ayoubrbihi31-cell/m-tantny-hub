import { getSettings } from "@/lib/settings";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Success({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const set = await getSettings();
  const { data: o } = id ? await (await createClient()).rpc("get_order", { cid: id }) : { data: null };
  if (!o) return <div className="wrap"><p>ما لقيناش هاد الطلب.</p><Link href="/" className="btn">الرئيسية</Link></div>;
  return (
    <div className="wrap max-w-xl text-center">
      <h1 className="mt-4 text-3xl font-black">شكراً لثقتك بنا ❤️</h1>
      <p className="my-3">لقد توصلنا بطلبك بنجاح! نشكرك على اختيار متجرنا، وسنتواصل معك هاتفياً لتأكيد تفاصيل طلبك قبل الشحن.</p>
      <div className="card text-right">
        <p>رقم الطلب: <b className="green">{o.number}</b></p><p>الاسم: {o.name}</p>
        {o.items.map((i: any, n: number) => <p key={n}>{i.name} × {i.q}: {i.total} DH</p>)}
        <p className="font-black">المجموع: {o.total} DH</p><p>طريقة الدفع: الدفع عند الاستلام</p>
      </div>
      <div className="mt-3 grid gap-2"><Link href="/" className="btn">العودة إلى الصفحة الرئيسية</Link><Link href="/products" className="chip">متابعة التسوق</Link><Link href="/track" className="chip">📦 تتبع طلبك</Link>
        <a className="chip" href={`https://wa.me/${set.whatsapp}?text=${encodeURIComponent("السلام، طلبي رقم " + o.number)}`}>التواصل عبر WhatsApp</a></div>
    </div>
  );
}
