import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Catatan Kos - Pantau Tagihan Sewa",
    short_name: "Catatan Kos",
    description:
      "Aplikasi mobile-first untuk mendata pembayaran sewa penghuni kos bulanan.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FFFD",
    theme_color: "#074337",
  };
}
