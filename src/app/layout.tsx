import type { Metadata } from "next";
import "./globals.css";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { CookieBanner } from "@/components/CookieBanner";

export const metadata: Metadata = {
  title: "Design and Code",
  description:
    "Design and Code (DeCo) — A technology, design and digital innovation studio building custom software, apps, brand experiences and AI automations.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" }
    ],
    apple: "/apple-icon.png",
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <AnalyticsTracker />
        <CookieBanner />
      </body>
    </html>
  );
}
