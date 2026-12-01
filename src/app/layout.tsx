import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";

import { JsonLd } from "@/components/json-ld";
import { CATEGORIES } from "@/lib/catalog";
import { DISTRICTS } from "@/lib/format";
import { SITE, absoluteUrl } from "@/lib/site";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "M-KOPA Uganda — TVs, phones, bodas and appliances on daily payments",
    template: "%s · M-KOPA Uganda",
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "M-KOPA Uganda",
    "buy on instalments Uganda",
    "Lipa Pole Pole",
    "MTN Mobile Money deposit",
    "TV on daily payment Kampala",
    "smartphone instalments Uganda",
    "boda boda financing Uganda",
    "electric boda Uganda",
    "furniture on credit Uganda",
    "home appliances Uganda",
  ],
  authors: [{ name: SITE.legalName, url: SITE.url }],
  creator: SITE.legalName,
  publisher: SITE.legalName,
  category: "shopping",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    url: SITE.url,
    title: "M-KOPA Uganda — own it with small daily payments",
    description: SITE.description,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "M-KOPA Uganda — TVs, phones, motorbikes, appliances and furniture on daily payments",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "M-KOPA Uganda — own it with small daily payments",
    description: SITE.description,
    images: ["/og.jpg"],
  },
  icons: {
    icon: "/icon.png",
    apple: "/apple-icon.png",
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { telephone: true, address: false, email: true },
};

export const viewport: Viewport = {
  themeColor: "#3bb54a",
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
};

const organisation = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE.url}/#organization`,
  name: SITE.legalName,
  url: SITE.url,
  logo: absoluteUrl("/icon.png"),
  image: absoluteUrl("/og.jpg"),
  description: SITE.description,
  email: SITE.email,
  telephone: SITE.phone,
  areaServed: DISTRICTS.filter((d) => d !== "Other").map((name) => ({
    "@type": "AdministrativeArea",
    name,
  })),
  address: {
    "@type": "PostalAddress",
    addressLocality: SITE.city,
    addressRegion: SITE.region,
    addressCountry: SITE.country,
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: SITE.phone,
      contactType: "customer support",
      areaServed: "UG",
      availableLanguage: ["en", "lg", "sw"],
      hoursAvailable: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "08:00",
        closes: "18:00",
      },
    },
  ],
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  url: SITE.url,
  name: SITE.name,
  description: SITE.description,
  inLanguage: "en-UG",
  publisher: { "@id": `${SITE.url}/#organization` },
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE.url}/products?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

const store = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "@id": `${SITE.url}/#store`,
  name: SITE.name,
  url: SITE.url,
  image: absoluteUrl("/og.jpg"),
  description: SITE.description,
  currenciesAccepted: SITE.currency,
  paymentAccepted: "MTN Mobile Money",
  priceRange: "UGX 20,000 - UGX 6,500,000",
  areaServed: "Uganda",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "M-KOPA Uganda catalogue",
    itemListElement: CATEGORIES.map((category) => ({
      "@type": "OfferCatalog",
      name: category.label,
      url: absoluteUrl(`/products?category=${category.value}`),
    })),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-UG"
      dir="ltr"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <JsonLd data={[organisation, website, store]} />
        {children}
      </body>
    </html>
  );
}
