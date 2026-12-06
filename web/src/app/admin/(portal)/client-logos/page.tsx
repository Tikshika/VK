import { ClientLogoForm } from "@/components/client-logo-form";
import { ClientTile } from "@/components/client-logos";
import { Icon } from "@/components/ui";
import { removeClientLogo } from "@/app/actions/actions";
import { listClients } from "@/lib/clients";

export const metadata = { title: "Client Logos" };
export const dynamic = "force-dynamic";

export default async function ClientLogosPage() {
  const clients = await listClients();
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="lg:col-span-2">
        <div className="mb-4">
          <h1 className="font-display text-2xl font-semibold text-primary lg:text-[32px] lg:leading-[38px]">Client Logos</h1>
          <p className="text-on-surface-variant">Upload customer logos for the moving strip shown above the website footer.</p>
        </div>
        <ClientLogoForm />
      </section>
      <aside>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-primary">Current Logos</h2>
          <span className="mono rounded-sm bg-surface-container px-2 py-0.5 text-xs">{clients.length}</span>
        </div>
        <ul className="space-y-3">
          {clients.map((c) => (
            <li key={c.id} className="card flex items-center gap-3 p-2">
              <div className="shrink-0">
                <ClientTile client={c} small />
              </div>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-primary">{c.name}</span>
              <form action={removeClientLogo}>
                <input type="hidden" name="id" value={c.id} />
                <button type="submit" className="btn-secondary !min-h-9 !px-2" aria-label={`Remove ${c.name}`}>
                  <Icon name="delete" />
                </button>
              </form>
            </li>
          ))}
          {clients.length === 0 && <li className="text-sm text-on-surface-variant">No logos yet. Upload the first one.</li>}
        </ul>
      </aside>
    </div>
  );
}
