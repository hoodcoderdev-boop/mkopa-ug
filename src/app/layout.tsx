import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "M-KOPA Uganda — solar, phones and appliances on daily payments",
    template: "%s · M-KOPA Uganda",
  },
  description:
    "Buy TVs, smartphones, bodas, appliances and furniture in Uganda with a small deposit, then pay daily over MTN Mobile Money until the product is yours.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
