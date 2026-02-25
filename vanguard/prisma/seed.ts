import { PrismaClient, Category, Region, Currency, PriceUnit, PrivacyType, LeadType, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const sampleRetreats = [
  {
    name: "Helios Performance Lab",
    slug: "helios-performance-lab",
    shortDescription: "High-performance protocol blending diagnostics, recovery, and executive coaching.",
    longDescription:
      "A precision-built program for leaders seeking measurable performance gains. Includes baseline testing, recovery optimization, and structured leadership calibration.",
    categories: [Category.PERFORMANCE, Category.EXECUTIVE_RESET],
    region: Region.EUROPE,
    country: "Switzerland",
    city: "Zurich",
    priceFrom: 5200,
    currency: Currency.EUR,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 5,
    durationMaxDays: 10,
    privacyType: PrivacyType.PRIVATE,
    accommodationType: "Private suite",
    languages: ["English", "German"],
    highlights: ["Executive performance diagnostics", "Neurocognitive training", "Recovery protocols"],
    facilities: ["Cryotherapy", "Altitude room", "Executive gym"],
    includes: ["Diagnostics", "Daily coaching", "Nutrition program"],
    featured: true,
    verified: true,
    partnerName: "Helios Group",
    partnerEmail: "partners@helios.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        alt: "Mountain view",
        sortOrder: 1,
      },
      {
        url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429",
        alt: "Modern lounge",
        sortOrder: 2,
      },
    ],
  },
  {
    name: "Aurea Longevity Institute",
    slug: "aurea-longevity-institute",
    shortDescription: "Longevity-focused retreat with medical-grade assessments and precision recovery.",
    longDescription:
      "A structured longevity reset for high achievers. Emphasis on biomarker screening, restorative sleep, and long-term performance planning.",
    categories: [Category.LONGEVITY, Category.BIOHACKING],
    region: Region.USA,
    country: "United States",
    city: "Sedona",
    priceFrom: 6100,
    currency: Currency.USD,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 7,
    durationMaxDays: 14,
    privacyType: PrivacyType.BOTH,
    accommodationType: "Villa",
    languages: ["English"],
    highlights: ["Biomarker analysis", "Sleep protocol", "Recovery monitoring"],
    facilities: ["Infrared suites", "Cold plunge", "Performance lab"],
    includes: ["Testing", "Chef-prepared meals", "Daily protocol"],
    featured: true,
    verified: false,
    partnerName: "Aurea Health",
    partnerEmail: "partners@aurea.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429",
        alt: "Desert retreat",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Vanta Executive Reset",
    slug: "vanta-executive-reset",
    shortDescription: "Private executive reset with operational performance coaching.",
    longDescription:
      "A discreet reset program that blends strategic coaching with recovery and resilience training.",
    categories: [Category.EXECUTIVE_RESET],
    region: Region.DUBAI,
    country: "United Arab Emirates",
    city: "Dubai",
    priceFrom: 7400,
    currency: Currency.USD,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 4,
    durationMaxDays: 7,
    privacyType: PrivacyType.PRIVATE,
    accommodationType: "Penthouse",
    languages: ["English", "Arabic"],
    highlights: ["Executive coaching", "Recovery protocols", "Strategic planning"],
    facilities: ["Private wellness suite", "Performance lab"],
    includes: ["Coaching", "Concierge", "Nutrition"],
    featured: true,
    verified: true,
    partnerName: "Vanta Collective",
    partnerEmail: "partners@vanta.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1491553895911-0055eca6402d",
        alt: "Dubai skyline",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Lumen Biohacking House",
    slug: "lumen-biohacking-house",
    shortDescription: "Intensive biohacking immersion for performance optimization.",
    longDescription:
      "Biohacking protocols focused on recovery cycles, cognitive endurance, and metabolic efficiency.",
    categories: [Category.BIOHACKING, Category.PERFORMANCE],
    region: Region.BALI,
    country: "Indonesia",
    city: "Ubud",
    priceFrom: 3200,
    currency: Currency.USD,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 6,
    durationMaxDays: 12,
    privacyType: PrivacyType.GROUP,
    accommodationType: "Luxury villa",
    languages: ["English"],
    highlights: ["Metabolic optimization", "Cognitive training", "Recovery cycles"],
    facilities: ["Cold plunge", "Infrared sauna", "Neurofeedback"],
    includes: ["Biohacking protocols", "Chef-prepared meals"],
    featured: false,
    verified: true,
    partnerName: "Lumen Labs",
    partnerEmail: "partners@lumen.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21",
        alt: "Tropical retreat",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Summit Performance Pavilion",
    slug: "summit-performance-pavilion",
    shortDescription: "Altitude-driven performance program for executives.",
    longDescription:
      "A high-altitude retreat with endurance training, recovery, and executive coaching.",
    categories: [Category.PERFORMANCE],
    region: Region.EUROPE,
    country: "Austria",
    city: "Innsbruck",
    priceFrom: 4800,
    currency: Currency.EUR,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 5,
    durationMaxDays: 9,
    privacyType: PrivacyType.BOTH,
    accommodationType: "Mountain lodge",
    languages: ["English", "German"],
    highlights: ["Altitude conditioning", "Executive coaching", "Recovery protocols"],
    facilities: ["Altitude chamber", "Sports lab"],
    includes: ["Training", "Nutrition", "Diagnostics"],
    featured: false,
    verified: false,
    partnerName: "Summit Group",
    partnerEmail: "partners@summit.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        alt: "Alpine lodge",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Atlas Longevity Compound",
    slug: "atlas-longevity-compound",
    shortDescription: "Longevity immersion with structured diagnostics and recovery.",
    longDescription:
      "A data-driven longevity program combining advanced diagnostics with recovery and performance tracking.",
    categories: [Category.LONGEVITY],
    region: Region.USA,
    country: "United States",
    city: "Aspen",
    priceFrom: 6800,
    currency: Currency.USD,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 7,
    durationMaxDays: 14,
    privacyType: PrivacyType.PRIVATE,
    accommodationType: "Private residence",
    languages: ["English"],
    highlights: ["Longevity diagnostics", "Sleep optimization", "Recovery strategy"],
    facilities: ["Cryotherapy", "Oxygen lounge"],
    includes: ["Testing", "Concierge", "Nutrition"],
    featured: true,
    verified: false,
    partnerName: "Atlas Health",
    partnerEmail: "partners@atlas.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429",
        alt: "Mountain resort",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Satori Executive Systems",
    slug: "satori-executive-systems",
    shortDescription: "Structured executive reset with operational focus.",
    longDescription:
      "A precision reset for founders and executives with a structured performance roadmap.",
    categories: [Category.EXECUTIVE_RESET],
    region: Region.THAILAND,
    country: "Thailand",
    city: "Phuket",
    priceFrom: 3600,
    currency: Currency.USD,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 5,
    durationMaxDays: 10,
    privacyType: PrivacyType.BOTH,
    accommodationType: "Private villa",
    languages: ["English"],
    highlights: ["Executive coaching", "Strategic planning", "Recovery cycles"],
    facilities: ["Private gym", "Wellness suite"],
    includes: ["Coaching", "Meals", "Protocol"],
    featured: false,
    verified: true,
    partnerName: "Satori Group",
    partnerEmail: "partners@satori.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef",
        alt: "Thai villa",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Onyx Performance Sanctuary",
    slug: "onyx-performance-sanctuary",
    shortDescription: "Performance retreat with precision recovery and diagnostics.",
    longDescription:
      "Focused on resilient performance using diagnostic baselines and recovery cycles.",
    categories: [Category.PERFORMANCE, Category.BIOHACKING],
    region: Region.OTHER,
    country: "Portugal",
    city: "Lisbon",
    priceFrom: 4100,
    currency: Currency.EUR,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 4,
    durationMaxDays: 8,
    privacyType: PrivacyType.GROUP,
    accommodationType: "Boutique hotel",
    languages: ["English", "Portuguese"],
    highlights: ["Diagnostics", "Recovery cycles", "Executive training"],
    facilities: ["Performance lab", "Cold therapy"],
    includes: ["Program", "Meals", "Diagnostics"],
    featured: false,
    verified: false,
    partnerName: "Onyx Retreats",
    partnerEmail: "partners@onyx.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        alt: "Lisbon hotel",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Vanguard Precision Estate",
    slug: "vanguard-precision-estate",
    shortDescription: "Private longevity estate with dedicated medical oversight.",
    longDescription:
      "A discreet estate program with longevity protocols, recovery planning, and private coaching.",
    categories: [Category.LONGEVITY, Category.EXECUTIVE_RESET],
    region: Region.EUROPE,
    country: "France",
    city: "Nice",
    priceFrom: 9100,
    currency: Currency.EUR,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 7,
    durationMaxDays: 14,
    privacyType: PrivacyType.PRIVATE,
    accommodationType: "Private estate",
    languages: ["English", "French"],
    highlights: ["Longevity roadmap", "Private coaching", "Executive resilience"],
    facilities: ["Private medical suite", "Recovery lab"],
    includes: ["Medical oversight", "Nutrition", "Concierge"],
    featured: true,
    verified: true,
    partnerName: "Vanguard Estates",
    partnerEmail: "partners@vanguard.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429",
        alt: "French estate",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Arcadia Longevity Haven",
    slug: "arcadia-longevity-haven",
    shortDescription: "Longevity retreat with precision diagnostics and recovery.",
    longDescription:
      "Comprehensive longevity immersion with recovery monitoring, nutrition, and performance planning.",
    categories: [Category.LONGEVITY],
    region: Region.BALI,
    country: "Indonesia",
    city: "Seminyak",
    priceFrom: 2900,
    currency: Currency.USD,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 6,
    durationMaxDays: 12,
    privacyType: PrivacyType.BOTH,
    accommodationType: "Resort suite",
    languages: ["English"],
    highlights: ["Longevity protocols", "Sleep optimization", "Nutrition"],
    facilities: ["Recovery pool", "Infrared sauna"],
    includes: ["Diagnostics", "Meals", "Program"],
    featured: false,
    verified: false,
    partnerName: "Arcadia Group",
    partnerEmail: "partners@arcadia.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1489515217757-5fd1be406fef",
        alt: "Bali resort",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Forge Biohacking Retreat",
    slug: "forge-biohacking-retreat",
    shortDescription: "Biohacking retreat with recovery technology and performance coaching.",
    longDescription:
      "Precision biohacking protocol focused on recovery, metabolic efficiency, and performance clarity.",
    categories: [Category.BIOHACKING],
    region: Region.THAILAND,
    country: "Thailand",
    city: "Chiang Mai",
    priceFrom: 3100,
    currency: Currency.USD,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 5,
    durationMaxDays: 9,
    privacyType: PrivacyType.GROUP,
    accommodationType: "Private villa",
    languages: ["English"],
    highlights: ["Biohacking protocols", "Recovery tech", "Performance coaching"],
    facilities: ["Red light therapy", "Cold immersion"],
    includes: ["Protocol", "Meals", "Coaching"],
    featured: false,
    verified: true,
    partnerName: "Forge Labs",
    partnerEmail: "partners@forge.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21",
        alt: "Thailand villa",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Maris Executive Reset",
    slug: "maris-executive-reset",
    shortDescription: "Oceanfront executive reset with structured recovery.",
    longDescription:
      "A focused retreat combining executive coaching with recovery planning and resilience training.",
    categories: [Category.EXECUTIVE_RESET],
    region: Region.OTHER,
    country: "Greece",
    city: "Santorini",
    priceFrom: 5400,
    currency: Currency.EUR,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 5,
    durationMaxDays: 9,
    privacyType: PrivacyType.PRIVATE,
    accommodationType: "Cliffside suite",
    languages: ["English", "Greek"],
    highlights: ["Executive coaching", "Recovery mapping", "Strategy sessions"],
    facilities: ["Private spa", "Ocean gym"],
    includes: ["Coaching", "Meals", "Protocol"],
    featured: false,
    verified: false,
    partnerName: "Maris Group",
    partnerEmail: "partners@maris.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        alt: "Santorini view",
        sortOrder: 1,
      },
    ],
  },
  {
    name: "Nova Performance Institute",
    slug: "nova-performance-institute",
    shortDescription: "Performance institute for founders seeking structured reset.",
    longDescription:
      "Program designed around cognitive recovery, leadership performance, and strategic alignment.",
    categories: [Category.PERFORMANCE, Category.EXECUTIVE_RESET],
    region: Region.USA,
    country: "United States",
    city: "Malibu",
    priceFrom: 7200,
    currency: Currency.USD,
    priceUnit: PriceUnit.WEEK,
    durationMinDays: 6,
    durationMaxDays: 12,
    privacyType: PrivacyType.PRIVATE,
    accommodationType: "Oceanfront villa",
    languages: ["English"],
    highlights: ["Leadership calibration", "Performance diagnostics", "Recovery protocols"],
    facilities: ["Performance lab", "Hydrotherapy"],
    includes: ["Diagnostics", "Coaching", "Nutrition"],
    featured: false,
    verified: true,
    partnerName: "Nova Labs",
    partnerEmail: "partners@nova.example",
    images: [
      {
        url: "https://images.unsplash.com/photo-1491553895911-0055eca6402d",
        alt: "Malibu coast",
        sortOrder: 1,
      },
    ],
  },
];

