import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();

async function main() {
  const featuredCount = await p.retreat.count({ where: { featured: true } });
  console.log("Currently featured:", featuredCount);

  const total = await p.retreat.count();
  console.log("Total retreats:", total);

  const retreats = await p.retreat.findMany({
    include: {
      images: { select: { id: true, url: true }, orderBy: { sortOrder: "asc" } },
    },
    orderBy: { priceFrom: "desc" },
  });

  console.log("\n--- TOP 60 BY PRICE (candidates) ---");
  console.log(
    "Rank | Price    | Cur | Region   | Country              | Imgs | Categories               | Name"
  );
  console.log("-".repeat(140));
  retreats.slice(0, 60).forEach((r, i) => {
    console.log(
      `${String(i + 1).padStart(2)} | $${String(r.priceFrom).padStart(7)} | ${r.currency} | ${r.region.padEnd(8)} | ${r.country.padEnd(20)} | ${String(r.images.length).padStart(4)} | ${r.categories.join(",").padEnd(24)} | ${r.name.substring(0, 55)}`
    );
  });

  // Premium locations
  const premiumCountries = [
    "Switzerland",
    "Austria",
    "United States",
    "United Arab Emirates",
    "France",
    "Italy",
    "Spain",
    "Portugal",
    "Greece",
    "Indonesia",
    "Thailand",
    "Maldives",
    "United Kingdom",
  ];

  console.log("\n--- SCORING ALL RETREATS ---");
  // Score each retreat
  const scored = retreats.map((r) => {
    let score = 0;

    // Price score (0-40): higher price = higher perceived quality
    const maxPrice = retreats[0].priceFrom;
    score += (r.priceFrom / maxPrice) * 40;

    // Image score (0-30): more images = better visual presentation
    const maxImages = Math.max(...retreats.map((x) => x.images.length));
    score += (r.images.length / Math.max(maxImages, 1)) * 30;

    // Location score (0-20): premium destinations
    if (["Switzerland", "Austria"].includes(r.country)) score += 20;
    else if (["United Arab Emirates"].includes(r.country)) score += 18;
    else if (["France", "Italy", "United Kingdom"].includes(r.country)) score += 16;
    else if (["United States"].includes(r.country)) score += 14;
    else if (["Spain", "Portugal", "Greece"].includes(r.country)) score += 12;
    else if (["Indonesia"].includes(r.country)) score += 10;
    else if (["Thailand"].includes(r.country)) score += 8;
    else score += 4;

    // Category diversity bonus (0-10)
    score += Math.min(r.categories.length * 3, 10);

    return { ...r, score: Math.round(score * 10) / 10 };
  });

  scored.sort((a, b) => b.score - a.score);

  console.log(
    "Rank | Score | Price    | Region   | Country              | Imgs | Name"
  );
  console.log("-".repeat(130));
  scored.slice(0, 45).forEach((r, i) => {
    console.log(
      `${String(i + 1).padStart(2)} | ${String(r.score).padStart(5)} | $${String(r.priceFrom).padStart(7)} | ${r.region.padEnd(8)} | ${r.country.padEnd(20)} | ${String(r.images.length).padStart(4)} | ${r.name.substring(0, 55)}`
    );
  });

  // Show region distribution of top 30
  console.log("\n--- TOP 30 REGION DISTRIBUTION ---");
  const top30 = scored.slice(0, 30);
  const regionDist = top30.reduce(
    (acc, r) => {
      acc[r.region] = (acc[r.region] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
  Object.entries(regionDist)
    .sort((a, b) => b[1] - a[1])
    .forEach(([r, c]) => console.log(`  ${r}: ${c}`));

  // Show country distribution of top 30
  console.log("\n--- TOP 30 COUNTRY DISTRIBUTION ---");
  const countryDist = top30.reduce(
    (acc, r) => {
      acc[r.country] = (acc[r.country] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
  Object.entries(countryDist)
    .sort((a, b) => b[1] - a[1])
    .forEach(([c, n]) => console.log(`  ${c}: ${n}`));

  // Output IDs for the seed
  console.log("\n--- TOP 30 IDs FOR SEED ---");
  console.log(JSON.stringify(top30.map((r) => r.id)));

  // Output slugs for verification
  console.log("\n--- TOP 30 SLUGS ---");
  top30.forEach((r, i) => {
    console.log(`${String(i + 1).padStart(2)}. ${r.slug}`);
  });

  await p.$disconnect();
}

main();
