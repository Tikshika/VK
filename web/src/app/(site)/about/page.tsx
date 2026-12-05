import type { Metadata } from "next";
import { Icon } from "@/components/ui";
import { InquiryForm } from "@/components/public-forms";
import { CONTACT } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "About Us & Contact",
  description: "VK Industries, Singaperumal Koil, Chengalpattu: sheet metal stampings, deep-drawn rings and pressed assemblies.",
};

const FACTS = [
  ["25T–250T", "Press Capacity"],
  ["+/-0.05 mm", "Tolerance Spec"],
  ["ISO 9001", "2015 Certified"],
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-outline-variant bg-surface-lowest">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-sm border border-outline-variant bg-secondary-container/40 px-2.5 py-1 text-xs font-semibold text-secondary">
              <Icon name="verified" className="!text-base" />
              ISO 9001:2015 Certified
            </span>
            <h1 className="mt-4 font-display text-[32px] font-bold leading-[38px] tracking-tight text-primary lg:text-5xl lg:leading-[54px]">
              Built for Precision Sheet Metal &amp; Pressing
            </h1>
            <p className="mt-4 text-on-surface-variant">
              Led by proprietor {CONTACT.proprietor} in Singaperumal Koil, Chengalpattu, VK Industries manufactures
              high-repeatability sheet metal stampings, deep-drawn bearing rings, and custom pressed assemblies for
              automotive and industrial OEMs.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {FACTS.map(([v, l]) => (
              <div key={l} className="card p-4">
                <span className="mono block text-base text-primary sm:text-lg">{v}</span>
                <span className="text-xs text-on-surface-variant sm:text-sm">{l}</span>
              </div>
            ))}
            <div className="col-span-3 flex items-center justify-between rounded-xl bg-primary px-5 py-4 text-on-primary">
              <span className="font-semibold">Melrosapuram Manufacturing Unit</span>
              <span className="mono hidden text-xs sm:block">GSTIN: {CONTACT.gstin}</span>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-20 py-10 lg:py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 className="font-display text-2xl font-semibold text-primary lg:text-[32px] lg:leading-[38px]">Contact Us</h2>
            <p className="mt-1 text-on-surface-variant">
              Share your component drawings or batch requirements for a prompt manufacturing quote.
            </p>
            <div className="mt-6 space-y-3">
              <div className="card flex gap-4 p-4">
                <Icon name="location_on" className="text-brand-navy" />
                <div>
                  <span className="text-sm font-semibold text-primary">Factory Address</span>
                  <p className="text-sm text-on-surface-variant">{CONTACT.address}</p>
                </div>
              </div>
              <div className="card flex gap-4 p-4">
                <Icon name="call" className="text-brand-navy" />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-primary">Phone &amp; Mobile</span>
                  {CONTACT.phones.map((p) => (
                    <a key={p} href={`tel:${p.replace(/\s/g, "")}`} className="mono text-[13px] hover:text-brand-navy">{p}</a>
                  ))}
                </div>
              </div>
              <div className="card flex gap-4 p-4">
                <Icon name="mail" className="text-brand-navy" />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-primary">Email &amp; Proprietor</span>
                  <a href={`mailto:${CONTACT.email}`} className="mono break-all text-[13px] hover:text-brand-navy">{CONTACT.email}</a>
                  <span className="text-sm text-on-surface-variant">{CONTACT.proprietor} (Proprietor)</span>
                </div>
              </div>
            </div>
          </div>
          <div className="card p-5 lg:col-span-3 lg:p-6">
            <InquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
