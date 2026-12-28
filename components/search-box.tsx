"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export function SearchBox() {
  const [q, setQ] = useState("");
  const [list, setList] = useState<{ id: number; name: string; price: number; image?: string }[] | null>(null);
  useEffect(() => {
    if (q.trim().length < 2) return setList(null);
    const stop = new AbortController();
    const t = setTimeout(() => fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: stop.signal }).then((r) => r.json()).then(setList).catch(() => {}), 300);
    return () => { clearTimeout(t); stop.abort(); };
  }, [q]);
  return (
    <form action="/products" className="relative flex flex-1 gap-1" onSubmit={() => setList(null)}>
      <input name="q" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" placeholder="ابحث عن منتج..." aria-label="بحث" className="field min-w-0" />
      <button className="btn" aria-label="بحث">🔍</button>
      {list && (
        <div className="suggest">
          {list.map((p) => (
            <Link key={p.id} href={`/product/${p.id}`} onClick={() => { setList(null); setQ(""); }}>
              {p.image && <img src={p.image} alt="" />}<span>{p.name}</span><b>{p.price} DH</b>
            </Link>
          ))}
          {!list.length && <p>ما لقينا والو.</p>}
        </div>
      )}
    </form>
  );
}
