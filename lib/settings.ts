import { createClient } from "@/lib/supabase/server";
import { GROUPS } from "@/lib/settings-fields";

export async function getSettings() {
  const s: Record<string, string> = {};
  for (const g of Object.values(GROUPS)) for (const [k, , d] of g.fields) s[k] = d;
  try {
    const { data } = await (await createClient()).from("settings").select("key,value");
    for (const r of data ?? []) s[r.key] = r.value;
  } catch {}
  return s;
}
