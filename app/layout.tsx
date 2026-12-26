import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { PHONE, EMAIL } from "@/lib/store";

export const metadata: Metadata = { title: "M-TANTNY", description: "دراجات وسكوترات وسيارات وألعاب أطفال في المغرب." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <header className="wrap">
          <div className="flex flex-wrap justify-between gap-2 text-xs"><span>🚚 توصيل مجاني لجميع أنحاء المغرب</span><a href={`tel:+${PHONE}`} dir="ltr">+{PHONE}</a></div>
          <Link href="/" dir="ltr" className="mt-2 block text-3xl font-black italic">M-TAN<span className="green">TNY</span><small className="block text-xs">Shop Smart • Live Better</small></Link>
          <nav className="strip"><Link href="/">🏠 الرئيسية</Link><Link href="/#products">المنتجات</Link><Link href="/#offers">🔥 العروض</Link><Link href="/#about">من نحن</Link><Link href="/#contact">اتصل بنا</Link></nav>
        </header>
        <main>{children}</main>
        <footer id="about" className="wrap pb-20 text-sm"><p id="contact">M-TANTNY متجر مغربي للدراجات والسكوترات وسيارات وألعاب الأطفال.</p><a href={`tel:+${PHONE}`} dir="ltr">+{PHONE}</a> | <a href={`mailto:${EMAIL}`}>{EMAIL}</a></footer>
        <a href={`https://wa.me/${PHONE}`} className="btn fixed bottom-3 left-3">واتساب</a>
      </body>
    </html>
  );
}
