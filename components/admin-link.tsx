"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// الهاتف اللي دخل مرة للإدارة كيتسجل، والزر كيبقى باين فيه
export function RememberOwner() {
  useEffect(() => { try { localStorage.setItem("owner", "1"); } catch {} }, []);
  return null;
}
export function AdminLink() {
  const [show, set] = useState(false);
  useEffect(() => { try { set(localStorage.getItem("owner") === "1"); } catch {} });
  return show ? <Link href="/admin">⚙️<span>الإدارة</span></Link> : null;
}
