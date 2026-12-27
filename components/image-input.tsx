"use client";
import { useState } from "react";

export function ImageInput() {
  const [msg, setMsg] = useState("");
  async function shrinkOne(file: File, i: number) {
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob>((ok, no) => c.toBlob((x) => (x ? ok(x) : no()), "image/jpeg", 0.8));
    return new File([blob], `photo${i}.jpg`, { type: "image/jpeg" });
  }
  async function shrink(input: HTMLInputElement) {
    const files = [...(input.files ?? [])].slice(0, 6);
    if (!files.length) return;
    setMsg("كنصغرو الصور...");
    try {
      const data = new DataTransfer();
      for (let i = 0; i < files.length; i++) data.items.add(await shrinkOne(files[i], i));
      input.files = data.files;
      setMsg(`✅ ${data.files.length} ديال الصور واجدة`);
    } catch {
      input.value = "";
      setMsg("❌ ما قدرناش نقراو الصور، ختار وحدين خرين.");
    }
  }
  return (
    <>
      <input name="file" type="file" multiple accept="image/*" className="field" onChange={(e) => shrink(e.currentTarget)} />
      {msg && <span className="block text-sm">{msg}</span>}
    </>
  );
}
