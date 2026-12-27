import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { StoreOnly } from "@/components/chrome";
import { Count } from "@/components/shop";
import { PHONE, EMAIL } from "@/lib/store";

export const metadata: Metadata = { title: "M-TANTNY", description: "دراجات وسكوترات وسيارات وألعاب أطفال في المغرب." };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // الزر كيبان غير للمدير المسجل، والزبون ما كيشوفوش
  let isAdmin = false;
  try {
    isAdmin = !!(await (await createClient()).rpc("is_store_admin")).data;
  } catch {}
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <StoreOnly><header className="topbar">
          <div className="wrap">
            <div className="flex justify-between text-xs font-bold"><Link href="/favorites">🤍 المفضلة <Count k="fav" /></Link><Link href="/cart">🛒 السلة <Count k="cart" /></Link><Link href="/contact">🎧 المساعدة</Link></div>
            <div className="mt-2 flex items-center gap-3">
              <Link href="/" dir="ltr" className="text-2xl font-black italic">M-TAN<span className="green">TNY</span></Link>
              <form action="/products" className="flex flex-1 gap-1"><input name="q" placeholder="ابحث عن منتج..." aria-label="بحث" className="field min-w-0" /><button className="btn" aria-label="بحث">🔍</button></form>
            </div>
            <nav className="strip pb-0"><Link href="/">🏠 الرئيسية</Link><Link href="/products">المنتجات</Link><Link href="/offers">🔥 العروض</Link><Link href="/about">من نحن</Link><Link href="/contact">اتصل بنا</Link></nav>
          </div>
        </header></StoreOnly>
        <main>{children}</main>
        <StoreOnly><footer id="about" className="wrap pb-20 text-sm"><p id="contact">M-TANTNY متجر مغربي للدراجات والسكوترات وسيارات وألعاب الأطفال.</p><a href={`tel:+${PHONE}`} dir="ltr">+{PHONE}</a> | <a href={`mailto:${EMAIL}`}>{EMAIL}</a></footer>
        <nav className="bottombar" style={{ gridTemplateColumns: `repeat(${isAdmin ? 6 : 5}, 1fr)` }}>
          {isAdmin && <Link href="/admin">⚙️<span>الإدارة</span></Link>}
          <Link href="/">🏠<span>الرئيسية</span></Link><Link href="/products">🛍️<span>المنتجات</span></Link>
          <a href={`https://wa.me/${PHONE}`}>💬<span>واتساب</span></a><Link href="/cart">🛒<span>السلة</span></Link><Link href="/offers">🔥<span>العروض</span></Link>
        </nav></StoreOnly>
      </body>
    </html>
  );
}
