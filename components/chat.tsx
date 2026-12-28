"use client";
import Link from "next/link";
import { useState } from "react";

type P = { id: number; name: string; price: number; image_url: string | null };
type Msg = { role: "user" | "bot"; text: string; products?: P[] };
const HINTS = ["شنو عندكم للأطفال؟", "بغيت سكوتر مناسب لميزانيتي", "Quels vélos avez-vous ?"];

export function Chat() {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(q: string) {
    if (!q.trim() || busy) return;
    const next: Msg[] = [...list, { role: "user", text: q.trim() }];
    setList(next); setText(""); setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await res.json();
      setList([...next, { role: "bot", text: data.reply ?? data.error, products: data.products }]);
    } catch {
      setList([...next, { role: "bot", text: "وقع مشكل فالاتصال." }]);
    }
    setBusy(false);
  }

  return (
    <div dir="rtl" className="fixed right-3 bottom-20 z-50">
      {open && (
        <div className="card mb-2 flex flex-col gap-2 shadow-xl" style={{ width: "min(20rem, calc(100vw - 1.5rem))", height: "60vh", background: "#fff", color: "#111" }}>
          <small>مساعد ذكي، يقدر يغلط. ما تكتبش معلوماتك الشخصية.</small>
          <div className="flex-1 overflow-y-auto grid gap-2 content-start">
            {!list.length && HINTS.map((h) => <button key={h} className="chip" onClick={() => send(h)}>{h}</button>)}
            {list.map((m, i) => (
              <div key={i} dir="auto" className={`rounded-xl p-2 ${m.role === "user" ? "bg-gray-200" : "bg-orange-50"}`}>
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.products?.map((p) => (
                  <Link key={p.id} href={`/product/${p.id}`} className="mt-1 flex items-center gap-2 border rounded-lg p-1 bg-white" onClick={() => setOpen(false)}>
                    {p.image_url && <img src={p.image_url} alt="" width={48} height={48} />}
                    <span className="text-sm">{p.name}<b className="block">{p.price} DH</b></span>
                  </Link>
                ))}
              </div>
            ))}
            {busy && <p>كيكتب…</p>}
          </div>
          <div className="flex gap-1">
            <input className="field flex-1" value={text} maxLength={500} placeholder="كتب سؤالك" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(text)} />
            <button className="btn" disabled={busy} onClick={() => send(text)}>صيفط</button>
          </div>
        </div>
      )}
      <button className="btn rounded-full" onClick={() => setOpen(!open)}>{open ? "✕" : "🤖 سولني"}</button>
    </div>
  );
}
