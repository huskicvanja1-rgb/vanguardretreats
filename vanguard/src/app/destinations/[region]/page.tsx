import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Region } from "@prisma/client";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { RetreatCard } from "@/components/retreat-card";
import { REGION_META } from "@/lib/seo";

function regionFromSlug(slug: string): Region | null {
  const upper = slug.toUpperCase() as Region;
  return Object.values(Region).includes(upper) ? upper : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ region: string }>;
}): Promise<Metadata> {
  const { region: slug } = await params;
  const region = regionFromSlug(slug);
  if (!region) return { title: "Region not found" };
  const meta = REGION_META[region];
  return {
    title: meta?.label ?? region,
    description: meta?.metaDescription ?? `Retreats in ${meta?.label ?? region}.`,
    alternates: { canonical: `https://vanguardretreats.com/destinations/${slug}` },
  };
}

export default async function RegionPage({
  params,
}: {
  params: Promise<{ region: string }>;
}) {
  const { region: slug } = await params;
  const region = regionFromSlug(slug);
  if (!region) notFound();

  const meta = REGION_META[region];

  // Get countries with retreat counts from DB
  const countryCounts = await prisma.retreat.groupBy({
    by: ["country"],
    where: { region },
    _count: true,
    orderBy: { _count: { country: "desc" } },
  });

  // Also get a few featured retreats for this region
  const featuredRetreats = await prisma.retreat.findMany({
    where: { region },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ featured: "desc" }, { priceFrom: "asc" }],
    take: 6,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
            Destination
          </p>
          <h1 className="font-serif text-4xl md:text-5xl">
            {meta?.label ?? region}
          </h1>
          <p className="max-w-3xl text-sm text-muted-foreground">
            {meta?.description ?? "Explore curated retreats in this region."}
          </p>
        </div>

        <section className="mt-10">
          <SectionHeading title="Countries" />
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {countryCounts.map((cc) => {
              const countrySlug = cc.country
                .toLowerCase()
                .replace(/\s+/g, "-");
              return (
                <Link
                  key={cc.country}
                  href={`/destinations/${slug}/${countrySlug}`}
                  className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground transition hover:border-primary/60"
                >
                  <p className="text-base font-semibold text-foreground">
                    {cc.country}
                  </p>
                  <p className="mt-2">{cc._count} retreats</p>
                </Link>
              );
            })}
          </div>
        </section>

        {featuredRetreats.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center justify-between">
              <SectionHeading title={`Top retreats in ${meta?.label ?? region}`} />
              <Link
                href={`/retreats?region=${region}`}
                className="text-sm text-primary hover:text-primary/80"
              >
                View all →
              </Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredRetreats.map((retreat) => (
                <RetreatCard key={retreat.id} retreat={retreat} />
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
