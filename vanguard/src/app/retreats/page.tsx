import Link from "next/link";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { RetreatCard } from "@/components/retreat-card";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { RetreatFilters } from "@/components/retreats/retreat-filters";
import { LeadForm } from "@/components/lead-form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Category, PrivacyType, Region } from "@prisma/client";

export const metadata: Metadata = {
  title: "Retreats",
  description: "Explore curated performance and longevity retreats worldwide.",
};

const PER_PAGE = 12;

type SearchParams = {
  categories?: string;
  region?: string;
  country?: string;
  durationMin?: string;
  durationMax?: string;
  budgetMin?: string;
  budgetMax?: string;
  privacyType?: string;
  sort?: string;
  page?: string;
};

export default async function RetreatsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const categories = params.categories ? (params.categories.split(",") as Category[]) : undefined;
  const region = params.region as Region | undefined;
  const country = params.country;
  const privacyType = params.privacyType as PrivacyType | undefined;

  const durationMin = params.durationMin ? Number(params.durationMin) : undefined;
  const durationMax = params.durationMax ? Number(params.durationMax) : undefined;
  const budgetMin = params.budgetMin ? Number(params.budgetMin) : undefined;
  const budgetMax = params.budgetMax ? Number(params.budgetMax) : undefined;
  const page = params.page ? Number(params.page) : 1;
  const query = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== "")
  );

  const orderBy =
    params.sort === "price"
      ? [{ priceFrom: "asc" }]
      : params.sort === "duration"
      ? [{ durationMinDays: "asc" }]
      : [{ featured: "desc" }, { verified: "desc" }, { priceFrom: "asc" }];

  const where = {
    ...(categories?.length ? { categories: { hasSome: categories } } : {}),
    ...(region ? { region } : {}),
    ...(country ? { country: { contains: country, mode: "insensitive" as const } } : {}),
    ...(privacyType ? { privacyType } : {}),
    ...(durationMin ? { durationMinDays: { gte: durationMin } } : {}),
    ...(durationMax ? { durationMaxDays: { lte: durationMax } } : {}),
    ...(budgetMin ? { priceFrom: { gte: budgetMin } } : {}),
    ...(budgetMax ? { priceFrom: { lte: budgetMax } } : {}),
  };

  const [total, retreats] = await Promise.all([
    prisma.retreat.count({ where }),
    prisma.retreat.findMany({
      where,
      include: { images: { orderBy: { sortOrder: "asc" } } },
      orderBy,
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow="Marketplace"
            title="Retreats"
            description="Filter by performance focus, location, and program structure."
          />
          <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
            <RetreatFilters />
            <div className="space-y-6">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{total} retreats</span>
                <span>Page {page} of {totalPages}</span>
              </div>
              {retreats.length ? (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {retreats.map((retreat) => (
                    <RetreatCard key={retreat.id} retreat={retreat} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-border/60 bg-card p-8 text-sm text-muted-foreground">
                  No retreats match this filter set.
                </div>
              )}
              <div className="flex items-center justify-between">
                <Link
                  href={{ pathname: "/retreats", query: { ...query, page: Math.max(1, page - 1) } }}
                  className={`text-sm ${page <= 1 ? "pointer-events-none text-muted-foreground/40" : "text-primary"}`}
                >
                  Previous
                </Link>
                <Link
                  href={{ pathname: "/retreats", query: { ...query, page: Math.min(totalPages, page + 1) } }}
                  className={`text-sm ${page >= totalPages ? "pointer-events-none text-muted-foreground/40" : "text-primary"}`}
                >
                  Next
                </Link>
              </div>
            </div>
          </div>
        </div>

        <section className="mt-16 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <SectionHeading
              eyebrow="Private match"
              title="Need a tailored recommendation?"
              description="Request a private match with your preferred region, window, and performance goals."
            />
            <p className="text-sm text-muted-foreground">
              We respond within 1 business day with curated options aligned to your criteria.
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card p-6">
            <LeadForm type="PRIVATE_MATCH" ctaLabel="Request private match" />
          </div>
        </section>

        <section className="mt-16">
          <SectionHeading
            eyebrow="FAQ"
            title="Retreats FAQ"
            description="Direct answers on how listings, verification, and lead requests work."
          />
          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="item-1">
              <AccordionTrigger>How are retreats verified?</AccordionTrigger>
              <AccordionContent>
                We validate partner credentials, program structure, and operational readiness before adding verified
                status.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>What does “featured” mean?</AccordionTrigger>
              <AccordionContent>
                Featured retreats receive premium placement based on performance outcomes and partner engagement.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger>Do I need to call to book?</AccordionTrigger>
              <AccordionContent>
                No. Submit a request and partners respond directly with availability and next steps.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "How are retreats verified?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "We validate partner credentials, program structure, and operational readiness before adding verified status.",
                },
              },
              {
                "@type": "Question",
                name: "What does featured mean?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Featured retreats receive premium placement based on performance outcomes and partner engagement.",
                },
              },
              {
                "@type": "Question",
                name: "Do I need to call to book?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "No. Submit a request and partners respond directly with availability and next steps.",
                },
              },
            ],
          }),
        }}
      />
    </div>
  );
}
