import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const payloadPath = path.join(ROOT, "scripts/outscraper/output/outscraper_payload.json");
const outputPath = path.join(ROOT, "scripts/outscraper/output/raw.json");

const apiKey = process.env.OUTSCRAPER_API_KEY;
const apiUrl = process.env.OUTSCRAPER_API_URL;
const authMode = (process.env.OUTSCRAPER_AUTH_MODE || "header").toLowerCase();
const batchSize = Number(process.env.OUTSCRAPER_BATCH_SIZE || 10);
const limit = Number(process.env.OUTSCRAPER_LIMIT || 20);

if (!apiKey) throw new Error("OUTSCRAPER_API_KEY is missing in .env");
if (!apiUrl) throw new Error("OUTSCRAPER_API_URL is missing in .env");

const queries = JSON.parse(fs.readFileSync(payloadPath, "utf-8")) as string[];

const headers: Record<string, string> = {
  "Content-Type": "application/json",
  ...(authMode === "header" ? { "X-API-KEY": apiKey } : {}),
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function submitBatch(batch: string[]): Promise<string> {
  const res = await fetch(apiUrl!, {
    method: "POST",
    headers,
    body: JSON.stringify({
      query: batch,
      limit,
      async: true,
      dropDuplicates: true,
      language: "en",
    }),
  });

  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`Submit failed: ${res.status} ${await res.text()}`);
  }

  const data = (await res.json()) as { id?: string; request_id?: string };
  const id = data.id || data.request_id;
  if (!id) throw new Error("No request ID returned");
  return id;
}

async function pollForResults(requestId: string, batchLabel: string): Promise<unknown[]> {
  const pollUrl = `https://api.outscraper.cloud/requests/${requestId}`;
  const maxAttempts = 60; // 5 minutes max (60 × 5s)

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await sleep(5000);
    const res = await fetch(pollUrl, { headers: { "X-API-KEY": apiKey! } });

    if (res.status !== 200) {
      console.log(`    ${batchLabel} poll ${attempt}: HTTP ${res.status}, retrying...`);
      continue;
    }

    const data = (await res.json()) as { status?: string; data?: unknown[] };
    const status = data.status;

    if (status === "Success" || status === "Finished") {
      const results = Array.isArray(data.data) ? data.data.flat() : [];
      console.log(`    ${batchLabel} ✅ ${results.length} places (poll ${attempt})`);
      return results;
    }

    if (status === "Error" || status === "Failed") {
      console.log(`    ${batchLabel} ❌ Failed: ${JSON.stringify(data)}`);
      return [];
    }

    if (attempt % 6 === 0) {
      console.log(`    ${batchLabel} ⏳ still ${status}... (${attempt * 5}s)`);
    }
  }

  console.log(`    ${batchLabel} ⏰ Timeout after ${maxAttempts * 5}s`);
  return [];
}

async function main() {
  console.log("=== Outscraper Scrape ===");
  console.log(`Queries: ${queries.length}`);
  console.log(`Batch size: ${batchSize}, Limit per query: ${limit}`);
  console.log("");

  const batches: string[][] = [];
  for (let i = 0; i < queries.length; i += batchSize) {
    batches.push(queries.slice(i, i + batchSize));
  }

  console.log(`Total batches: ${batches.length}`);
  console.log("");

  const allResults: unknown[] = [];

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const label = `Batch ${i + 1}/${batches.length}`;

    console.log(`[${label}] Submitting ${batch.length} queries...`);
    try {
      const requestId = await submitBatch(batch);
      console.log(`[${label}] Submitted → ${requestId}`);
      const results = await pollForResults(requestId, label);
      allResults.push(...results);
      console.log(`[${label}] Running total: ${allResults.length} places`);
    } catch (err) {
      console.error(`[${label}] Error:`, (err as Error).message);
    }
    console.log("");
  }

  // Ensure output dir exists
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(allResults, null, 2));
  console.log(`\n✅ Done! ${allResults.length} total places → ${outputPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
