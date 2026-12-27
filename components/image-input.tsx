"use client";
import { useState } from "react";

export function ImageInput() {
  const [msg, setMsg] = useState("");
  async function shrink(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    setMsg("كنصغرو الصورة...");
    try {
      const img = await createImageBitmap(file);
      const k = Math.min(1, 1200 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no()), "image/jpeg", 0.85));
      const data = new DataTransfer();
      data.items.add(new File([blob], "photo.jpg", { type: "image/jpeg" }));
      input.files = data.files;
      setMsg(`✅ الصورة واجدة (${Math.round(blob.size / 1024)} KB)`);
    } catch {
      input.value = "";
      setMsg("❌ ما قدرناش نقراو هاد الصورة، ختار وحدة خرى.");
    }
  }
  return (
    <>
      <input name="file" type="file" accept="image/*" className="field" onChange={(e) => shrink(e.currentTarget)} />
      {msg && <span className="block text-sm">{msg}</span>}
    </>
  );
}
