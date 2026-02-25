/**
 * Step 5b – Image Scoring with Claude Vision
 *
 * Reads:  scripts/crawl4ai/output/images.json
 *         scripts/ai/output/ai-enriched.json
 * Writes: scripts/ai/output/scored-images.json
 *
 * For each retreat, sends candidate images to Claude Vision.
 * Claude evaluates quality, relevance, and composition.
 * Selects the best 5 images (1 hero + 4 gallery).
 */

import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const ROOT = join(__dirname, "..", "..");
const IMAGES_INPUT = join(ROOT, "scripts", "crawl4ai", "output", "images.json");
const ENRICHED_INPUT = join(ROOT, "scripts", "ai", "output", "ai-enriched.json");
const OUTPUT_DIR = join(ROOT, "scripts", "ai", "output");
const OUTPUT = join(OUTPUT_DIR, "scored-images.json");

const MODEL = "claude-sonnet-4-20250514";
const CONCURRENCY = 3; // lower for vision (more tokens)
const MAX_IMAGES_TO_SCORE = 8; // send max 8 candidates per retreat
const DELAY_MS = 1000;

const client = new Anthropic();

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

interface ImageCandidate {
  url: string;
  alt: string;
  width: number;
  height: number;
  source?: string;
}

interface ScoredImage {
  url: string;
  alt: string;
  score: number;
  role: "hero" | "gallery";
  reason: string;
}

async function scoreImages(
  retreatName: string,
  candidates: ImageCandidate[],
): Promise<ScoredImage[]> {
  if (candidates.length === 0) return [];

  // Limit candidates
  const toScore = candidates.slice(0, MAX_IMAGES_TO_SCORE);

  // Build vision content blocks
  const content: Anthropic.MessageCreateParams["messages"][0]["content"] = [];

  content.push({
    type: "text",
    text: `You are selecting images for "${retreatName}" on a premium retreat marketplace.

Evaluate each image for a luxury retreat listing. For each image, score 1-10:
- Quality: Resolution, lighting, composition, professional photography
- Relevance: Shows the retreat property, rooms, facilities, scenery, experiences
- Appeal: Would attract high-net-worth clientele

SKIP images that are: logos, icons, generic stock photos, blurry, too small, text-heavy banners, food close-ups (unless stunning), or not related to the property.

Return ONLY valid JSON (no fences):
{
  "selected": [
    {"index": 0, "score": 9, "role": "hero", "reason": "Stunning aerial view of the resort"},
    {"index": 2, "score": 8, "role": "gallery", "reason": "Luxurious suite interior"}
  ]
}

Select up to 5 images: 1 hero (best overall) + up to 4 gallery.
Only include images scoring 6+. If none score 6+, return {"selected": []}.

Here are the ${toScore.length} candidate images:`,
  });

  // Add each image as a URL
  for (let i = 0; i < toScore.length; i++) {
    const img = toScore[i];
    content.push({
      type: "text",
      text: `\n--- Image ${i} (alt: "${img.alt || "none"}") ---`,
    });
    content.push({
      type: "image",
      source: {
        type: "url",
        url: img.url,
      },
    });
  }

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 800,
      messages: [{ role: "user", content }],
    });

    const text =
      response.content[0].type === "text" ? response.content[0].text : "";

    let parsed: { selected: Array<{ index: number; score: number; role: string; reason: string }> };
    try {
      parsed = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) parsed = JSON.parse(match[0]);
      else return [];
    }

    return (parsed.selected || [])
      .filter((s) => s.score >= 6 && s.index < toScore.length)
      .map((s) => ({
        url: toScore[s.index].url,
        alt: toScore[s.index].alt || `${retreatName} - ${s.role}`,
        score: s.score,
        role: s.role === "hero" ? "hero" : "gallery",
        reason: s.reason,
      }));
  } catch (err: any) {
    if (err?.status === 429) {
      console.log(`    ⏳ Rate limited, waiting 30s...`);
      await sleep(30_000);
      return scoreImages(retreatName, candidates);
    }
    // If image URL is invalid or inaccessible, fall back to no scoring
    if (
      err?.message?.includes("Could not process image") ||
      err?.message?.includes("image")
    ) {
      return [];
    }
    console.error(
      `    ❌ ${retreatName}: ${err.message?.slice(0, 120)}`,
    );
    return [];
  }
}

