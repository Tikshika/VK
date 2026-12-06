import { Capabilities } from "@/components/capabilities";
import { ClientLogos } from "@/components/client-logos";
import { FloatingContact } from "@/components/floating-contact";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <Capabilities />
      <ClientLogos />
      <SiteFooter />
      <FloatingContact />
    </>
  );
}
