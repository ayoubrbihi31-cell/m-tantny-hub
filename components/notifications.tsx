"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type N = { id: number; type: string; title: string; link: string; read_at: string | null; created_at: string };
const TYPES: Record<string, string> = { all: "الكل", order_new: "طلب جديد", order_cancelled: "طلب ملغى", review: "تقييم", message: "رسالة" };

function beep(ctx: AudioContext) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = 880; g.gain.value = 0.2;
  o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.25);
}

export function Notifications() {
  const [db] = useState(createClient);
  const [list, setList] = useState<N[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("all");
  const [sound, setSound] = useState(false);
  const [error, setError] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const last = useRef<number | null>(null);

  async function load() {
    const [rows, count] = await Promise.all([
      db.from("notifications").select("*").order("id", { ascending: false }).limit(100),
      db.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    ]);
    setError(!!rows.error);
    if (rows.error) return;
    const top = rows.data[0]?.id ?? 0;
    if (last.current !== null && top > last.current && audio.current) beep(audio.current);
    last.current = top;
    setList(rows.data as N[]);
    setUnread(count.count ?? 0);
  }

  useEffect(() => {
    load();
    const channel = db.channel("admin-notifications")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, () => load())
      .subscribe();
    const timer = setInterval(load, 30000);
    return () => { clearInterval(timer); db.removeChannel(channel); };
  }, []);

  function toggleSound() {
    if (sound) { audio.current?.close(); audio.current = null; setSound(false); return; }
    audio.current = new AudioContext(); beep(audio.current); setSound(true);
  }
  async function markRead(id?: number) {
    const q = db.from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
    await (id ? q.eq("id", id) : q);
    load();
  }
  const shown = list.filter((n) => type === "all" || n.type === type);

  return (
    <div className="my-2">
      <button className={unread ? "btn" : "chip"} onClick={() => setOpen(!open)}>🔔 الإشعارات {unread > 0 && `(${unread})`}</button>
      {open && (
        <div className="card mt-2 grid gap-2">
          <div className="flex flex-wrap gap-1">
            <button className="chip text-sm" onClick={toggleSound}>{sound ? "🔊 الصوت خدام" : "🔇 شعل الصوت"}</button>
            <button className="chip text-sm" onClick={() => markRead()}>قريت كلشي</button>
          </div>
          <select className="field" value={type} onChange={(e) => setType(e.target.value)}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          {error && <p>❌ ما قدرناش نجيبو الإشعارات.</p>}
          {!error && !shown.length && <p>ما كاين حتى إشعار.</p>}
          <div className="grid max-h-96 gap-1 overflow-y-auto">
            {shown.map((n) => (
              <Link key={n.id} href={n.link} className={`card block ${n.read_at ? "opacity-60" : "font-bold"}`} onClick={() => { markRead(n.id); setOpen(false); }}>
                {!n.read_at && "🟢 "}{n.title}
                <small className="block">{new Date(n.created_at).toLocaleString("ar-MA")}</small>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
