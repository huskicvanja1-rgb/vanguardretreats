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
  params: Promise<{ region: string; country: string }>;
}): Promise<Metadata> {
  const { region: regionSlug, country: countrySlug } = await params;
  const region = regionFromSlug(regionSlug);
  if (!region) return { title: "Not found" };

  // Resolve country name from DB
  const sample = await prisma.retreat.findFirst({
    where: {
      region,
      country: { contains: countrySlug.replace(/-/g, " "), mode: "insensitive" },
    },
    select: { country: true },
  });

  const countryName = sample?.country ?? countrySlug.replace(/-/g, " ");

  return {
    title: `${countryName} Retreats`,
    description: `Curated performance and longevity retreats in ${countryName}.`,
    alternates: {
      canonical: `https://vanguardretreats.com/destinations/${regionSlug}/${countrySlug}`,
    },
  };
}

export default async function DestinationCountryPage({
  params,
}: {
  params: Promise<{ region: string; country: string }>;
}) {
  const { region: regionSlug, country: countrySlug } = await params;
  const region = regionFromSlug(regionSlug);
  if (!region) notFound();

  const meta = REGION_META[region];
  const searchCountry = countrySlug.replace(/-/g, " ");

  const retreats = await prisma.retreat.findMany({
    where: {
      region,
      country: { contains: searchCountry, mode: "insensitive" },
    },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ featured: "desc" }, { priceFrom: "asc" }],
  });

  if (retreats.length === 0) notFound();

  // Use actual country name from first result
  const countryName = retreats[0].country;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <SectionHeading
          eyebrow={meta?.label ?? region}
          title={countryName}
          description={`${retreats.length} curated performance and longevity programs in ${countryName}.`}
        />
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {retreats.map((retreat) => (
            <RetreatCard key={retreat.id} retreat={retreat} />
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
