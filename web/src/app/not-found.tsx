import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="mono text-sm text-secondary">404</span>
      <h1 className="font-display text-3xl font-bold text-primary">Page not found</h1>
      <p className="max-w-md text-on-surface-variant">This page or component does not exist. Return to the catalog to browse available parts.</p>
      <Link href="/" className="btn-primary">Browse Components</Link>
    </main>
  );
}