const guides = [
  {
    slug: "executive-reset-framework",
    title: "Executive Reset Framework",
    excerpt: "A structured reset for leaders who need performance clarity without burnout.",
    content: "# Executive Reset Framework\n\nThis guide outlines a precision-focused reset designed for founders and executives.\n\n## Signals\n- Declining recovery\n- Cognitive drift\n- Operational fatigue\n\n## Protocol\n1. Baseline assessment\n2. Recovery sprint\n3. Performance calibration\n\n## Outcome\nA clear performance roadmap and sustainable cadence.",
  },
  {
    slug: "longevity-program-selection",
    title: "Selecting a Longevity Program",
    excerpt: "How to evaluate longevity retreats with rigor and measurable outcomes.",
    content: "# Selecting a Longevity Program\n\nLongevity programs should be data-informed, structured, and outcome-oriented.\n\n## Evaluate\n- Diagnostics depth\n- Protocol personalization\n- Recovery infrastructure\n\n## Questions\n- What biomarkers are tracked?\n- What is the post-program plan?\n\n## Outcome\nConfidence in long-term performance planning.",
  },
  {
    slug: "biohacking-with-precision",
    title: "Biohacking With Precision",
    excerpt: "Cut through noise with structured biohacking protocols and guardrails.",
    content: "# Biohacking With Precision\n\nBiohacking should be structured, not experimental.\n\n## Principles\n- Evidence-informed protocols\n- Recovery-first approach\n- Measurable feedback loops\n\n## Outcome\nTargeted gains without volatility.",
  },
];

async function main() {
  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@vanguardretreats.com";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "ChangeMe123!";

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Admin",
        passwordHash,
        role: Role.ADMIN,
      },
    });
  }

  const retreatCount = await prisma.retreat.count();
  if (retreatCount === 0) {
    for (const retreat of sampleRetreats) {
      await prisma.retreat.create({
        data: {
          ...retreat,
          images: {
            create: retreat.images,
          },
        },
      });
    }
  }

  const guideCount = await prisma.guide.count();
  if (guideCount === 0) {
    await prisma.guide.createMany({ data: guides });
  }

  const leadCount = await prisma.lead.count();
  if (leadCount === 0) {
    await prisma.lead.create({
      data: {
        type: LeadType.PRIVATE_MATCH,
        name: "Sample Lead",
        email: "lead@vanguardretreats.com",
        country: "United Kingdom",
        consent: true,
        notes: "Sample seeded lead.",
      },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
