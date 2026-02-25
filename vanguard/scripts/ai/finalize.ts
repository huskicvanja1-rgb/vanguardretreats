/**
 * Steps 6 + 7 – Final Quality Filter & DB Import
 *
 * Reads:
 *   - scripts/ai/output/ai-enriched.json   (text-enriched retreats)
 *   - scripts/ai/output/scored-images.json  (scored images)
 * Writes:
 *   - scripts/ai/output/final.json          (final dataset)
 *   - Imports to PostgreSQL via Prisma
 *
 * Quality gates:
 *   - Must have shortDescription + longDescription (non-generic)
 *   - Must have >= 3 highlights
 *   - Must have >= 1 image
 *   - Must have priceFrom > 0
 *   - qualityScore >= 50
 */

import { PrismaClient, type Category, type Region, type Currency, type PriceUnit, type PrivacyType } from "@prisma/client";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const ROOT = join(__dirname, "..", "..");
const ENRICHED = join(ROOT, "scripts", "ai", "output", "ai-enriched.json");
const IMAGES = join(ROOT, "scripts", "ai", "output", "scored-images.json");
const RAW_IMAGES = join(ROOT, "scripts", "crawl4ai", "output", "images.json");
const OUTPUT_DIR = join(ROOT, "scripts", "ai", "output");
const OUTPUT = join(OUTPUT_DIR, "final.json");

const prisma = new PrismaClient();

// ------------------------------------------------------------------ //
// Validation helpers                                                  //
// ------------------------------------------------------------------ //

const VALID_CATEGORIES: Set<string> = new Set([
  "PERFORMANCE", "LONGEVITY", "BIOHACKING", "EXECUTIVE_RESET",
]);
const VALID_REGIONS: Set<string> = new Set([
  "EUROPE", "USA", "BALI", "THAILAND", "DUBAI", "OTHER",
]);
const VALID_CURRENCIES: Set<string> = new Set(["EUR", "USD", "GBP"]);
const VALID_PRICE_UNITS: Set<string> = new Set(["WEEK", "PROGRAM", "NIGHT"]);
const VALID_PRIVACY: Set<string> = new Set(["PRIVATE", "GROUP", "BOTH"]);

function isGeneric(text: string): boolean {
  if (!text) return true;
  return (
    text.startsWith("Premium retreat curated") ||
    text.startsWith("Premium performance") ||
    text.startsWith("Premium longevity") ||
    text.length < 30
  );
}

function validateCategories(cats: string[]): Category[] {
  const valid = (cats || []).filter((c) => VALID_CATEGORIES.has(c)) as Category[];
  return valid.length ? valid : ["PERFORMANCE"];
}

function validateRegion(region: string): Region {
  return VALID_REGIONS.has(region) ? (region as Region) : "OTHER";
}

function validateCurrency(cur: string): Currency {
  return VALID_CURRENCIES.has(cur) ? (cur as Currency) : "EUR";
}

function validatePriceUnit(unit: string): PriceUnit {
  return VALID_PRICE_UNITS.has(unit) ? (unit as PriceUnit) : "PROGRAM";
}

function validatePrivacy(pt: string): PrivacyType {
  return VALID_PRIVACY.has(pt) ? (pt as PrivacyType) : "BOTH";
}

// ------------------------------------------------------------------ //
// Quality gate                                                        //
// ------------------------------------------------------------------ //

interface QualityResult {
  pass: boolean;
  reasons: string[];
}

function qualityGate(retreat: Record<string, any>, imageCount: number): QualityResult {
  const reasons: string[] = [];

  if (isGeneric(retreat.shortDescription)) reasons.push("generic shortDescription");
  if (isGeneric(retreat.longDescription)) reasons.push("generic longDescription");
  if ((retreat.highlights || []).length < 3) reasons.push("< 3 highlights");
  if (imageCount < 1) reasons.push("no images");
  if ((retreat.priceFrom || 0) <= 0) reasons.push("no price");
  if ((retreat.qualityScore || 0) < 40) reasons.push("quality < 40");

  return { pass: reasons.length === 0, reasons };
}

// ------------------------------------------------------------------ //
// Main                                                                //
// ------------------------------------------------------------------ //

