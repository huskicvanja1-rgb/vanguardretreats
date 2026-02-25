import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import {
  PrismaClient,
  Category,
  Region,
  PriceUnit,
  PrivacyType,
  Currency,
} from "@prisma/client";

/* ------------------------------------------------------------------ */
/* Sync cleaned data → database                                       */
/* Replaces all scraped retreats with the cleaned/deduped version      */
/* ------------------------------------------------------------------ */

const prisma = new PrismaClient();

const ROOT = process.cwd();
const inputPath =
  process.argv[2] ||
  path.join(ROOT, "scripts/outscraper/output/cleaned.json");

type CleanedRetreat = {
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
  qualityScore: number;
  websiteDomain?: string;
  metadata: Record<string, unknown>;
};

const toEnum = <T extends string>(
  value: string,
  fallback: T,
  valid: T[]
): T => (valid.includes(value as T) ? (value as T) : fallback);

async function main() {
  const data = JSON.parse(
    fs.readFileSync(inputPath, "utf-8")
  ) as CleanedRetreat[];

  console.log(`=== Sync Cleaned Data → DB ===`);
  console.log(`Input: ${data.length} cleaned retreats`);
  console.log("");

  // Delete all existing retreats (cascade deletes images too)
  const deleted = await prisma.retreat.deleteMany({});
  console.log(`[1/2] Deleted ${deleted.count} existing retreats`);

  // Import cleaned data
  let created = 0;
  let errors = 0;

  for (const retreat of data) {
    try {
      await prisma.retreat.create({
        data: {
          name: retreat.name,
          slug: retreat.slug,
          shortDescription: retreat.shortDescription,
          longDescription: retreat.longDescription,
          categories: retreat.categories.map((item) =>
            toEnum(item, Category.PERFORMANCE, Object.values(Category))
          ),
          region: toEnum(
            retreat.region,
            Region.OTHER,
            Object.values(Region)
          ),
          country: retreat.country,
          city: retreat.city || null,
          priceFrom: retreat.priceFrom || 0,
          currency: toEnum(
            retreat.currency,
            Currency.USD,
            Object.values(Currency)
          ),
          priceUnit: toEnum(
            retreat.priceUnit,
            PriceUnit.PROGRAM,
            Object.values(PriceUnit)
          ),
          durationMinDays: retreat.durationMinDays || 5,
          durationMaxDays: retreat.durationMaxDays || 10,
          privacyType: toEnum(
            retreat.privacyType,
            PrivacyType.BOTH,
            Object.values(PrivacyType)
          ),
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
                create: retreat.images.map((img) => ({
                  url: img.url,
                  alt: img.alt || retreat.name,
                  sortOrder: img.sortOrder ?? 0,
                })),
              }
            : undefined,
        },
      });
      created++;
      if (created % 50 === 0) {
        console.log(`    Progress: ${created}/${data.length}...`);
      }
    } catch (err) {
      errors++;
      if (errors <= 5) {
        console.error(
          `    Error: "${retreat.name}" – ${(err as Error).message.slice(0, 100)}`
        );
      }
    }
  }

  console.log(`[2/2] Imported ${created} retreats (${errors} errors)`);
  console.log("");

  // Verify
  const total = await prisma.retreat.count();
  const featured = await prisma.retreat.count({ where: { featured: true } });
  const verified = await prisma.retreat.count({ where: { verified: true } });

  console.log("=== DB Verification ===");
  console.log(`Total:    ${total}`);
  console.log(`Featured: ${featured}`);
  console.log(`Verified: ${verified}`);
  console.log("\n✅ Sync complete");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
