import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { GROUPS } from "@/lib/settings-fields";

export default async function About() {
  const s = await getSettings();
  return (
    <div className="wrap">
      {GROUPS.about.fields.map(([k, t]) => <section key={k}><h2 className="title">{t}</h2><p className="card whitespace-pre-line">{s[k]}</p></section>)}
      <Link className="btn mt-4" href="/contact">اتصل بنا</Link>
    </div>
  );
}
