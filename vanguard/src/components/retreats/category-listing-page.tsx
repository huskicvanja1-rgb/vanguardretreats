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
import type { CategoryLanding } from "@/lib/seo";

interface CategoryListingPageProps {
  landing: CategoryLanding;
}

export async function CategoryListingPage({ landing }: CategoryListingPageProps) {
  const retreats = await prisma.retreat.findMany({
    where: { categories: { has: landing.category } },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ featured: "desc" }, { verified: "desc" }, { priceFrom: "asc" }],
    take: 24,
  });

  const regionCounts = await prisma.retreat.groupBy({
    by: ["region"],
    where: { categories: { has: landing.category } },
    _count: true,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
            Category
          </p>
          <h1 className="font-serif text-4xl md:text-5xl">{landing.title}</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            {landing.headline}
          </p>
          <p className="max-w-3xl text-sm text-muted-foreground">
            {landing.description}
          </p>
        </div>

        {regionCounts.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-3">
            {regionCounts.map((rc) => (
              <Link
                key={rc.region}
                href={`/retreats?categories=${landing.category}&region=${rc.region}`}
                className="rounded-full border border-border/60 px-4 py-2 text-sm text-muted-foreground transition hover:border-primary/60 hover:text-foreground"
              >
                {rc.region.replace("_", " ")} ({rc._count})
              </Link>
            ))}
          </div>
        )}

        <section className="mt-12">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {retreats.length} {landing.title.toLowerCase()}
            </p>
            <Link
              href={`/retreats?categories=${landing.category}`}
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
            title={`${landing.title} FAQ`}
            description="Common questions about this retreat category."
          />
          <Accordion type="single" collapsible className="mt-6">
            {landing.faq.map((item, i) => (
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
              mainEntity: landing.faq.map((item) => ({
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
