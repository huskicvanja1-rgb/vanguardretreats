/**
 * Analyze all retreats and select TOP 30 for "featured" status.
 * 
 * Scoring criteria:
 *   1. Price (higher = more premium perception)        — 40 pts max
 *   2. Location quality (premium regions)              — 30 pts max
 *   3. Image count (more images = better presentation) — 15 pts max
 *   4. Content richness (highlights, facilities, etc)  — 15 pts max
 * 
 * Usage: npx tsx scripts/select-featured.ts [--dry-run]
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const DRY_RUN = process.argv.includes("--dry-run");

/* ── Region quality tiers ─────────────────────────────────── */
const REGION_SCORE: Record<string, number> = {
  EUROPE: 30,    // Switzerland, Austria, France — top tier
  DUBAI: 28,     // Ultra-luxury positioning
  BALI: 25,      // Strong wellness brand
  USA: 24,       // Premium US destinations
  THAILAND: 22,  // Established wellness hubs
  OTHER: 15,     // Varies
};

/* ── Premium country bonuses ──────────────────────────────── */
const COUNTRY_BONUS: Record<string, number> = {
  "Switzerland": 10,
  "Austria": 8,
  "France": 7,
  "Italy": 7,
  "Spain": 5,
  "Portugal": 5,
  "United Kingdom": 5,
  "United Arab Emirates": 6,
  "United States": 4,
  "Indonesia": 4,  // Bali
  "Thailand": 3,
  "Greece": 4,
  "Maldives": 8,
  "Japan": 6,
  "Costa Rica": 4,
  "Mexico": 3,
};

async function main() {
  // Reset all featured flags first
  await prisma.retreat.updateMany({ data: { featured: false } });

  const retreats = await prisma.retreat.findMany({
    include: {
      images: { select: { id: true } },
    },
  });

  console.log(`\n📊 Analyzing ${retreats.length} retreats...\n`);

  const scored = retreats.map((r) => {
    // 1. Price score (0-40) — logarithmic scale, capped
    const priceNorm = Math.min(r.priceFrom / 15000, 1); // $15k+ = max
    const priceScore = Math.round(priceNorm * 40);

    // 2. Location score (0-30 base + up to 10 country bonus)
    const regionBase = REGION_SCORE[r.region] ?? 15;
    const countryBonus = COUNTRY_BONUS[r.country] ?? 0;
    const locationScore = Math.min(regionBase + countryBonus, 40);

    // 3. Image count score (0-15) — 4+ images = max
    const imgCount = r.images.length;
    const imageScore = Math.min(Math.round((imgCount / 4) * 15), 15);

    // 4. Content richness (0-15)
    const highlights = r.highlights?.length ?? 0;
    const facilities = r.facilities?.length ?? 0;
    const includes = r.includes?.length ?? 0;
    const descLen = (r.longDescription?.length ?? 0) / 500; // per 500 chars
    const contentRaw = highlights + facilities + includes + descLen;
    const contentScore = Math.min(Math.round((contentRaw / 15) * 15), 15);

    const totalScore = priceScore + locationScore + imageScore + contentScore;

    return {
      id: r.id,
      name: r.name,
      country: r.country,
      region: r.region,
      priceFrom: r.priceFrom,
      imgCount,
      priceScore,
      locationScore,
      imageScore,
      contentScore,
      totalScore,
    };
  });

  // Sort by total score descending
  scored.sort((a, b) => b.totalScore - a.totalScore);

  // Ensure diversity: max 8 per region
  const selected: typeof scored = [];
  const regionCounts: Record<string, number> = {};
  const MAX_PER_REGION = 8;

  for (const r of scored) {
    if (selected.length >= 30) break;
    const rc = regionCounts[r.region] ?? 0;
    if (rc >= MAX_PER_REGION) continue;
    selected.push(r);
    regionCounts[r.region] = rc + 1;
  }

  // Print results
  console.log("🏆 TOP 30 FEATURED RETREATS:\n");
  console.log(
    "  #  | Score | Price    | Imgs | Region    | Country              | Name"
  );
  console.log("─".repeat(110));

  for (let i = 0; i < selected.length; i++) {
    const r = selected[i];
    const num = String(i + 1).padStart(3);
    const score = String(r.totalScore).padStart(5);
    const price = `$${r.priceFrom.toLocaleString()}`.padStart(8);
    const imgs = String(r.imgCount).padStart(4);
    const region = r.region.padEnd(9);
    const country = r.country.padEnd(20);
    const name = r.name.substring(0, 45);
    console.log(`  ${num} | ${score} | ${price} | ${imgs} | ${region} | ${country} | ${name}`);
  }

  // Region distribution
  console.log("\n📍 Region distribution:");
  for (const [region, count] of Object.entries(regionCounts).sort((a, b) => b[1] - a[1])) {
    console.log(`   ${region}: ${count}`);
  }

  if (DRY_RUN) {
    console.log("\n🔍 DRY RUN — no changes made to database.\n");
  } else {
    // Update featured flag
    const ids = selected.map((r) => r.id);
    const result = await prisma.retreat.updateMany({
      where: { id: { in: ids } },
      data: { featured: true },
    });
    console.log(`\n✅ Marked ${result.count} retreats as featured.\n`);
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
