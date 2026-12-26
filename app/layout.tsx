import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { PHONE, EMAIL } from "@/lib/store";

export const metadata: Metadata = { title: "M-TANTNY", description: "دراجات وسكوترات وسيارات وألعاب أطفال في المغرب." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <header className="wrap"><Link href="/" dir="ltr" className="text-2xl font-black italic">M-TAN<span className="text-[#6cf000]">TNY</span></Link></header>
        <main>{children}</main>
        <footer className="wrap pb-20 text-sm"><a href={`tel:+${PHONE}`} dir="ltr">+{PHONE}</a> | <a href={`mailto:${EMAIL}`}>{EMAIL}</a></footer>
        <a href={`https://wa.me/${PHONE}`} className="btn fixed bottom-3 left-3">واتساب</a>
      </body>
    </html>
  );
}
