import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Dashboard() {
  const { data } = await (await createClient()).rpc("is_store_admin");
  redirect(data ? "/admin" : "/");
}
