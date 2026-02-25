import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const queriesPath = path.join(ROOT, "scripts/outscraper/queries.json");
const outputPath = path.join(ROOT, "scripts/outscraper/output/outscraper_payload.json");

const queries = JSON.parse(fs.readFileSync(queriesPath, "utf-8")) as {
  regions: Record<string, string[]>;
  queries: string[];
};

const payloads = [] as string[];

for (const regions of Object.values(queries.regions)) {
  for (const location of regions) {
    for (const query of queries.queries) {
      payloads.push(`${query} in ${location}`);
    }
  }
}

fs.writeFileSync(outputPath, JSON.stringify(payloads, null, 2));
console.log(`Generated ${payloads.length} payloads → ${outputPath}`);
