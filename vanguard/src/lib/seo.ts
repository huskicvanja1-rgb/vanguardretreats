import { Category, Region } from "@prisma/client";

/* ------------------------------------------------------------------ */
/* Category landing page data                                          */
/* ------------------------------------------------------------------ */

export interface CategoryLanding {
  slug: string;
  category: Category;
  title: string;
  headline: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  faq: { q: string; a: string }[];
}

export const CATEGORY_LANDINGS: CategoryLanding[] = [
  {
    slug: "performance",
    category: "PERFORMANCE" as Category,
    title: "Performance Retreats",
    headline: "Structured performance programs for elite professionals",
    description:
      "High-intensity retreats built around measurable performance outcomes — executive coaching, fitness periodization, cognitive optimization, and peak-state training.",
    metaTitle: "Performance Retreats | Vanguard Retreats",
    metaDescription:
      "Discover curated performance retreats worldwide. Executive coaching, fitness periodization, and cognitive optimization for high achievers.",
    faq: [
      {
        q: "What is a performance retreat?",
        a: "A performance retreat combines structured fitness, executive coaching, cognitive training, and recovery protocols designed to produce measurable improvements in physical and professional output.",
      },
      {
        q: "Who are performance retreats designed for?",
        a: "Executives, founders, elite athletes, and high achievers seeking structured reset programs with quantifiable outcomes.",
      },
      {
        q: "How long do performance retreats typically last?",
        a: "Most programs run 5-14 days. Shorter intensives focus on specific metrics, while longer programs include phased recovery and habit integration.",
      },
      {
        q: "What results can I expect?",
        a: "Participants typically report improved VO2max, sleep quality, stress resilience, and decision-making clarity within 2 weeks post-program.",
      },
    ],
  },
  {
    slug: "longevity",
    category: "LONGEVITY" as Category,
    title: "Longevity Retreats",
    headline: "Evidence-based longevity programs for healthspan extension",
    description:
      "Medical-grade longevity retreats featuring biomarker testing, personalized protocols, advanced diagnostics, and science-backed interventions for healthspan optimization.",
    metaTitle: "Longevity Retreats | Vanguard Retreats",
    metaDescription:
      "Explore premium longevity retreats with advanced diagnostics, biomarker testing, and personalized healthspan protocols worldwide.",
    faq: [
      {
        q: "What happens at a longevity retreat?",
        a: "Comprehensive health assessment including blood panels, genetic testing, body composition analysis, followed by personalized nutrition, exercise, and supplementation protocols.",
      },
      {
        q: "Are longevity retreats medically supervised?",
        a: "Most premium longevity retreats employ board-certified physicians, functional medicine doctors, and specialized clinicians who oversee all protocols.",
      },
      {
        q: "What is the typical cost of a longevity retreat?",
        a: "Premium longevity programs range from $2,000 to $15,000+ depending on diagnostic depth, location, and program duration.",
      },
      {
        q: "How often should I attend a longevity retreat?",
        a: "Most specialists recommend an annual comprehensive assessment with quarterly follow-ups. Some programs offer ongoing monitoring between visits.",
      },
    ],
  },
  {
    slug: "biohacking",
    category: "BIOHACKING" as Category,
    title: "Biohacking Retreats",
    headline: "Advanced biohacking protocols and cutting-edge technology",
    description:
      "Retreats featuring hyperbaric oxygen therapy, cryotherapy, IV optimization, neurofeedback, red light therapy, and next-generation wellness technology.",
    metaTitle: "Biohacking Retreats | Vanguard Retreats",
    metaDescription:
      "Find elite biohacking retreats with hyperbaric oxygen, cryotherapy, neurofeedback, and advanced wellness technology worldwide.",
    faq: [
      {
        q: "What biohacking modalities are typically offered?",
        a: "Common modalities include hyperbaric oxygen therapy (HBOT), cryotherapy, infrared sauna, neurofeedback, IV nutrient therapy, pulsed electromagnetic field therapy (PEMF), and red light therapy.",
      },
      {
        q: "Is biohacking safe?",
        a: "At vetted retreats, biohacking protocols are administered by trained professionals using medical-grade equipment. All programs should include intake assessments and contraindication screening.",
      },
      {
        q: "Do I need prior experience with biohacking?",
        a: "No. Most retreats accommodate beginners with guided introductions to each modality, while advanced practitioners can customize protocols.",
      },
      {
        q: "What should I expect after a biohacking retreat?",
        a: "Participants commonly report improved energy, sleep quality, cognitive clarity, and reduced inflammation. Many programs provide take-home protocols to continue benefits.",
      },
    ],
  },
  {
    slug: "executive-reset",
    category: "EXECUTIVE_RESET" as Category,
    title: "Executive Reset Retreats",
    headline: "Deep reset programs designed for high-pressure leaders",
    description:
      "Private, confidential retreat programs combining stress recovery, sleep optimization, digital detox, mindfulness training, and strategic recalibration for senior leaders.",
    metaTitle: "Executive Reset Retreats | Vanguard Retreats",
    metaDescription:
      "Discover private executive reset retreats with stress recovery, sleep optimization, and strategic recalibration for leaders.",
    faq: [
      {
        q: "What is an executive reset retreat?",
        a: "A structured program designed to help senior leaders recover from sustained high-stress periods through sleep optimization, nervous system regulation, digital detox, and strategic reflection.",
      },
      {
        q: "Are executive reset retreats confidential?",
        a: "Yes. Premium programs prioritize privacy with NDAs, private accommodations, and discrete booking processes tailored for public-facing professionals.",
      },
      {
        q: "How long does an executive reset take?",
        a: "Most effective programs run 7-14 days. Shorter 5-day intensives exist but deeper nervous system recalibration typically requires at least a week.",
      },
      {
        q: "Can I stay connected during the retreat?",
        a: "Most programs encourage a digital detox, but structured connectivity windows can be arranged for critical business obligations.",
      },
    ],
  },
];

