import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LANDINGS, PRICE_BUCKETS } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://vanguardretreats.com";
  const now = new Date();

  const staticRoutes = [
    "",
    "/retreats",
    "/apply",
    "/destinations",
    "/guides",
    "/about",
    "/pricing",
    "/privacy",
    "/terms",
  ];

  const [retreats, guides] = await Promise.all([
    prisma.retreat.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.guide.findMany({ select: { slug: true, createdAt: true } }),
  ]);

  // Category landing pages
  const categoryPages = CATEGORY_LANDINGS.map((c) => ({
    url: `${baseUrl}/retreats/${c.slug}`,
    lastModified: now,
  }));

  // Price bucket pages
  const pricePages = PRICE_BUCKETS.map((b) => ({
    url: `${baseUrl}/prices/${b.slug}`,
    lastModified: now,
  }));

  // DB-driven destination pages (regions + countries)
  const regionCounts = await prisma.retreat.groupBy({
    by: ["region"],
    _count: true,
  });

  const regionPages = regionCounts.map((rc) => ({
    url: `${baseUrl}/destinations/${rc.region.toLowerCase()}`,
    lastModified: now,
  }));

  // Get unique country/region combos from DB
  const countryRegionPairs = await prisma.retreat.findMany({
    select: { region: true, country: true },
    distinct: ["region", "country"],
  });

  const countryPages = countryRegionPairs.map((pair) => ({
    url: `${baseUrl}/destinations/${pair.region.toLowerCase()}/${pair.country.toLowerCase().replace(/\s+/g, "-")}`,
    lastModified: now,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: now,
    })),
    ...categoryPages,
    ...pricePages,
    ...regionPages,
    ...countryPages,
    ...retreats.map((retreat) => ({
      url: `${baseUrl}/retreats/${retreat.slug}`,
      lastModified: retreat.updatedAt,
    })),
    ...guides.map((guide) => ({
      url: `${baseUrl}/guides/${guide.slug}`,
      lastModified: guide.createdAt,
    })),
  ];
}
