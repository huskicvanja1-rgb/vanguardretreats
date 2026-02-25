import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { createRetreat } from "@/app/admin/retreats/actions";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RetreatForm } from "@/components/admin/retreat-form";

export default async function NewRetreatPage() {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <Link href="/admin/retreats" className="text-sm text-muted-foreground">
          ← Back to retreats
        </Link>
        <h1 className="mt-4 font-serif text-3xl">Add retreat</h1>
        <div className="mt-6 rounded-2xl border border-border/60 bg-card p-6">
          <RetreatForm action={createRetreat} submitLabel="Create retreat" />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
