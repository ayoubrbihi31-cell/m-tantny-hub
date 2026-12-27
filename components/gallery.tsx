"use client";
import { useState } from "react";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, set] = useState(0);
  return (
    <div>
      <img src={images[i]} alt={name} className="aspect-square w-full rounded-xl bg-white object-contain" />
      {images.length > 1 && (
        <div className="strip">
          {images.map((src, n) => (
            <button key={src} onClick={() => set(n)} aria-label={`صورة ${n + 1}`} className={`h-16 w-16 shrink-0 rounded-lg border-2 bg-white ${n === i ? "border-[#4caf17]" : "border-transparent"}`}>
              <img src={src} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
