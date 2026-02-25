import fs from "node:fs";
import path from "node:path";
import { PrismaClient, Category, Region, PriceUnit, PrivacyType, Currency } from "@prisma/client";

const prisma = new PrismaClient();

const ROOT = process.cwd();
const inputPath = process.argv[2] || path.join(ROOT, "scripts/outscraper/output/normalized.json");

type NormalizedRetreat = {
  name: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  categories: string[];
  region: string;
  country: string;
  city?: string;
  priceFrom: number;
  currency: string;
  priceUnit: string;
  durationMinDays: number;
  durationMaxDays: number;
  privacyType: string;
  accommodationType: string;
  languages: string[];
  highlights: string[];
  facilities: string[];
  includes: string[];
  featured: boolean;
  verified: boolean;
  partnerName?: string;
  partnerEmail?: string;
  images: { url: string; alt: string; sortOrder: number }[];
};

const toEnum = <T extends string>(value: string, fallback: T, valid: T[]) =>
  (valid.includes(value as T) ? (value as T) : fallback);

async function main() {
  const data = JSON.parse(fs.readFileSync(inputPath, "utf-8")) as NormalizedRetreat[];
  console.log(`Importing ${data.length} retreats...`);

  let created = 0;
  let skipped = 0;
  let errors = 0;

  for (const retreat of data) {
    const exists = await prisma.retreat.findUnique({ where: { slug: retreat.slug } });
    if (exists) {
      skipped++;
      continue;
    }

    try {
      await prisma.retreat.create({
        data: {
          name: retreat.name,
          slug: retreat.slug,
          shortDescription: retreat.shortDescription,
          longDescription: retreat.longDescription,
          categories: retreat.categories.map((item) => toEnum(item, Category.PERFORMANCE, Object.values(Category))),
          region: toEnum(retreat.region, Region.OTHER, Object.values(Region)),
          country: retreat.country,
          city: retreat.city || null,
          priceFrom: retreat.priceFrom || 0,
          currency: toEnum(retreat.currency, Currency.USD, Object.values(Currency)),
          priceUnit: toEnum(retreat.priceUnit, PriceUnit.PROGRAM, Object.values(PriceUnit)),
          durationMinDays: retreat.durationMinDays || 5,
          durationMaxDays: retreat.durationMaxDays || 10,
          privacyType: toEnum(retreat.privacyType, PrivacyType.BOTH, Object.values(PrivacyType)),
          accommodationType: retreat.accommodationType || "Resort",
          languages: retreat.languages || [],
          highlights: retreat.highlights || [],
          facilities: retreat.facilities || [],
          includes: retreat.includes || [],
          featured: retreat.featured || false,
          verified: retreat.verified || false,
          partnerName: retreat.partnerName || null,
          partnerEmail: retreat.partnerEmail || null,
          images: retreat.images?.length
            ? {
                create: retreat.images.map((image) => ({
                  url: image.url,
                  alt: image.alt || retreat.name,
                  sortOrder: image.sortOrder ?? 0,
                })),
              }
            : undefined,
        },
      });
      created++;
      if (created % 50 === 0) {
        console.log(`  Progress: ${created} created, ${skipped} skipped...`);
      }
    } catch (err) {
      errors++;
      console.error(`  Error importing "${retreat.name}": ${(err as Error).message}`);
    }
  }

  console.log(`\n✅ Import complete: ${created} created, ${skipped} skipped, ${errors} errors`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
