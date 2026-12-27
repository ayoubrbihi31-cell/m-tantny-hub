"use client";
import { useFormStatus } from "react-dom";

export function Submit({ children, ask, className = "btn" }: { children: React.ReactNode; ask?: string; className?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending} onClick={(e) => { if (ask && !window.confirm(ask)) e.preventDefault(); }}>{pending ? "انتظر..." : children}</button>;
}
