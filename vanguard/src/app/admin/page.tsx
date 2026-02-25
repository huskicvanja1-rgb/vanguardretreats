import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default async function AdminPage() {
  await requireAdmin();
  const [retreatsCount, leadsCount] = await Promise.all([
    prisma.retreat.count(),
    prisma.lead.count(),
  ]);
  const lastWeek = new Date();
  lastWeek.setDate(lastWeek.getDate() - 7);
  const lastWeekLeads = await prisma.lead.count({
    where: {
      createdAt: {
        gte: lastWeek,
      },
    },
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-3xl">Admin Overview</h1>
          <div className="flex gap-3 text-sm text-muted-foreground">
            <Link href="/admin/retreats" className="hover:text-foreground">
              Retreats
            </Link>
            <Link href="/admin/leads" className="hover:text-foreground">
              Leads
            </Link>
            <Link href="/admin/settings" className="hover:text-foreground">
              Settings
            </Link>
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { label: "Total retreats", value: retreatsCount },
            { label: "Total leads", value: leadsCount },
            { label: "Leads (7 days)", value: lastWeekLeads },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-border/60 bg-card p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold text-foreground">{item.value}</p>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
