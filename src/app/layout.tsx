import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/env";
import { CookieBanner } from "@/components/CookieBanner";
import { JsonLd } from "@/components/JsonLd";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Maavo — Ton SaaS ne vend pas ? On te dit pourquoi.",
    template: "%s · Maavo",
  },
  description:
    "Ton site a des visites mais ne vend pas ? Maavo trouve où tu perds tes clients, te dit quoi corriger en premier, et te donne le prompt pour le faire. Audit express à 2,99 €, résultat en une minute.",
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
    title: "Ton SaaS ne vend pas ? On te dit pourquoi.",
    description: "Maavo trouve où tu perds tes clients, te dit quoi corriger en premier, et te donne le prompt pour le faire.",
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
      </body>
    </html>
  );
}