export const CATEGORY_LANDING_MAP = new Map(
  CATEGORY_LANDINGS.map((c) => [c.slug, c]),
);

/* ------------------------------------------------------------------ */
/* Price bucket landing page data                                      */
/* ------------------------------------------------------------------ */

export interface PriceBucket {
  slug: string;
  title: string;
  headline: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  minPrice?: number;
  maxPrice?: number;
  faq: { q: string; a: string }[];
}

export const PRICE_BUCKETS: PriceBucket[] = [
  {
    slug: "under-3000",
    title: "Retreats under $3,000",
    headline: "Premium retreats starting under $3,000",
    description:
      "Accessible high-quality retreat programs across Asia, Europe, and beyond — verified partners, structured programs, and measurable outcomes without the ultra-premium price tag.",
    metaTitle: "Retreats Under $3,000 | Vanguard Retreats",
    metaDescription:
      "Find verified performance and longevity retreats under $3,000. Quality programs in Bali, Thailand, and Europe.",
    maxPrice: 3000,
    faq: [
      {
        q: "Can I find quality retreats under $3,000?",
        a: "Yes. Southeast Asia and select European destinations offer premium retreats with professional-grade facilities at accessible price points, typically ranging from $800 to $2,900.",
      },
      {
        q: "What's included at this price range?",
        a: "Most programs include accommodation, structured daily programming, meals, and core treatments. Additional diagnostics or specialized modalities may be offered à la carte.",
      },
    ],
  },
  {
    slug: "3000-7000",
    title: "Retreats $3,000 – $7,000",
    headline: "Mid-range premium retreat programs",
    description:
      "The core of the premium retreat market — comprehensive programs with medical-grade diagnostics, private accommodations, and tailored protocols at established wellness destinations.",
    metaTitle: "Retreats $3,000–$7,000 | Vanguard Retreats",
    metaDescription:
      "Explore premium retreats in the $3,000–$7,000 range. Comprehensive programs with advanced diagnostics and tailored protocols.",
    minPrice: 3000,
    maxPrice: 7000,
    faq: [
      {
        q: "What makes $3,000–$7,000 retreats different?",
        a: "This tier typically includes comprehensive diagnostics, personalized protocols, private or semi-private accommodations, and access to specialized medical professionals.",
      },
      {
        q: "Which destinations are most common at this price point?",
        a: "Europe (Switzerland, Portugal, Greece), Thailand, and high-end Bali programs are well-represented. US retreats in this range tend to be shorter intensives.",
      },
    ],
  },
  {
    slug: "7000-plus",
    title: "Retreats $7,000+",
    headline: "Ultra-premium and medical-grade retreat experiences",
    description:
      "The highest tier of retreat programs — exclusive facilities, world-class physicians, cutting-edge technology, and fully bespoke protocols at iconic destinations.",
    metaTitle: "Luxury Retreats $7,000+ | Vanguard Retreats",
    metaDescription:
      "Discover ultra-premium retreats from $7,000. Exclusive facilities, world-class physicians, and bespoke longevity programs.",
    minPrice: 7000,
    faq: [
      {
        q: "What justifies retreats above $7,000?",
        a: "Ultra-premium programs offer cutting-edge medical technology, one-on-one specialist access, fully private facilities, and comprehensive follow-up protocols that extend well beyond the retreat itself.",
      },
      {
        q: "Which are the most renowned luxury retreat destinations?",
        a: "Switzerland (Clinique La Prairie, SHA Wellness), Dubai, and select US destinations like Canyon Ranch and The Ranch Malibu consistently rank among the world's finest.",
      },
    ],
  },
];

export const PRICE_BUCKET_MAP = new Map(
  PRICE_BUCKETS.map((b) => [b.slug, b]),
);

/* ------------------------------------------------------------------ */
/* Region meta (for DB-driven destination pages)                       */
/* ------------------------------------------------------------------ */

export const REGION_META: Record<
  string,
  { label: string; description: string; metaDescription: string }
> = {
  EUROPE: {
    label: "Europe",
    description:
      "From Swiss medical clinics to Portuguese coastal wellness — Europe's most refined performance and longevity programs.",
    metaDescription:
      "Explore premium retreats across Europe. Switzerland, Portugal, France, Greece, and more.",
  },
  USA: {
    label: "USA",
    description:
      "World-class facilities from Malibu to the Berkshires — performance, longevity, and executive reset programs across the United States.",
    metaDescription:
      "Find curated performance and longevity retreats across the United States.",
  },
  BALI: {
    label: "Bali",
    description:
      "Bali's unique blend of Eastern healing traditions and modern wellness technology, set in world-class tropical environments.",
    metaDescription:
      "Discover premium wellness and biohacking retreats in Bali, Indonesia.",
  },
  THAILAND: {
    label: "Thailand",
    description:
      "Thailand's renowned wellness culture — from Koh Samui's holistic sanctuaries to Chiang Mai's medical-grade programs.",
    metaDescription:
      "Explore curated retreats in Thailand. Koh Samui, Phuket, Chiang Mai, and beyond.",
  },
  DUBAI: {
    label: "Dubai",
    description:
      "Ultra-premium wellness in the Gulf — cutting-edge facilities, world-class hospitality, and advanced medical programs.",
    metaDescription:
      "Find luxury performance and longevity retreats in Dubai and the UAE.",
  },
  OTHER: {
    label: "Other Destinations",
    description:
      "Unique retreat destinations around the world — from Latin America to emerging wellness hubs.",
    metaDescription:
      "Explore premium retreats in unique destinations worldwide.",
  },
};
