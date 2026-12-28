"use client";
import { useActionState } from "react";
import { track } from "./actions";

const STEPS = [["new", "تم تسجيل الطلب"], ["confirmed", "تم تأكيد الطلب"], ["preparing", "كنوجدو الطلب"], ["shipping", "خرج للتوصيل"], ["delivered", "تم التوصيل"]];
const date = (d?: string) => (d ? new Date(d).toLocaleString("ar-MA", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Casablanca" }) : "");

export default function Track() {
  const [r, action, busy] = useActionState(track, null);
  return (
    <div className="wrap max-w-xl">
      <h1 className="title">📦 تتبع الطلب</h1>
      <form action={action} className="grid gap-2">
        <input name="num" type="number" inputMode="numeric" defaultValue={r?.num} placeholder="رقم الطلب (مثلاً 1002)" required className="field" />
        <input name="phone" type="tel" defaultValue={r?.phone} placeholder="رقم الهاتف اللي طلبتي بيه" required minLength={9} className="field" />
        <button className="btn" disabled={busy}>{busy ? "كنقلبو..." : "تتبع"}</button>
      </form>
      {r?.error && <p className="card mt-3">{r.error}</p>}
      {r?.lines?.map((l, i) => {
        const at = STEPS.findIndex(([k]) => k === l.status);
        return (
          <div key={i} className="card mt-3">
            <b>{l.name} × {l.q}: {l.total} DH</b>
            {l.status === "cancelled" ? (
              <p className="mt-2 font-bold text-red-600">❌ الطلب ملغى <small>{date(l.events?.cancelled)}</small></p>
            ) : (
              <ol className="mt-2">
                {STEPS.map(([k, label], n) => (
                  <li key={k} className={`flex items-center gap-2 py-1 ${n <= at ? "font-bold" : "opacity-40"}`}>
                    <span>{n <= at ? "✅" : "⚪"}</span><span>{label}</span><small className="mr-auto">{n <= at ? date(l.events?.[k]) : ""}</small>
                  </li>
                ))}
              </ol>
            )}
          </div>
        );
      })}
    </div>
  );
}
