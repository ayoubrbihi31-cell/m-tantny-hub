"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export type P = { id: number; name: string; price: number; old_price?: number; image_url?: string; category: string; stars?: number; reviews?: number };

const read = (k: string): any[] => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch { return []; } };
const write = (k: string, v: any[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} window.dispatchEvent(new Event("shop")); };
function useList(k: string) {
  const [l, set] = useState<any[]>([]);
  useEffect(() => { const f = () => set(read(k)); f(); window.addEventListener("shop", f); return () => window.removeEventListener("shop", f); }, [k]);
  return l;
}
export function Count({ k }: { k: "cart" | "fav" }) {
  const l = useList(k);
  return <b className="green">({k === "cart" ? l.reduce((t, x) => t + x.q, 0) : l.length})</b>;
}
export function Card({ p }: { p: P }) {
  const fav = useList("fav").includes(p.id);
  const off = p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
  return (
    <article className="card relative flex flex-col gap-1 text-center">
      {off > 0 && <i className="off">-{off}%</i>}
      <button className="heart" aria-label="المفضلة" onClick={() => write("fav", fav ? read("fav").filter((i) => i !== p.id) : [...read("fav"), p.id])}>{fav ? "💚" : "🤍"}</button>
      <Link href={`/product/${p.id}`}>{p.image_url && <img src={p.image_url} alt={p.name} className="h-32 w-full rounded-lg bg-white object-contain" />}<b className="block text-sm">{p.name}</b></Link>
      {!!p.reviews && <div className="stars">{"★".repeat(Math.round(p.stars!))}{"☆".repeat(5 - Math.round(p.stars!))} <small>({p.reviews})</small></div>}
      <div>{off > 0 && <s className="mx-1 text-xs opacity-60">{p.old_price} DH</s>}<b className="green">{p.price} DH</b></div>
      <Buy p={p} />
      <Link href={`/product/${p.id}`} className="text-xs underline">عرض التفاصيل</Link>
    </article>
  );
}
export function Slider() {
  const [i, set] = useState(0);
  useEffect(() => { const t = setTimeout(() => set((i + 1) % 3), 5000); return () => clearTimeout(t); }, [i]);
  return (
    <div className="hero relative">
      <Link href="/products"><img src={`/s${i + 1}.jpg`} alt="M-TANTNY، تسوق الآن" className="aspect-[4/1] w-full object-contain" /></Link>
      <button className="arrow right-1" aria-label="السابق" onClick={() => set((i + 2) % 3)}>›</button>
      <button className="arrow left-1" aria-label="التالي" onClick={() => set((i + 1) % 3)}>‹</button>
      <div className="flex justify-center gap-2 py-1">{[0, 1, 2].map((n) => <button key={n} aria-label={`صورة ${n + 1}`} onClick={() => set(n)} className={`h-2 w-2 rounded-full ${n === i ? "bg-[#6cf000]" : "bg-white/40"}`} />)}</div>
    </div>
  );
}
export function Favorites({ all }: { all: P[] }) {
  const ids = useList("fav");
  const l = all.filter((p) => ids.includes(p.id));
  return l.length ? <div className="grid2">{l.map((p) => <Card key={p.id} p={p} />)}</div> : <p>المفضلة خاوية. <Link href="/products" className="green">شوف المنتجات</Link></p>;
}
export function Cart({ send }: { send: (f: FormData) => Promise<boolean | void> }) {
  const l = useList("cart");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [cid, setCid] = useState("");
  useEffect(() => setCid(crypto.randomUUID()), []);
  const qty = (id: number, d: number) => write("cart", read("cart").map((x) => (x.id === id ? { ...x, q: Math.min(20, x.q + d) } : x)).filter((x) => x.q > 0));
  async function order(f: FormData) {
    setBusy(true); setMsg("");
    f.set("cid", cid); f.set("items", JSON.stringify(read("cart")));
    try {
      if ((await send(f)) === false) { setMsg("ما تصيفطش الطلب. تأكد من المعلومات وعاود."); setBusy(false); }
    } catch (e: any) {
      if (e?.digest?.startsWith("NEXT_REDIRECT")) { write("cart", []); throw e; }
      setMsg("وقع مشكل فالاتصال. عاود المحاولة."); setBusy(false);
    }
  }
  return (
    <>
      {msg && <p className="card my-2">{msg}</p>}
      {!l.length ? <p>السلة خاوية. <Link href="/products" className="green">شوف المنتجات</Link></p> : (
        <>
          {l.map((x) => (
            <div key={x.id} className="card mt-2 flex items-center justify-between gap-2"><span>{x.name}<b className="green block">{x.price * x.q} DH</b></span>
              <span className="flex items-center gap-2"><button className="chip" onClick={() => qty(x.id, -1)}>−</button>{x.q}<button className="chip" onClick={() => qty(x.id, 1)}>+</button></span></div>
          ))}
          <p className="my-3 text-lg font-black">المجموع: {l.reduce((t, x) => t + x.price * x.q, 0)} DH</p>
          <form action={order} className="grid gap-2">
            <input name="full_name" placeholder="الاسم الكامل" required minLength={2} className="field" />
            <input name="phone" type="tel" placeholder="رقم الهاتف" required minLength={9} className="field" />
            <input name="city" placeholder="المدينة" required className="field" />
            <input name="address" placeholder="العنوان" required className="field" />
            <button className="btn" disabled={busy || !cid}>{busy ? "كنصيفطو..." : "أكد الطلب (الدفع عند الاستلام)"}</button>
          </form>
        </>
      )}
    </>
  );
}
export function Buy({ p }: { p: P }) {
  const [added, setAdded] = useState(false);
  function add() {
    const l = read("cart"); const x = l.find((i) => i.id === p.id);
    if (x) x.q = Math.min(20, x.q + 1); else l.push({ id: p.id, name: p.name, price: p.price, q: 1 });
    write("cart", l); setAdded(true); setTimeout(() => setAdded(false), 1500);
  }
  return (
    <div className="mt-auto grid gap-1">
      <button className="chip text-sm" onClick={add}>{added ? "✓ تزاد للسلة" : "🛒 أضف للسلة"}</button>
      <button className="btn buy text-sm" onClick={() => { if (!read("cart").some((i) => i.id === p.id)) add(); window.location.href = "/cart"; }}>اشتري الآن</button>
    </div>
  );
}
