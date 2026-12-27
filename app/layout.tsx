import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { PHONE, EMAIL } from "@/lib/store";

export const metadata: Metadata = { title: "M-TANTNY", description: "دراجات وسكوترات وسيارات وألعاب أطفال في المغرب." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <header className="topbar">
          <div className="wrap flex items-center justify-between gap-3">
            <Link href="/" dir="ltr" className="text-2xl font-black italic">M-TAN<span className="green">TNY</span></Link>
            <form action="/" className="flex flex-1 gap-1"><input name="q" placeholder="ابحث..." aria-label="بحث" className="field min-w-0" /><button className="btn" aria-label="بحث">🔍</button></form>
          </div>
        </header>
        <main>{children}</main>
        <footer id="about" className="wrap pb-20 text-sm"><p id="contact">M-TANTNY متجر مغربي للدراجات والسكوترات وسيارات وألعاب الأطفال.</p><a href={`tel:+${PHONE}`} dir="ltr">+{PHONE}</a> | <a href={`mailto:${EMAIL}`}>{EMAIL}</a></footer>
        <nav className="bottombar">
          <Link href="/">🏠<span>الرئيسية</span></Link><Link href="/#products">🛍️<span>المنتجات</span></Link>
          <a href={`https://wa.me/${PHONE}`}>💬<span>واتساب</span></a><Link href="/about">ℹ️<span>من نحن</span></Link><Link href="/login?next=/admin">👤<span>الإدارة</span></Link>
        </nav>
      </body>
    </html>
  );
}
