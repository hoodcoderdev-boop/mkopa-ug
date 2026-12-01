import Script from "next/script";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <Script
        id="tawk-to"
        src="https://embed.tawk.to/6b0e792c7d84c83cf6104707/default"
        strategy="afterInteractive"
        crossOrigin="*"
      />
    </>
  );
}
