import Link from "next/link";
import { ArticleForm } from "@/components/article-form";
import { RememberOwner } from "@/components/admin-link";
import { signOut } from "@/app/actions";
import { CATS } from "@/lib/store";
import { ImageInput } from "@/components/image-input";
import { Submit } from "@/components/submit";
import { admin, saveProduct, removeProduct, saveOrder, saveReview, saveSettings } from "./actions";
import { getSettings } from "@/lib/settings";
import { GROUPS } from "@/lib/settings-fields";
import { Notifications } from "@/components/notifications";

const STATUS = { new: "جديد", confirmed: "مؤكد", preparing: "كيتوجد", shipping: "خرج للتوصيل", delivered: "تم التوصيل", cancelled: "ملغى" };
const TABS = { home: "📊 الإحصائيات", orders: "📦 الطلبات", products: "🛍️ المنتجات", add: "➕ إضافة", customers: "👥 الزبائن", suppliers: "🚚 الموردون", messages: "✉️ الرسائل", reviews: "⭐ التقييمات", settings: "⚙️ الإعدادات", magazine: "📰 المجلة" };

function Fields({ p }: { p?: any }) {
  return (
    <>
      <input name="name" placeholder="الاسم" defaultValue={p?.name} required className="field" />
      <select name="category" defaultValue={p?.category} className="field">{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <label>الثمن<input name="price" type="number" min="0" defaultValue={p?.price} required className="field" /></label>
      <label>الثمن قبل التخفيض (اختياري)<input name="old_price" type="number" min="0" defaultValue={p?.old_price ?? ""} className="field" /></label>
      <label>عمولتك<input name="commission" type="number" min="0" required={!p} placeholder={p ? "خليها خاوية إلا ما تبدلات" : ""} className="field" /></label>
      <input name="supplier" placeholder="المورد (اختياري)" className="field" />
      <label>الصور (حتى لـ6، اللولة هي الرئيسية، واختيار صور جديدة كيبدل القديمة)<ImageInput /></label>
      <input name="image_url" type="url" placeholder="أو رابط صورة" className="field" />
      <input name="options" placeholder="الألوان والأحجام" defaultValue={p?.options ?? ""} className="field" />
      <textarea name="description" placeholder="الوصف" defaultValue={p?.description ?? ""} className="field" />
      <textarea name="specs" placeholder="المواصفات" defaultValue={p?.specs ?? ""} className="field" />
    </>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ s?: string; tab?: string; m?: string; q?: string; t?: string }> }) {
  const { tab = "home", m, q = "", t, s } = await searchParams;
  const settings = tab === "settings" ? await getSettings() : {};
  const db = await admin();
  const orders = (await db.from("store_orders").select("*").order("created_at", { ascending: false })).data ?? [];
  const live = orders.filter((o) => o.status !== "cancelled");
  const delivered = orders.filter((o) => o.status === "delivered");
  const earned = (o: any) => o.status === "delivered" && o.supplier_confirmed;
  const sum = (l: any[], k: string) => l.reduce((a, o) => a + Number(o[k]), 0);
  const customers = [...new Map(orders.map((o) => [o.phone, o])).values()];
  const rows = async (table: string) => (await db.from(table).select("*").order("id", { ascending: false })).data ?? [];
  return (
    <div className="wrap admin pb-10">
      <RememberOwner />
      <header className="flex items-center justify-between"><h1 className="text-xl font-black">لوحة إدارة M-TANTNY</h1><span className="flex gap-1"><Link href="/" className="chip text-sm">شوف المتجر</Link><form action={signOut}><button className="chip text-sm">خروج</button></form></span></header>
      <Notifications />
      <nav className="strip">{Object.entries(TABS).map(([k, v]) => <Link key={k} href={`/admin?tab=${k}`} className={tab === k ? "btn" : "chip"}>{v}</Link>)}</nav>
      {m && <p className="card mb-2 font-bold">{m === "ok" ? "✅ تم الحفظ بنجاح" : "❌ وقع خطأ، ما تحفظش كلشي. تأكد وعاود."}</p>}
      {tab === "home" && await (async () => {
        const products = await rows("store_products");
        const days = [...Array(14)].map((_, i) => new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10));
        const perDay = days.map((d) => sum(live.filter((o) => o.created_at.startsWith(d)), "total"));
        const top = Object.entries(live.reduce((a: Record<string, number>, o) => ({ ...a, [o.product_name]: (a[o.product_name] ?? 0) + o.quantity }), {} as Record<string, number>)).sort((a, b) => b[1] - a[1]).slice(0, 5);
        const todo = [[orders.filter((o) => o.status === "new").length, "طلبات جديدة كتسنى التأكيد", "orders"], [(await rows("reviews")).filter((r) => !r.approved).length, "تقييمات كتسنى المراجعة", "reviews"], [(await rows("messages")).length, "رسائل الزبائن", "messages"]] as const;
        return (
          <div className="grid gap-3">
            <Link href="/admin?tab=add" className="btn">➕ إضافة منتج جديد</Link>
            <div className="grid grid-cols-2 gap-2">
              {[["قيمة طلبات اليوم", `${perDay[13]} DH`], ["المنتجات", products.length], ["كل الطلبات", orders.length], ["ملغاة", orders.length - live.length], ["مبيعات موصلة", `${sum(delivered, "total")} DH`], ["عمولة مستحقة", `${sum(orders.filter(earned), "commission")} DH`], ["عمولة متوقعة", `${sum(live.filter((o) => !earned(o)), "commission")} DH`], ["الزبائن", customers.length]].map(([a, b]) => <div key={a} className="card">{a}<b className="green block text-xl">{b}</b></div>)}
            </div>
            {todo.map(([n, label, to]) => <Link key={to} href={`/admin?tab=${to}`} className="card flex justify-between"><span>{label}</span><b className="green">{n} ←</b></Link>)}
            <div className="card">قيمة الطلبات فآخر 14 يوم
              <div className="mt-2 flex h-32 items-end gap-1" dir="ltr">{perDay.map((v, i) => <div key={days[i]} title={`${days[i]}: ${v} DH`} className="flex-1 rounded-t bg-[#4caf17]" style={{ height: `${Math.max(2, (v / Math.max(1, ...perDay)) * 100)}%` }} />)}</div>
            </div>
            <div className="card">المنتجات الأكثر طلباً{top.length ? top.map(([n, c]) => <p key={n} className="flex justify-between"><span>{n}</span><b>{c}</b></p>) : <p>مازال ما كاين طلبات.</p>}</div>
          </div>
        );
      })()}
      {tab === "settings" && (!s || !GROUPS[s] ? (
        <div className="grid gap-2">{Object.entries(GROUPS).map(([k, g]) => <Link key={k} href={`/admin?tab=settings&s=${k}`} className="card flex justify-between"><b>{g.title}</b><span>←</span></Link>)}</div>
      ) : (
        <form action={saveSettings} key={s} className="grid gap-2">
          <Link href="/admin?tab=settings" className="chip">→ رجوع للإعدادات</Link>
          <h2 className="font-black">{GROUPS[s].title}</h2>
          <input type="hidden" name="group" value={s} />
          {GROUPS[s].fields.map(([k, label]) => <label key={k}>{label}<textarea name={k} defaultValue={settings[k]} rows={s === "about" ? 3 : 1} maxLength={2000} className="field" /></label>)}
          <Submit>حفظ</Submit>
        </form>
      ))}
      {tab === "orders" && (
        <>
          <form className="flex gap-2"><input type="hidden" name="tab" value="orders" /><input name="q" defaultValue={q} placeholder="الاسم أو الهاتف" className="field" /><button className="btn">بحث</button></form>
          <a className="chip mt-2 inline-block" href="/admin/export">تصدير CSV</a>
          {orders.filter((o) => o.full_name.includes(q) || o.phone.includes(q)).map((o) => (
            <form action={saveOrder} key={`${o.id}-${o.status}-${o.supplier_confirmed}`} className="card mt-2 grid gap-1">
              <input type="hidden" name="id" value={o.id} />
              <b>{o.product_name} × {o.quantity}: {o.total} DH</b>
              <div>{o.full_name} | <a href={`tel:${o.phone}`} dir="ltr">{o.phone}</a></div><div>{o.city}، {o.address}</div>
              <select name="status" defaultValue={o.status} className="field">{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <label><input type="checkbox" name="ok" defaultChecked={o.supplier_confirmed} /> المورد أكد العمولة</label>
              <Submit>حفظ</Submit>
            </form>
          ))}
        </>
      )}
      {tab === "add" && <form key={t} action={saveProduct} className="grid gap-2"><Fields /><Submit>إضافة المنتج</Submit></form>}
      {tab === "products" && (await rows("store_products")).map((p) => (
        <details key={p.id} className="card mt-2">
          <summary>{p.image_url && <img src={p.image_url} alt="" className="ml-2 inline h-10 w-10 rounded object-cover" />}{p.name}: {p.price} DH ✏️</summary>
          <form action={saveProduct} className="mt-2 grid gap-2"><input type="hidden" name="id" value={p.id} /><Fields p={p} /><Submit>حفظ التعديل</Submit></form>
          <form action={removeProduct} className="mt-2"><input type="hidden" name="id" value={p.id} /><Submit className="chip" ask="واش متأكد بغيتي تمسح المنتج؟">🗑️ حذف</Submit></form>
        </details>
      ))}
      {tab === "reviews" && (await rows("reviews")).map((x) => (
        <form action={saveReview} key={`${x.id}-${x.approved}`} className="card mt-2 grid gap-1">
          <input type="hidden" name="id" value={x.id} />
          <b>{"★".repeat(x.rating)} {x.name} {x.approved ? "(ظاهر)" : "(كيتسنى)"}</b><p>{x.body}</p>
          <input name="reply" defaultValue={x.reply ?? ""} placeholder="رد المتجر (اختياري)" className="field" />
          <button name="do" value="show" className="btn">نشر</button><button name="do" value="hide" className="chip">إخفاء</button><button name="do" value="delete" className="chip">حذف</button>
        </form>
      ))}
      {tab === "magazine" && (
        <>
          <details className="card"><summary className="font-bold">➕ مقال جديد</summary><ArticleForm /></details>
          {(await rows("magazine_posts")).map((a) => <details key={`${a.id}-${a.published}`} className="card mt-2"><summary>{a.title} {a.published ? "(منشور)" : "(مخفي)"} ✏️</summary><ArticleForm a={a} /></details>)}
        </>
      )}
      {tab === "customers" && customers.map((o) => <p key={o.phone} className="card mt-2">{o.full_name} | <a href={`tel:${o.phone}`}>{o.phone}</a> | {o.city}</p>)}
      {tab === "suppliers" && (await rows("suppliers")).map((x) => <p key={x.id} className="card mt-2">{x.name}</p>)}
      {tab === "messages" && (await rows("messages")).map((x) => <div key={x.id} className="card mt-2"><b>{x.subject}</b><p>{x.body}</p>{x.name} | <a href={`mailto:${x.email}`}>{x.email}</a></div>)}
    </div>
  );
}
