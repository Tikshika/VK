import Image from "next/image";
import { listClients } from "@/lib/clients";
import type { Client } from "@/lib/types";

export function ClientTile({ client, small = false }: { client: Client; small?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-outline-variant bg-white ${
        small ? "h-12 w-28" : "h-20 w-52"
      }`}
      style={client.bgColor ? { backgroundColor: client.bgColor } : undefined}
    >
      <Image
        src={client.logoUrl}
        alt={client.name}
        fill
        sizes={small ? "112px" : "208px"}
        unoptimized={client.logoUrl.startsWith("data:")}
        className={client.cover ? "object-cover" : small ? "object-contain p-1" : "object-contain p-2"}
      />
    </div>
  );
}

export async function ClientLogos() {
  const clients = await listClients();
  if (clients.length === 0) return null;
  // Repeat short lists so the loop always overflows the container.
  const row = clients.length < 6 ? [...clients, ...clients] : clients;

  return (
    <section aria-label="Our customers" className="bg-background py-8">
      <h2 className="mb-5 text-center text-xs font-semibold uppercase tracking-widest text-on-surface-variant">
        Trusted by leading manufacturers
      </h2>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="marquee overflow-hidden">
          <div className="marquee-track flex w-max">
            {[false, true].map((hidden) => (
              <ul key={String(hidden)} className="flex shrink-0" aria-hidden={hidden || undefined}>
                {row.map((c, i) => (
                  <li key={`${c.id}-${i}`} className="px-3">
                    <ClientTile client={c} />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
