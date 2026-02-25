import { requireAdmin } from "@/lib/admin";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default async function AdminSettingsPage() {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl px-6 py-12">
        <h1 className="font-serif text-3xl">Settings</h1>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
            <p className="text-base font-semibold text-foreground">Admin emails</p>
            <p className="mt-2">Controlled via the ADMIN_EMAILS environment variable.</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
            <p className="text-base font-semibold text-foreground">Email provider</p>
            <p className="mt-2">Console provider active. Replace with a production provider when ready.</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
