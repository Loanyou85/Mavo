import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/env";
import { CookieBanner } from "@/components/CookieBanner";
import { Tracker } from "@/components/Tracker";
import { JsonLd } from "@/components/JsonLd";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Maavo — Le connecteur qui fait vendre ton SaaS",
    template: "%s · Maavo",
  },
  description:
    "Branche Maavo sur Claude, Lovable ou Cursor : il trouve pourquoi ton site ne vend pas et ton IA applique les corrections directement dans ton code. Dès 19 €/mois.",
  applicationName: "Maavo",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  // Code de validation Google Search Console (méthode « balise HTML »), facultatif.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Maavo",
    title: "Fais vendre ton SaaS en 1 prompt",
    description: "Le connecteur qui trouve pourquoi ton site ne vend pas, et le corrige directement dans ton IA.",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <head>
        <link rel="preload" href="/fonts/plus-jakarta-sans-800-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body className="min-h-dvh font-sans">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[8px] focus:bg-white focus:px-4 focus:py-2 focus:shadow"
        >
          Aller au contenu
        </a>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": `${siteUrl}/#organisation`,
                name: "Maavo",
                url: siteUrl,
                logo: `${siteUrl}/favicon.svg`,
              },
              {
                "@type": "WebSite",
                "@id": `${siteUrl}/#site`,
                name: "Maavo",
                alternateName: ["Maavo.io", "maavo"],
                url: siteUrl,
                inLanguage: "fr-FR",
                publisher: { "@id": `${siteUrl}/#organisation` },
              },
            ],
          }}
        />
        {children}
        <CookieBanner />
        <Tracker />
      </body>
    </html>
  );
}
