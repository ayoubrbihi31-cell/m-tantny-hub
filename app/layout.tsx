import { SmartHeader } from "@/components/smart-header";
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { AdminLink } from "@/components/admin-link";
import { StoreOnly } from "@/components/chrome";
import { getSettings } from "@/lib/settings";
import { Chat } from "@/components/chat";

export const metadata: Metadata = { title: "M-TANTNY", description: "دراجات وسكوترات وسيارات وألعاب أطفال في المغرب." };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const set = await getSettings();
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <StoreOnly><SmartHeader announcement={set.announcement} /></StoreOnly>
        <main>{children}</main>
        <StoreOnly><footer id="about" className="wrap pb-20 text-sm"><p id="contact">{set.footer}</p><p className="flex gap-3">{(["facebook", "instagram", "tiktok"] as const).filter((k) => set[k]?.startsWith("https://")).map((k) => <a key={k} href={set[k]} className="underline">{k}</a>)}</p><a href={`tel:+${set.phone}`} dir="ltr">+{set.phone}</a> | <a href={`mailto:${set.email}`}>{set.email}</a></footer>
        <a href={`https://wa.me/${set.whatsapp}`} target="_blank" rel="noopener" aria-label="واتساب" className="wa-float"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" strokeWidth="1.8"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z" /><path d="M9 8c-1 3 4 8 7 7l.5-1.8-2.3-1-1 1c-1.3-.5-2.4-1.600-3-3l1-1-1-2.300z" fill="#fff" /></svg></a>
        <nav className="bottombar" style={{ gridTemplateColumns: "none", gridAutoFlow: "column", gridAutoColumns: "1fr" }}>
          <AdminLink />
          <Link href="/">🏠<span>الرئيسية</span></Link><Link href="/products">🛍️<span>المنتجات</span></Link>
<Link href="/cart">🛒<span>السلة</span></Link><Link href="/offers">🔥<span>العروض</span></Link>
        </nav><Chat /></StoreOnly>
      </body>
    </html>
  );
}
