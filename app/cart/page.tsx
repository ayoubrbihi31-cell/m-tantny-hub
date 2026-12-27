import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Cart } from "@/components/shop";

async function send(f: FormData) {
  "use server";
  const v = (k: string) => String(f.get(k) ?? "").trim();
  const cid = v("cid");
  const { error } = await (await createClient()).rpc("place_order", { cid, items: JSON.parse(v("items") || "[]"), full_name: v("full_name"), phone: v("phone"), city: v("city"), address: v("address") });
  if (error) return false;
  redirect(`/success?id=${cid}`);
}
export default function Page() {
  return <div className="wrap max-w-xl"><h1 className="title">سلة التسوق</h1><Cart send={send} /></div>;
}
