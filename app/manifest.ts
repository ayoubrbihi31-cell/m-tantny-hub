import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "M-TANTNY", short_name: "M-TANTNY", description: "متجر الدراجات والسكوترات وألعاب الأطفال",
    start_url: "/", display: "standalone", lang: "ar", dir: "rtl", background_color: "#000000", theme_color: "#0b0f0b",
    icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })),
  };
}
