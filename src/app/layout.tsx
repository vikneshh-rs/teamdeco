import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { CookieBanner } from "@/components/CookieBanner";

const SITE_URL = "https://teamdeco.in";

export const viewport: Viewport = {
  themeColor: "#1b0a12",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Design and Code — Custom Software, UI/UX, Apps & AI Studio",
    template: "%s · Design and Code",
  },
  description:
    "Design and Code (DeCo), incubated at AIC-PECF Pondicherry, builds custom software, UI/UX & branding, web & mobile apps, ecommerce, CRM/ERP, landing pages, and AI automations.",
  keywords: [
    "Design and Code",
    "DeCo",
    "Team DeCo",
    "custom software development",
    "UI UX design Pondicherry",
    "app development India",
    "landing page design",
    "ecommerce CRM ERP solutions",
    "AI automation and agents",
    "DeCo Originals",
    "AIC-PECF Pondicherry",
    "Cloutation",
    "software studio Puducherry",
  ],
  authors: [{ name: "Design and Code", url: SITE_URL }],
  creator: "Design and Code",
  publisher: "Design and Code",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Design and Code",
    title: "Design and Code — Custom Software, UI/UX, Apps & AI Studio",
    description:
      "We turn ambitious ideas into digital reality. Custom software, UI/UX & branding, app development, ecommerce/CRM/ERP, landing pages, and AI automations — incubated at AIC-PECF.",
    images: [
      {
        url: "/hero-sculpture.jpg",
        width: 1280,
        height: 720,
        alt: "Design and Code — 3D Liquid Glass Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Design and Code — Custom Software, UI/UX, Apps & AI Studio",
    description:
      "Custom software, UI/UX & branding, apps, ecommerce/CRM/ERP, landing pages, and AI automations. Incubated at AIC-PECF, Pondicherry.",
    images: ["/hero-sculpture.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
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
