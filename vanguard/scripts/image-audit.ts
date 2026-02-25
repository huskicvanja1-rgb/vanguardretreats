import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const retreats = await prisma.retreat.findMany({
    include: { images: { select: { id: true } } },
    orderBy: { name: "asc" },
  });

  // Distribution
  const dist: Record<string, number> = { "0": 0, "1": 0, "2": 0, "3": 0, "4": 0, "5+": 0 };
  retreats.forEach((r) => {
    const c = r.images.length;
    if (c >= 5) dist["5+"]++;
    else dist[String(c)]++;
  });

  console.log(`\n📊 Image distribution across ${retreats.length} retreats:`);
  Object.entries(dist).forEach(([k, v]) => {
    const pct = ((v / retreats.length) * 100).toFixed(0);
    const bar = "█".repeat(Math.round(v / 3));
    console.log(`  ${k.padStart(3)} images: ${String(v).padStart(4)}  (${pct}%)  ${bar}`);
  });

  // Featured retreats
  const featured = retreats.filter((r) => (r as any).featured);
  console.log(`\n🏆 Featured retreats (${featured.length}):`);
  featured.forEach((r) => {
    console.log(`  [${r.images.length} imgs] ${r.name.substring(0, 50)}`);
  });

  // Average
  const total = retreats.reduce((s, r) => s + r.images.length, 0);
  console.log(`\n📈 Average images per retreat: ${(total / retreats.length).toFixed(1)}`);
  console.log(`   Total images in DB: ${total}`);

  // Retreats with 0-1 images
  const low = retreats.filter((r) => r.images.length <= 1);
  console.log(`\n⚠️  Retreats with 0-1 images (${low.length}):`);
  low.forEach((r) => {
    console.log(`  [${r.images.length}] ${r.name.substring(0, 60)} — ${r.country}`);
  });

  // Detail page shows 4 images in grid - how many have enough?
  const enough4 = retreats.filter((r) => r.images.length >= 4).length;
  const enough3 = retreats.filter((r) => r.images.length >= 3).length;
  console.log(`\n🖼️  Coverage for detail page (shows 4-image grid):`);
  console.log(`   4+ images: ${enough4} retreats (${((enough4 / retreats.length) * 100).toFixed(0)}%)`);
  console.log(`   3+ images: ${enough3} retreats (${((enough3 / retreats.length) * 100).toFixed(0)}%)`);

  await prisma.$disconnect();
}

main();
