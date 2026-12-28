import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/portal/", "/portal", "/client/", "/client", "/api/"],
      },
    ],
    sitemap: "https://teamdeco.in/sitemap.xml",
    host: "https://teamdeco.in",
  };
}
