import Image from "next/image";
import { Icon } from "@/components/ui";

const CAPABILITIES = [
  {
    icon: "precision_manufacturing",
    title: "Sheet Metal Press Components",
    text: "Stamped brackets, rings and pressings in CRCA, SS, GI and brass.",
    image: "/capabilities/sheet-metal-press.jpg",
  },
  {
    icon: "hardware",
    title: "Hydraulic Press Components",
    text: "Deep-drawn and formed parts on high-tonnage hydraulic presses.",
    image: "/capabilities/hydraulic-press.jpg",
  },
  {
    icon: "science",
    title: "Injection Molding",
    text: "Plastic components and inserts molded to repeatable tolerances.",
    image: "/capabilities/injection-molding.jpg",
  },
  {
    icon: "settings",
    title: "CNC Machining",
    text: "Turned and milled precision parts with full dimensional inspection.",
    image: "/capabilities/cnc.jpg",
  },
  {
    icon: "construction",
    title: "Welding & Fabrication",
    text: "Spot, MIG and TIG welded frames, assemblies and fabricated structures.",
    image: "/capabilities/welding-fabrication.jpg",
  },
  {
    icon: "build",
    title: "Assembly Solutions",
    text: "Sub-assemblies built, checked and packed ready for your line.",
    image: "/capabilities/assembly.jpg",
  },
];

export function Capabilities() {
  return (
    <section className="bg-background pt-10" aria-labelledby="capabilities-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-navy">What we do</span>
          <h2 id="capabilities-heading" className="mt-1 font-display text-2xl font-semibold text-primary lg:text-[32px] lg:leading-[38px]">
            Core Capabilities
          </h2>
          <p className="mt-2 text-on-surface-variant">
            From stamping to assembly, everything under one roof for automotive and industrial OEM supply chains.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((c) => (
            <li key={c.title} className="card group overflow-hidden">
              <div className="relative aspect-[3/2] overflow-hidden bg-surface-low">
                <Image
                  src={c.image}
                  alt={c.title}
                  fill
                  sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-start gap-3 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-navy/10 text-brand-navy">
                  <Icon name={c.icon} />
                </span>
                <div>
                  <h3 className="font-semibold text-primary">{c.title}</h3>
                  <p className="mt-1 text-sm text-on-surface-variant">{c.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