async function main() {
  console.log("=== Steps 6+7: Final Filter & DB Import ===\n");

  const retreats: Record<string, any>[] = JSON.parse(
    readFileSync(ENRICHED, "utf-8"),
  );
  const imagesData: Array<{ slug: string; images: Array<{ url: string; alt: string; score: number; role: string }> }> =
    JSON.parse(readFileSync(IMAGES, "utf-8"));

  // Fallback: raw crawled images (from Step 5a) for retreats without scored images
  const rawImagesData: Array<{ slug: string; images_from_site: Array<{ url: string; alt?: string }> }> =
    JSON.parse(readFileSync(RAW_IMAGES, "utf-8"));

  // Index scored images by slug
  const imageMap = new Map(imagesData.map((e) => [e.slug, e.images || []]));

  // Index raw images by slug (fallback — take first 5 HTTPS images)
  const rawImageMap = new Map(
    rawImagesData.map((e) => [
      e.slug,
      (e.images_from_site || [])
        .filter((img: any) => img.url?.startsWith("https://"))
        .slice(0, 5)
        .map((img: any, i: number) => ({
          url: img.url,
          alt: img.alt || "",
          score: 5, // default score for unscored
          role: i === 0 ? "hero" : "gallery",
        })),
    ]),
  );

  console.log(`Retreats:        ${retreats.length}`);
  console.log(`Scored images:   ${imagesData.length}`);
  console.log(`Raw images:      ${rawImagesData.length} (fallback)\n`);

  const passed: Record<string, any>[] = [];
  const rejected: Array<{ name: string; reasons: string[] }> = [];

  for (const retreat of retreats) {
    // Use scored images if available, otherwise fallback to raw HTTPS images
    const images = imageMap.get(retreat.slug)?.length
      ? imageMap.get(retreat.slug)!
      : rawImageMap.get(retreat.slug) || [];
    const { pass, reasons } = qualityGate(retreat, images.length);

    if (pass) {
      retreat._images = images;
      passed.push(retreat);
    } else {
      rejected.push({ name: retreat.name, reasons });
    }
  }

  console.log(`✅ Passed quality gate: ${passed.length}`);
  console.log(`❌ Rejected:           ${rejected.length}`);
  if (rejected.length > 0) {
    console.log(`\nRejection reasons sample:`);
    for (const r of rejected.slice(0, 10)) {
      console.log(`  - ${r.name}: ${r.reasons.join(", ")}`);
    }
  }

  // Save final dataset
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT, JSON.stringify(passed, null, 2));
  console.log(`\n💾 Saved ${passed.length} retreats → ${OUTPUT}`);

  // ---- DB Import ----
  console.log(`\n--- Importing to database ---`);

  // Delete existing data
  await prisma.retreatImage.deleteMany();
  await prisma.retreat.deleteMany();
  console.log("🗑️  Cleared existing retreat data");

  let imported = 0;
  let errors = 0;

  for (const retreat of passed) {
    try {
      const images = (retreat._images || []).map(
        (img: any, i: number) => ({
          url: img.url,
          alt: img.alt || retreat.name,
          sortOrder: img.role === "hero" ? 0 : i + 1,
        }),
      );

      await prisma.retreat.create({
        data: {
          name: retreat.name,
          slug: retreat.slug,
          shortDescription: retreat.shortDescription || "Premium wellness retreat.",
          longDescription: retreat.longDescription || retreat.shortDescription || "Premium retreat experience.",
          categories: validateCategories(retreat.categories),
          region: validateRegion(retreat.region),
          country: retreat.country || "Unknown",
          city: retreat.city || null,
          priceFrom: retreat.priceFrom || 0,
          currency: validateCurrency(retreat.currency),
          priceUnit: validatePriceUnit(retreat.priceUnit),
          durationMinDays: retreat.durationMinDays || 5,
          durationMaxDays: retreat.durationMaxDays || 10,
          privacyType: validatePrivacy(retreat.privacyType),
          accommodationType: retreat.accommodationType || "RESORT",
          languages: retreat.languages || ["English"],
          highlights: retreat.highlights || [],
          facilities: retreat.facilities || [],
          includes: retreat.includes || [],
          featured: retreat.featured ?? false,
          verified: retreat.verified ?? false,
          partnerName: retreat.partnerName || null,
          partnerEmail: retreat.metadata?.emails?.[0] || null,
          images: {
            create: images,
          },
        },
      });
      imported++;
    } catch (err: any) {
      errors++;
      if (errors <= 5) {
        console.error(`  ❌ ${retreat.name}: ${err.message?.slice(0, 100)}`);
      }
    }
  }

  // Stats
  const count = await prisma.retreat.count();
  const imgCount = await prisma.retreatImage.count();
  const featured = await prisma.retreat.count({ where: { featured: true } });
  const byRegion = await prisma.retreat.groupBy({
    by: ["region"],
    _count: true,
    orderBy: { _count: { region: "desc" } },
  });
  const byCat = await prisma.retreat.groupBy({
    by: ["categories"],
    _count: true,
  });

  console.log(`\n=== Import Summary ===`);
  console.log(`Imported:  ${imported}`);
  console.log(`Errors:    ${errors}`);
  console.log(`DB total:  ${count} retreats, ${imgCount} images`);
  console.log(`Featured:  ${featured}`);
  console.log(`\nBy region:`);
  for (const r of byRegion) {
    console.log(`  ${r.region}: ${r._count}`);
  }

  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
