/**
 * Step 4 – AI Text Enrichment (Claude)
 *
 * Reads:  scripts/crawl4ai/output/enriched.json
 *         scripts/crawl4ai/output/crawled.json  (for markdown_preview)
 * Writes: scripts/ai/output/ai-enriched.json
 *
 * For each retreat, asks Claude to generate:
 *   - shortDescription, longDescription
 *   - highlights[], includes[]
 *   - priceFrom, currency
 *   - refined categories
 */

import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const ROOT = join(__dirname, "..", "..");
const ENRICHED = join(ROOT, "scripts", "crawl4ai", "output", "enriched.json");
const CRAWLED = join(ROOT, "scripts", "crawl4ai", "output", "crawled.json");
const OUTPUT_DIR = join(ROOT, "scripts", "ai", "output");
const OUTPUT = join(OUTPUT_DIR, "ai-enriched.json");

const CONCURRENCY = 5;
const MODEL = "claude-sonnet-4-20250514";
const DELAY_MS = 500; // between batches

// ------------------------------------------------------------------ //
// Types                                                               //
// ------------------------------------------------------------------ //

interface EnrichResult {
  shortDescription: string;
  longDescription: string;
  highlights: string[];
  includes: string[];
  priceFrom: number;
  currency: "EUR" | "USD" | "GBP";
  categories: string[];
}

// ------------------------------------------------------------------ //
// Claude client                                                       //
// ------------------------------------------------------------------ //

const client = new Anthropic();

const SYSTEM = `You are a luxury travel copywriter for VanguardRetreats, a premium marketplace for performance, longevity, biohacking, and executive reset retreats.

Your audience: high-net-worth executives, founders, and high-achievers (35–55) who expect measurable outcomes, privacy, and world-class service.

Writing style:
- Specific and outcome-driven, never generic wellness fluff
- Confident and sophisticated, not salesy
- Mention real protocols, facilities, and methodologies
- Emphasize exclusivity, science, and transformation

NEVER invent facilities or services not supported by the data. Stay grounded in what is actually offered.`;

// ------------------------------------------------------------------ //
// Enrichment                                                          //
// ------------------------------------------------------------------ //

async function enrichOne(
  retreat: Record<string, any>,
  markdown: string,
): Promise<EnrichResult | null> {
  const meta = retreat.metadata || {};

  const prompt = `Enrich this premium retreat listing. Use ALL available data to write compelling copy.

**Name:** ${retreat.name}
**Location:** ${retreat.city || "—"}, ${retreat.country} (${retreat.region})
**Rating:** ${meta.rating ?? "N/A"}/5 (${meta.reviewsCount ?? 0} reviews)
**Star range:** ${meta.range || "N/A"}
**Google subtypes:** ${meta.subtypes || "N/A"}
**Google description:** ${meta.description || "N/A"}
**Detected facilities:** ${(retreat.facilities || []).join(", ") || "N/A"}
**Price signals:** ${(meta.priceSignals || []).join(", ") || "none detected"}
**Current categories:** ${(retreat.categories || []).join(", ")}
**Accommodation type:** ${retreat.accommodationType}
**Privacy type:** ${retreat.privacyType}
**Languages:** ${(retreat.languages || []).join(", ")}

**Website content (excerpt):**
${markdown || "(no crawl data)"}

Return ONLY valid JSON — no markdown fences, no explanation:
{
  "shortDescription": "One compelling sentence, 80-120 chars. Unique value proposition.",
  "longDescription": "2-3 paragraphs, 200-300 words. Paint the experience. Mention specific protocols, facilities, outcomes. End with ideal guest profile.",
  "highlights": ["5-7 specific, concrete highlights"],
  "includes": ["6-10 items included in a typical program"],
  "priceFrom": 2500,
  "currency": "EUR",
  "categories": ["LONGEVITY"]
}

RULES:
- priceFrom: Derive from price signals if available. Otherwise estimate by location/positioning:
  • Swiss luxury clinic/resort: 3000-10000 EUR/week
  • French/Italian boutique: 1500-5000 EUR/week
  • Thai/Bali retreat: 800-3000 USD/week
  • US premium: 2000-8000 USD/week
  • Dubai luxury: 2000-6000 USD/week
- currency: EUR for Europe, USD for USA/Bali/Thailand/Dubai, GBP for UK
- categories: 1-2 from [PERFORMANCE, LONGEVITY, BIOHACKING, EXECUTIVE_RESET]. Choose based on ACTUAL offerings.
- highlights: MUST be specific to THIS retreat. E.g. "Full-body cryotherapy at -110°C" not "Wellness treatments"
- includes: Plausible for this retreat type. E.g. "Comprehensive blood panel & biomarker analysis" not "Access to facilities"`;

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1200,
      system: SYSTEM,
      messages: [{ role: "user", content: prompt }],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

    // Parse JSON response
    try {
      return JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
      throw new Error(`Bad JSON: ${text.slice(0, 150)}`);
    }
  } catch (err: any) {
    // Rate limit → wait and retry once
    if (err?.status === 429) {
      console.log(`    ⏳ Rate limited, waiting 30s...`);
      await sleep(30_000);
      return enrichOne(retreat, markdown);
    }
    console.error(`    ❌ ${retreat.name}: ${err.message?.slice(0, 100)}`);
    return null;
  }
}

