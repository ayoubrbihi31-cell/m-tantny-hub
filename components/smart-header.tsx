"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Count } from "@/components/shop";
import { SearchBox } from "@/components/search-box";
import { CATS } from "@/lib/store";

const GROUPS: [string, [string, string][]][] = [
  ["🏠 التسوق", [["/", "الرئيسية"], ["/products", "جميع المنتجات"], ...Object.entries(CATS).map(([k, v]) => [`/products?c=${k}`, v] as [string, string])]],
  ["🔥 العروض", [["/offers", "العروض والتخفيضات"], ["/products", "وصل حديثاً"]]],
  ["📦 طلباتي", [["/track", "تتبع طلبي"]]],
  ["❤️ حسابي", [["/favorites", "المفضلة"], ["/cart", "سلة التسوق"]]],
  ["📚 اكتشف", [["/magazine", "مجلة M-TANTNY"], ["/about", "من نحن"], ["/contact", "اتصل بنا والدعم"]]],
];

export function SmartHeader({ announcement }: { announcement: string }) {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [wide, setWide] = useState(false);
  useEffect(() => setWide(window.matchMedia("(min-width: 800px)").matches), []);
  const path = usePathname();
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);
  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [menu]);
  return (
    <>
      <header className="topbar">
        <div className="wrap">
          {announcement && <p className="text-center font-bold green">{announcement}</p>}
          <div className="flex items-center gap-2">
            <Link href="/" dir="ltr" className="ml-auto text-xl font-black italic">M-TAN<span className="green">TNY</span></Link>
            <button className="icon" aria-label="بحث" aria-expanded={search} onClick={() => setSearch(!search)}>🔍</button>
            <Link className="icon" href="/favorites" aria-label="المفضلة">🤍<Count k="fav" /></Link>
            <Link className="icon" href="/cart" aria-label="السلة">🛒<Count k="cart" /></Link>
            <button className="icon menu-btn" aria-label="القائمة" aria-expanded={menu} onClick={() => setMenu(true)}>☰</button>
          </div>
          {search && <div className="mt-2 flex"><SearchBox /></div>}
        </div>
      </header>
      <div className={`overlay ${menu ? "open" : ""}`} onClick={() => setMenu(false)} />
      <nav className={`drawer ${menu ? "open" : ""}`} aria-label="أقسام المتجر" inert={!menu}>
        <div className="flex items-center justify-between"><b className="green">M-TANTNY</b><button className="icon" aria-label="سد القائمة" onClick={() => setMenu(false)}>✕</button></div>
        <div className="groups">
          {GROUPS.map(([title, links], i) => (
            <details key={title} open={wide || i === 0 || undefined}>
              <summary>{title}</summary>
              {links.map(([href, label]) => <Link key={label} href={href} onClick={() => setMenu(false)}>{label}</Link>)}
            </details>
          ))}
        </div>
      </nav>
    </>
  );
}