async function main() {
  console.log("=== Step 5b: Image Scoring (Claude Vision) ===\n");

  const imagesData: Array<{
    slug: string;
    name: string;
    images_from_site: ImageCandidate[];
    images_from_google: ImageCandidate[];
  }> = JSON.parse(readFileSync(IMAGES_INPUT, "utf-8"));

  console.log(`Retreats with image candidates: ${imagesData.length}`);
  console.log(`Model: ${MODEL}`);
  console.log(`Concurrency: ${CONCURRENCY}\n`);

  const results: Array<{
    slug: string;
    name: string;
    images: ScoredImage[];
  }> = [];

  let scored = 0;
  let skipped = 0;
  const start = Date.now();

  for (let i = 0; i < imagesData.length; i += CONCURRENCY) {
    const batch = imagesData.slice(i, i + CONCURRENCY);
    const batchNum = Math.floor(i / CONCURRENCY) + 1;
    const totalBatches = Math.ceil(imagesData.length / CONCURRENCY);

    console.log(
      `[Batch ${batchNum}/${totalBatches}] Scoring ${batch.length} retreats...`,
    );

    const batchResults = await Promise.allSettled(
      batch.map(async (entry) => {
        // Combine site images + google images, prefer site
        const candidates = [
          ...entry.images_from_site,
          ...entry.images_from_google,
        ];

        if (candidates.length === 0) {
          skipped++;
          return { slug: entry.slug, name: entry.name, images: [] };
        }

        const selected = await scoreImages(entry.name, candidates);
        return { slug: entry.slug, name: entry.name, images: selected };
      }),
    );

    for (const r of batchResults) {
      if (r.status === "fulfilled") {
        results.push(r.value);
        if (r.value.images.length > 0) scored++;
        else skipped++;
      } else {
        skipped++;
      }
    }

    const elapsed = ((Date.now() - start) / 1000).toFixed(0);
    console.log(
      `    ✅ ${scored} scored, ⏭️ ${skipped} skipped | ${Math.min(i + CONCURRENCY, imagesData.length)}/${imagesData.length} | ${elapsed}s`,
    );

    if (i + CONCURRENCY < imagesData.length) {
      await sleep(DELAY_MS);
    }
  }

  // For retreats without image candidates, use existing Google Maps photo
  const enriched: Record<string, any>[] = JSON.parse(
    readFileSync(ENRICHED_INPUT, "utf-8"),
  );
  const resultMap = new Map(results.map((r) => [r.slug, r]));

  for (const retreat of enriched) {
    if (!resultMap.has(retreat.slug)) {
      // Use Google Maps photo as fallback
      const existing = retreat.images || [];
      results.push({
        slug: retreat.slug,
        name: retreat.name,
        images: existing.map((img: any, i: number) => ({
          url: img.url,
          alt: img.alt || retreat.name,
          score: 5,
          role: i === 0 ? "hero" : "gallery",
          reason: "Google Maps photo (fallback)",
        })),
      });
    }
  }

  // Save
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT, JSON.stringify(results, null, 2));

  const elapsed = ((Date.now() - start) / 1000).toFixed(0);
  const totalImages = results.reduce((sum, r) => sum + r.images.length, 0);

  console.log(`\n=== Image Scoring Summary ===`);
  console.log(`Retreats scored:  ${scored}`);
  console.log(`Retreats skipped: ${skipped}`);
  console.log(`Total images:     ${totalImages}`);
  console.log(
    `Avg per retreat:  ${(totalImages / Math.max(results.length, 1)).toFixed(1)}`,
  );
  console.log(`Time:             ${elapsed}s`);
  console.log(`\n✅ Saved → ${OUTPUT}`);
}

main().catch(console.error);
