import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Tawk.to live chat. Plain inline tag so the widget loads without waiting on hydration.
const TAWK_SNIPPET = `var Tawk_API=Tawk_API||{},Tawk_LoadStart=new Date();
(function(){
var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
s1.async=true;
s1.src="https://embed.tawk.to/6b0e792c7d84c83cf6104707/default";
s1.charset="UTF-8";
s1.setAttribute("crossorigin","*");
s0.parentNode.insertBefore(s1,s0);
})();`;

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <script id="tawk-to" dangerouslySetInnerHTML={{ __html: TAWK_SNIPPET }} />
    </>
  );
}
