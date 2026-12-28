"use server";
import { createClient } from "@/lib/supabase/server";

export type Line = { name: string; q: number; total: number; status: string; events: Record<string, string> | null };

export async function track(_: unknown, f: FormData): Promise<{ lines?: Line[]; error?: string; num: string; phone: string }> {
  const num = String(f.get("num") ?? "").trim();
  const phone = String(f.get("phone") ?? "").trim();
  const { data, error } = await (await createClient()).rpc("track_order", { num: Number(num) || 0, ph: phone });
  if (error) return { error: "وقع مشكل. عاود من بعد.", num, phone };
  if (!data) return { error: "ما لقيناش طلب بهاد الرقم والهاتف.", num, phone };
  return { lines: data, num, phone };
}
