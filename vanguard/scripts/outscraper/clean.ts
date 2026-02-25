import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

/* ------------------------------------------------------------------ */
/* Step 2 – Cleaning & Deduplication                                  */
/*                                                                    */
/* Input:  scripts/outscraper/output/normalized.json  (from Step 1)   */
/* Output: scripts/outscraper/output/cleaned.json                     */
/*                                                                    */
/* Pipeline:                                                          */
/*   1. Normalize country / city names                                */
/*   2. Deduplicate by website domain                                 */
/*   3. Deduplicate by fuzzy name similarity                          */
/*   4. Remove non-retreat businesses (generic hotels, restaurants)   */
/*   5. Calculate quality score                                       */
/*   6. Sort by quality score descending                              */
/* ------------------------------------------------------------------ */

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
  metadata: Record<string, unknown>;
};

type CleanedRetreat = NormalizedRetreat & {
  qualityScore: number;
  websiteDomain?: string;
};

const ROOT = process.cwd();
const inputPath =
  process.argv[2] || path.join(ROOT, "scripts/outscraper/output/normalized.json");
const outputPath =
  process.argv[3] || path.join(ROOT, "scripts/outscraper/output/cleaned.json");

/* ------------------------------------------------------------------ */
/* 1. Country & City Normalization                                    */
/* ------------------------------------------------------------------ */

const COUNTRY_MAP: Record<string, string> = {
  "united states of america": "United States",
  "united states": "United States",
  usa: "United States",
  us: "United States",
  "united arab emirates": "United Arab Emirates",
  uae: "United Arab Emirates",
  uk: "United Kingdom",
  "united kingdom": "United Kingdom",
  "great britain": "United Kingdom",
  "republic of indonesia": "Indonesia",
  "kingdom of thailand": "Thailand",
  "swiss confederation": "Switzerland",
  "hellenic republic": "Greece",
  "portuguese republic": "Portugal",
  "french republic": "France",
  "republic of austria": "Austria",
  "kingdom of spain": "Spain",
  "italian republic": "Italy",
  "principality of monaco": "Monaco",
};

function normalizeCountry(raw: string): string {
  if (!raw || raw === "Unknown") return "Unknown";
  const lower = raw.trim().toLowerCase();
  return COUNTRY_MAP[lower] || raw.trim();
}

function normalizeCity(city: string | undefined): string | undefined {
  if (!city) return undefined;
  const trimmed = city.trim();
  if (!trimmed || trimmed === "Unknown" || trimmed === "N/A") return undefined;
  // Capitalize each word
  return trimmed.replace(/\b\w/g, (c) => c.toUpperCase());
}

/* ------------------------------------------------------------------ */
/* 2. Website Domain Extraction                                       */
/* ------------------------------------------------------------------ */