// ------------------------------------------------------------------ //
// Main                                                                //
// ------------------------------------------------------------------ //

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  console.log("=== Step 4: AI Text Enrichment (Claude) ===\n");

  // Load data
  const retreats: Record<string, any>[] = JSON.parse(
    readFileSync(ENRICHED, "utf-8"),
  );
  const crawled: Record<string, any>[] = JSON.parse(
    readFileSync(CRAWLED, "utf-8"),
  );

  // Index crawl data by slug for markdown previews
  const crawlMap = new Map(crawled.map((c) => [c.slug, c]));

  console.log(`Retreats: ${retreats.length}`);
  console.log(`Crawled:  ${crawled.length}`);
  console.log(`Model:    ${MODEL}`);
  console.log(`Concurrency: ${CONCURRENCY}\n`);

  let enriched = 0;
  let failed = 0;
  const start = Date.now();

  // Process in batches
  for (let i = 0; i < retreats.length; i += CONCURRENCY) {
    const batch = retreats.slice(i, i + CONCURRENCY);
    const batchNum = Math.floor(i / CONCURRENCY) + 1;
    const totalBatches = Math.ceil(retreats.length / CONCURRENCY);

    console.log(
      `[Batch ${batchNum}/${totalBatches}] Enriching ${batch.length} retreats...`,
    );

    const results = await Promise.allSettled(
      batch.map(async (retreat) => {
        const crawl = crawlMap.get(retreat.slug);
        const markdown = crawl?.markdown_preview || "";
        const result = await enrichOne(retreat, markdown);
        return { retreat, result };
      }),
    );

    for (const r of results) {
      if (r.status === "rejected") {
        failed++;
        continue;
      }
      const { retreat, result } = r.value;
      if (!result) {
        failed++;
        continue;
      }

      // Merge AI results into retreat
      retreat.shortDescription = result.shortDescription || retreat.shortDescription;
      retreat.longDescription = result.longDescription || retreat.longDescription;
      retreat.highlights = result.highlights?.length
        ? result.highlights
        : retreat.highlights;
      retreat.includes = result.includes?.length
        ? result.includes
        : retreat.includes;
      if (result.priceFrom > 0) retreat.priceFrom = result.priceFrom;
      if (result.currency) retreat.currency = result.currency;
      if (result.categories?.length) retreat.categories = result.categories;

      enriched++;
    }

    const elapsed = ((Date.now() - start) / 1000).toFixed(0);
    console.log(
      `    ✅ ${enriched} enriched, ❌ ${failed} failed | ${i + batch.length}/${retreats.length} | ${elapsed}s`,
    );

    // Rate limit delay
    if (i + CONCURRENCY < retreats.length) {
      await sleep(DELAY_MS);
    }
  }

  // Save
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT, JSON.stringify(retreats, null, 2));

  const elapsed = ((Date.now() - start) / 1000).toFixed(0);
  console.log(`\n=== Enrichment Summary ===`);
  console.log(`Total:    ${retreats.length}`);
  console.log(`Enriched: ${enriched}`);
  console.log(`Failed:   ${failed}`);
  console.log(`Time:     ${elapsed}s`);
  console.log(`\n✅ Saved → ${OUTPUT}`);
}

main().catch(console.error);
