import Link from "next/link";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { REGION_META } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Browse performance and longevity retreats by region and country.",
  alternates: { canonical: "https://vanguardretreats.com/destinations" },
};

export default async function DestinationsPage() {
  const regionCounts = await prisma.retreat.groupBy({
    by: ["region"],
    _count: true,
    orderBy: { _count: { region: "desc" } },
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <SectionHeading
          eyebrow="Regions"
          title="Destinations"
          description="Global regions curated for performance and longevity programs."
        />
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {regionCounts.map((rc) => {
            const meta = REGION_META[rc.region];
            return (
              <Link
                key={rc.region}
                href={`/destinations/${rc.region.toLowerCase()}`}
                className="rounded-2xl border border-border/60 bg-card p-6 transition hover:border-primary/60"
              >
                <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
                  {meta?.label ?? rc.region}
                </p>
                <p className="mt-3 text-lg font-semibold text-foreground">
                  {rc._count} retreats
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {meta?.description?.slice(0, 100) ?? "Explore curated retreats."}…
                </p>
              </Link>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