function extractDomain(url: string): string | undefined {
  if (!url) return undefined;
  try {
    const hostname = new URL(
      url.startsWith("http") ? url : `https://${url}`
    ).hostname.toLowerCase();
    // Remove www. prefix
    return hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

/* ------------------------------------------------------------------ */
/* 3. Fuzzy Name Similarity                                           */
/* ------------------------------------------------------------------ */

function normalizeForComparison(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function similarity(a: string, b: string): number {
  const na = normalizeForComparison(a);
  const nb = normalizeForComparison(b);
  if (na === nb) return 1;

  // Token overlap (Jaccard)
  const tokensA = new Set(na.split(" "));
  const tokensB = new Set(nb.split(" "));
  const intersection = [...tokensA].filter((t) => tokensB.has(t)).length;
  const union = new Set([...tokensA, ...tokensB]).size;

  return union === 0 ? 0 : intersection / union;
}

/* ------------------------------------------------------------------ */
/* 4. Non-Retreat Filter                                              */
/* ------------------------------------------------------------------ */

const NON_RETREAT_PATTERNS = [
  /^(the )?restaurant /i,
  /^(the )?café /i,
  /^(the )?bar /i,
  /\bcar rental\b/i,
  /\btravel agenc/i,
  /\btour operator\b/i,
  /\breal estate\b/i,
  /\bgrocery\b/i,
  /\bsupermarket\b/i,
  /\bairport\b/i,
  /\bshuttle\b/i,
  /\bcar hire\b/i,
  /\bmall\b/i,
  /\bshopping\b/i,
  /\bpharmacy\b/i,
  /\bdentist\b/i,
  /\bdermatolog/i,
  /\bveterinar/i,
  /\bpet /i,
  /\bdog /i,
  /\bcat /i,
];

const RETREAT_SIGNAL_KEYWORDS = [
  "retreat",
  "wellness",
  "spa",
  "resort",
  "clinic",
  "health",
  "recovery",
  "performance",
  "longevity",
  "biohacking",
  "detox",
  "rejuvenation",
  "healing",
  "meditation",
  "mindfulness",
  "rehabilitation",
  "hotel",
  "villa",
  "institute",
  "center",
  "centre",
  "sanctuary",
  "haven",
  "lodge",
  "estate",
  "camp",
  "hideaway",
  "oasis",
];

function isLikelyRetreat(retreat: NormalizedRetreat): boolean {
  const combined = [
    retreat.name,
    String(retreat.metadata.description || ""),
    String(retreat.metadata.subtypes || ""),
  ]
    .join(" ")
    .toLowerCase();

  // Reject if matches non-retreat patterns
  if (NON_RETREAT_PATTERNS.some((p) => p.test(combined))) return false;

  // Must contain at least one retreat signal
  return RETREAT_SIGNAL_KEYWORDS.some((kw) => combined.includes(kw));
}

/* ------------------------------------------------------------------ */
/* 5. Quality Score                                                   */
/* ------------------------------------------------------------------ */

function calculateQualityScore(r: NormalizedRetreat): number {
  let score = 0;

  // Rating (0-30 points)
  const rating = Number(r.metadata.rating || 0);
  score += Math.min(30, Math.round(rating * 6));

  // Reviews (0-20 points) - logarithmic scale
  const reviews = Number(r.metadata.reviewsCount || 0);
  score += Math.min(20, Math.round(Math.log10(reviews + 1) * 7));

  // Has website (10 points)
  if (r.metadata.website) score += 10;

  // Has description (5 points)
  if (r.metadata.description) score += 5;

  // Photos count (0-10 points)
  const photos = Number(r.metadata.photosCount || 0);
  score += Math.min(10, Math.round(Math.log10(photos + 1) * 5));

  // Has phone (5 points)
  if (r.metadata.phone) score += 5;

  // Has coordinates (5 points)
  if (r.metadata.latitude && r.metadata.longitude) score += 5;

  // Retreat-relevant name (5 points)
  const nameLower = r.name.toLowerCase();
  if (
    RETREAT_SIGNAL_KEYWORDS.some(
      (kw) => kw !== "hotel" && nameLower.includes(kw)
    )
  ) {
    score += 5;
  }

  // Penalty for generic names
  if (/^(the |hotel |resort )$/i.test(r.name.trim())) score -= 10;

  // Categories matched (0-5 points)
  if (
    r.categories.length > 0 &&
    !r.categories.every((c) => c === "PERFORMANCE")
  ) {
    score += 5;
  }

  return Math.max(0, Math.min(100, score));
}

/* ------------------------------------------------------------------ */
/* Main Pipeline                                                      */
/* ------------------------------------------------------------------ */

function main() {
  const data = JSON.parse(
    fs.readFileSync(inputPath, "utf-8")
  ) as NormalizedRetreat[];

  console.log("=== Step 2: Cleaning & Deduplication ===");
  console.log(`Input: ${data.length} retreats`);
  console.log("");

  // Phase 1: Normalize countries/cities
  for (const r of data) {
    r.country = normalizeCountry(r.country);
    r.city = normalizeCity(r.city);
  }
  console.log("[1/5] ✅ Country/city normalization done");

  // Phase 2: Filter non-retreat businesses
  const retreatsOnly = data.filter((r) => isLikelyRetreat(r));
  const removedNonRetreat = data.length - retreatsOnly.length;
  console.log(
    `[2/5] ✅ Non-retreat filter: removed ${removedNonRetreat} (${retreatsOnly.length} remaining)`
  );

  // Phase 3: Deduplicate by website domain
  const byDomain = new Map<string, NormalizedRetreat>();
  const noDomain: NormalizedRetreat[] = [];
  let domainDupes = 0;

  for (const r of retreatsOnly) {
    const domain = extractDomain(String(r.metadata.website || ""));
    if (!domain) {
      noDomain.push(r);
      continue;
    }
    if (byDomain.has(domain)) {
      domainDupes++;
      // Keep the one with more reviews
      const existing = byDomain.get(domain)!;
      const existingReviews = Number(existing.metadata.reviewsCount || 0);
      const newReviews = Number(r.metadata.reviewsCount || 0);
      if (newReviews > existingReviews) {
        byDomain.set(domain, r);
      }
    } else {
      byDomain.set(domain, r);
    }
  }

  let afterDomainDedup = [...byDomain.values(), ...noDomain];
  console.log(
    `[3/5] ✅ Domain dedup: removed ${domainDupes} duplicates (${afterDomainDedup.length} remaining)`
  );

  // Phase 4: Fuzzy name dedup (within same country)
  const byCountry = new Map<string, NormalizedRetreat[]>();
  for (const r of afterDomainDedup) {
    const key = r.country || "Unknown";
    if (!byCountry.has(key)) byCountry.set(key, []);
    byCountry.get(key)!.push(r);
  }

  const afterNameDedup: NormalizedRetreat[] = [];
  let nameDupes = 0;

  for (const [, group] of byCountry) {
    const kept: NormalizedRetreat[] = [];
    for (const r of group) {
      const isDupe = kept.some((existing) => {
        const sim = similarity(existing.name, r.name);
        return sim >= 0.75; // 75% token overlap = duplicate
      });
      if (isDupe) {
        nameDupes++;
      } else {
        kept.push(r);
      }
    }
    afterNameDedup.push(...kept);
  }
  console.log(
    `[4/5] ✅ Name dedup: removed ${nameDupes} fuzzy duplicates (${afterNameDedup.length} remaining)`
  );

  // Phase 5: Calculate quality scores and sort
  const cleaned: CleanedRetreat[] = afterNameDedup.map((r) => ({
    ...r,
    qualityScore: calculateQualityScore(r),
    websiteDomain: extractDomain(String(r.metadata.website || "")),
  }));

  cleaned.sort((a, b) => b.qualityScore - a.qualityScore);

  // Update featured/verified based on quality score
  for (const r of cleaned) {
    r.featured = r.qualityScore >= 70;
    r.verified = r.qualityScore >= 50;
  }

  console.log(`[5/5] ✅ Quality scoring done`);
  console.log("");

  // Stats
  const featured = cleaned.filter((r) => r.featured).length;
  const verified = cleaned.filter((r) => r.verified).length;
  const avgScore = Math.round(
    cleaned.reduce((sum, r) => sum + r.qualityScore, 0) / cleaned.length
  );

  const byRegion: Record<string, number> = {};
  for (const r of cleaned) {
    byRegion[r.region] = (byRegion[r.region] || 0) + 1;
  }

  console.log("=== Cleaning Summary ===");
  console.log(`Input:            ${data.length}`);
  console.log(`Non-retreat:     -${removedNonRetreat}`);
  console.log(`Domain dupes:    -${domainDupes}`);
  console.log(`Name dupes:      -${nameDupes}`);
  console.log(`─────────────────────────`);
  console.log(`Output:           ${cleaned.length}`);
  console.log(`Featured:         ${featured}`);
  console.log(`Verified:         ${verified}`);
  console.log(`Avg quality:      ${avgScore}/100`);
  console.log("");
  console.log("By region:");
  for (const [region, count] of Object.entries(byRegion).sort(
    (a, b) => b[1] - a[1]
  )) {
    console.log(`  ${region}: ${count}`);
  }
  console.log("");

  // Top 10 preview
  console.log("Top 10 by quality:");
  for (const r of cleaned.slice(0, 10)) {
    const rating = r.metadata.rating || "?";
    const reviews = r.metadata.reviewsCount || 0;
    console.log(
      `  [${r.qualityScore}] ${r.name} (${r.country}) ★${rating} (${reviews} reviews)`
    );
  }

  // Save
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(cleaned, null, 2));
  console.log(`\n✅ Saved ${cleaned.length} cleaned retreats → ${outputPath}`);
}

main();
