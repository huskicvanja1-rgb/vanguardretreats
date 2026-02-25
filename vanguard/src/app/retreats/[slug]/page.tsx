import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { LeadForm } from "@/components/lead-form";
import { RetreatCard } from "@/components/retreat-card";
import { RetreatGallery } from "@/components/retreat-gallery";
import { formatCurrency, formatPriceUnit } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const retreat = await prisma.retreat.findUnique({ where: { slug } });
  if (!retreat) return { title: "Retreat not found" };

  return {
    title: retreat.name,
    description: retreat.shortDescription,
    alternates: {
      canonical: `https://vanguardretreats.com/retreats/${retreat.slug}`,
    },
    openGraph: {
      title: retreat.name,
      description: retreat.shortDescription,
      url: `https://vanguardretreats.com/retreats/${retreat.slug}`,
      type: "article",
    },
  };
}

export default async function RetreatDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const retreat = await prisma.retreat.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });

  if (!retreat) {
    notFound();
  }

  const similarRetreats = await prisma.retreat.findMany({
    where: {
      id: { not: retreat.id },
      OR: [{ region: retreat.region }, { categories: { hasSome: retreat.categories } }],
    },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    take: 3,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                {retreat.country} · {retreat.region}
              </p>
              <h1 className="font-serif text-4xl md:text-5xl">{retreat.name}</h1>
              <p className="text-muted-foreground">{retreat.shortDescription}</p>
              <div className="flex flex-wrap gap-2">
                {retreat.categories.map((category) => (
                  <Badge key={category} variant="outline" className="border-border/70 text-muted-foreground">
                      {category.replaceAll("_", " ")}
                  </Badge>
                ))}
              </div>
            </div>
            <RetreatGallery images={retreat.images} />
            <div className="space-y-4">
              <SectionHeading title="Program overview" />
              <p className="text-sm text-muted-foreground">{retreat.longDescription}</p>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-border/60 bg-card p-6">
                <p className="text-sm font-semibold text-foreground">Program highlights</p>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {retreat.highlights.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border/60 bg-card p-6">
                <p className="text-sm font-semibold text-foreground">Facilities & methods</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {retreat.facilities.map((item) => (
                    <Badge key={item} variant="secondary" className="bg-secondary text-foreground">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-border/60 bg-card p-6">
                <p className="text-sm font-semibold text-foreground">What’s included</p>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {retreat.includes.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border/60 bg-card p-6">
                <p className="text-sm font-semibold text-foreground">Who it’s for</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  Executives, founders, and high achievers seeking structured performance and longevity resets.
                </p>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-border/60 bg-card p-6">
              <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Key facts</p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <span className="shrink-0">Duration</span>
                  <span className="text-right text-foreground">
                    {retreat.durationMinDays}-{retreat.durationMaxDays} days
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <span className="shrink-0">From</span>
                  <span className="text-right text-foreground">
                    {formatCurrency(retreat.priceFrom, retreat.currency)} / {formatPriceUnit(retreat.priceUnit)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <span className="shrink-0">Privacy</span>
                  <span className="text-right text-foreground">{retreat.privacyType}</span>
                </div>
                <div className="flex justify-between gap-4 text-muted-foreground">
                  <span className="shrink-0">Accommodation</span>
                  <span className="text-right text-foreground">{retreat.accommodationType}</span>
                </div>
                {retreat.languages.length > 0 && (
                  <div className="text-muted-foreground">
                    <span className="shrink-0">Languages</span>
                    <p className="mt-1 text-right text-foreground leading-relaxed">
                      {retreat.languages.join(", ")}
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card p-6">
              <p className="text-sm font-semibold text-foreground">Request availability</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Submit your availability window and budget. Partners respond directly.
              </p>
              <div className="mt-4">
                <LeadForm type="AVAILABILITY" retreatId={retreat.id} ctaLabel="Request availability" />
              </div>
            </div>
          </aside>
        </div>

        <section className="mt-16">
          <SectionHeading title="Similar retreats" description="Programs with similar category or region focus." />
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {similarRetreats.map((item) => (
              <RetreatCard key={item.id} retreat={item} />
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Place",
            name: retreat.name,
            description: retreat.shortDescription,
            address: {
              "@type": "PostalAddress",
              addressCountry: retreat.country,
              addressLocality: retreat.city || retreat.country,
            },
            offers: {
              "@type": "Offer",
              price: retreat.priceFrom,
              priceCurrency: retreat.currency,
              url: `https://vanguardretreats.com/retreats/${retreat.slug}`,
            },
          }),
        }}
      />
    </div>
  );
}
