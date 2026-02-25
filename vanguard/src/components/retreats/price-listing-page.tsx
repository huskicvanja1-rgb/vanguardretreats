import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { RetreatCard } from "@/components/retreat-card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { PriceBucket } from "@/lib/seo";

interface PriceListingPageProps {
  bucket: PriceBucket;
}

export async function PriceListingPage({ bucket }: PriceListingPageProps) {
  const where: Record<string, unknown> = {};
  if (bucket.minPrice != null && bucket.maxPrice != null) {
    where.priceFrom = { gte: bucket.minPrice, lte: bucket.maxPrice };
  } else if (bucket.minPrice != null) {
    where.priceFrom = { gte: bucket.minPrice };
  } else if (bucket.maxPrice != null) {
    where.priceFrom = { lte: bucket.maxPrice };
  }

  const retreats = await prisma.retreat.findMany({
    where,
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ priceFrom: "asc" }, { featured: "desc" }],
    take: 24,
  });

  const categoryCounts = await prisma.retreat.groupBy({
    by: ["categories"],
    where,
    _count: true,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
            Price Range
          </p>
          <h1 className="font-serif text-4xl md:text-5xl">{bucket.title}</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            {bucket.headline}
          </p>
          <p className="max-w-3xl text-sm text-muted-foreground">
            {bucket.description}
          </p>
        </div>

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {retreats.length} retreats in this range
            </p>
            <Link
              href={`/retreats?${bucket.minPrice ? `budgetMin=${bucket.minPrice}` : ""}${bucket.minPrice && bucket.maxPrice ? "&" : ""}${bucket.maxPrice ? `budgetMax=${bucket.maxPrice}` : ""}`}
              className="text-sm text-primary hover:text-primary/80"
            >
              View all with filters →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {retreats.map((retreat) => (
              <RetreatCard key={retreat.id} retreat={retreat} />
            ))}
          </div>
        </section>

        <section className="mt-16">
          <SectionHeading
            eyebrow="FAQ"
            title={`${bucket.title} FAQ`}
            description="Common questions about retreats in this price range."
          />
          <Accordion type="single" collapsible className="mt-6">
            {bucket.faq.map((item, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left text-foreground">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: bucket.faq.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            }),
          }}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
