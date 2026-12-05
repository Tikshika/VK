import Link from "next/link";
import { Icon } from "@/components/ui";

export const CONTACT = {
  gstin: "33AXNPP6256F1Z7",
  proprietor: "B. Parameswaran",
  address:
    "No. 326, Annai Moogambigai Nagar, Melrosapuram, Singaperumal Koil, Chengalpattu dt - 603204",
  phones: ["+91 95514 41115", "+91 84380 13860"],
  email: "vkindustries2728@gmail.com",
};

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface-container">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 md:grid-cols-3">
        <div>
          <span className="font-display text-lg font-bold text-primary">VK INDUSTRIES</span>
          <p className="mt-2 text-sm text-on-surface-variant">
            Proprietor: {CONTACT.proprietor} • An ISO 9001:2015 Certified Company
          </p>
          <span className="mono mt-2 block text-[13px] text-on-surface-variant">GSTIN: {CONTACT.gstin}</span>
        </div>
        <div>
          <span className="text-sm font-semibold text-primary">Factory &amp; Office</span>
          <p className="mt-2 text-sm text-on-surface-variant">{CONTACT.address}</p>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-primary">Direct Contact</span>
          {CONTACT.phones.map((p) => (
            <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="mono flex min-h-8 items-center gap-2 text-[13px] hover:text-brand-navy">
              <Icon name="call" className="!text-base" />
              {p}
            </a>
          ))}
          <a href={`mailto:${CONTACT.email}`} className="mono flex min-h-8 items-center gap-2 break-all text-[13px] hover:text-brand-navy">
            <Icon name="mail" className="!text-base" />
            {CONTACT.email}
          </a>
          <Link href="/admin/login" className="mt-2 text-sm text-on-surface-variant underline-offset-2 hover:underline">
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
