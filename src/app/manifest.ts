import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Design and Code (DeCo)",
    short_name: "DeCo",
    description:
      "Design and Code — Custom software development, UI/UX & branding, app development, ecommerce, CRM/ERP, landing pages, and AI automations.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf9fb",
    theme_color: "#1b0a12",
    icons: [
      {
        src: "/icon.png",
        sizes: "256x256",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
