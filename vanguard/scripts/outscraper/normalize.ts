import fs from "node:fs";
import path from "node:path";

type RawPlace = Record<string, unknown>;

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
  priceUnit: "WEEK" | "PROGRAM" | "NIGHT";
  durationMinDays: number;
  durationMaxDays: number;
  privacyType: "PRIVATE" | "GROUP" | "BOTH";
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

const ROOT = process.cwd();
const queriesPath = path.join(ROOT, "scripts/outscraper/queries.json");
const taxonomyPath = path.join(ROOT, "scripts/outscraper/taxonomy.json");
const inputPath = process.argv[2] || path.join(ROOT, "scripts/outscraper/output/raw.json");
const outputPath = process.argv[3] || path.join(ROOT, "scripts/outscraper/output/normalized.json");

const queries = JSON.parse(fs.readFileSync(queriesPath, "utf-8")) as {
  regions: Record<string, string[]>;
  quality_filters: {
    min_rating: number;
    min_reviews: number;
    must_have_website: boolean;
    exclude_keywords: string[];
  };
};

const taxonomy = JSON.parse(fs.readFileSync(taxonomyPath, "utf-8")) as {
  categories: string[];
  facilities: string[];
  accommodationTypes: string[];
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const matchRegion = (country: string) => {
  for (const [region, countries] of Object.entries(queries.regions)) {
    if (countries.some((c) => country.toLowerCase().includes(c.toLowerCase()))) {
      return region;
    }
  }
  return "OTHER";
};

const hasExcludedKeyword = (text: string) =>
  queries.quality_filters.exclude_keywords.some((keyword) => text.toLowerCase().includes(keyword));

const classifyCategories = (text: string) => {
  const lower = text.toLowerCase();
  const matches = [] as string[];
  if (/(performance|athletic|endurance|executive performance)/.test(lower)) {
    matches.push("PERFORMANCE");
  }
  if (/(longevity|biomarker|aging|life span)/.test(lower)) {
    matches.push("LONGEVITY");
  }
  if (/(biohacking|cold plunge|red light|hyperbaric|neurofeedback)/.test(lower)) {
    matches.push("BIOHACKING");
  }
  if (/(executive reset|founder|leadership|burnout)/.test(lower)) {
    matches.push("EXECUTIVE_RESET");
  }
  return matches.length ? Array.from(new Set(matches)).slice(0, 2) : ["PERFORMANCE"];
};

const extractFacilities = (text: string) =>
  taxonomy.facilities.filter((facility) => text.toLowerCase().includes(facility.replace(/_/g, " ").toLowerCase()));

const rawInput = JSON.parse(fs.readFileSync(inputPath, "utf-8")) as unknown;

// Handle any shape: flat array, nested arrays, or {data: [[]]} wrapper
const raw: RawPlace[] = Array.isArray(rawInput)
  ? (rawInput as unknown[]).flat() as RawPlace[]
  : Array.isArray((rawInput as Record<string, unknown>).data)
    ? ((rawInput as Record<string, unknown>).data as unknown[]).flat() as RawPlace[]
    : [];

console.log(`Raw input: ${raw.length} places`);

const normalized: NormalizedRetreat[] = raw
  .map((place) => {
    const name = String(place.name || "").trim();
    if (!name) return null;
    const website = String(place.website || place.site || "").trim();
    const rating = Number(place.rating || 0);
    const reviews = Number(place.reviews || place.reviews_count || 0);
    const address = String(place.address || place.full_address || "");
    const country = String(place.country || "");
    const city = String(place.city || "");
    const description = String(place.description || "");
    const category = String(place.category || "");
    const subtypes = String(place.subtypes || "");
    const combinedText = `${name} ${address} ${description} ${category} ${subtypes}`;

    if (queries.quality_filters.must_have_website && !website) return null;
    if (rating < queries.quality_filters.min_rating) return null;
    if (reviews < queries.quality_filters.min_reviews) return null;
    if (hasExcludedKeyword(combinedText)) return null;

    const region = matchRegion(country || address);
    const categories = classifyCategories(combinedText);
    const facilities = extractFacilities(combinedText);

    const featured = rating >= 4.7 && reviews >= 75;
    const verified = rating >= 4.5 && reviews >= 25 && Boolean(website);

    return {
      name,
      slug: slugify(name),
      shortDescription: "Premium retreat with structured performance outcomes.",
      longDescription:
        "Premium retreat curated for executives and high achievers. Structured program focused on measurable performance and recovery outcomes.",
      categories,
      region,
      country: country || "Unknown",
      city: city || undefined,
      priceFrom: 0,
      currency: "USD",
      priceUnit: "PROGRAM",
      durationMinDays: 5,
      durationMaxDays: 10,
      privacyType: "BOTH",
      accommodationType: "RESORT",
      languages: ["English"],
      highlights: ["Executive performance protocol", "Structured recovery"],
      facilities: facilities.length ? facilities : ["DIAGNOSTICS"],
      includes: ["Accommodation", "Meals", "Program access"],
      featured,
      verified,
      partnerName: String(place.owner_title || "").trim() || undefined,
      partnerEmail: undefined,
      images: place.photo
        ? [{ url: String(place.photo), alt: name, sortOrder: 0 }]
        : [],
      metadata: {
        website,
        address,
        googleMapsUrl: place.location_link || undefined,
        placeId: place.place_id || undefined,
        rating,
        reviewsCount: reviews,
        photosCount: place.photos_count || 0,
        phone: place.phone || undefined,
        latitude: place.latitude || undefined,
        longitude: place.longitude || undefined,
        subtypes: place.subtypes || undefined,
        description: place.description || undefined,
        range: place.range || undefined,
      },
    } satisfies NormalizedRetreat;
  })
  .filter(Boolean) as NormalizedRetreat[];

fs.writeFileSync(outputPath, JSON.stringify(normalized, null, 2));
console.log(`Normalized ${normalized.length} retreats → ${outputPath}`);
