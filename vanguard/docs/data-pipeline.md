# Premium Data Pipeline (Outscraper → Verification → Enrichment)

## Goal
Build a small, premium-only initial inventory. Prioritize verified, high-rating retreats with strong websites and executive positioning.

## Quality Gate (Premium-only)
- Rating >= 4.5
- Reviews >= 25
- Website required
- Exclude keywords: yoga, spa day, detox, budget, cheap

## Step 1: Outscraper (Maps Search)
- Use queries in scripts/outscraper/queries.json
- Run per region keywords
- Collect: name, website, phone, address, google maps link, lat/lng, rating, reviews, place_id

## Step 2: Cleaning & Normalization
- Normalize country, city, region
- Remove duplicates by website + name
- Extract slug
- Store google maps URL when available

## Step 3: Website Verification (Crawl4AI)
- Confirm website reachable
- Extract emails, languages, program focus, facilities, inclusions
- Extract: durations, pricing, accommodation type, fixed dates vs year-round
- Classify categories (PERFORMANCE / LONGEVITY / BIOHACKING / EXECUTIVE_RESET)

## Step 4: Enrichment (Claude)
- Short description (1–2 sentences)
- Long description (3–5 sentences)
- Highlights, facilities, includes (bullet arrays)
- Privacy type (PRIVATE / GROUP / BOTH)
- Normalize price unit (WEEK / PROGRAM / NIGHT)
- Duration extraction (min/max)
- Facilities tags from taxonomy list

## Step 5: Images
- Extract hero + 2-4 gallery images
- Validate URLs return 200

## Step 6: Final Filters
- Apply verification rules in scripts/outscraper/mapping.json
- Flag featured if rating >= 4.7 and reviews >= 75

## Step 7: Import
- Map into Prisma fields
- Create Retreat + RetreatImage

## Output Fields (Prisma)
Required fields for marketplace import:
- name, url, region, country, city, address, googleMapsUrl
- priceFrom, currency, priceUnit
- durationMinDays, durationMaxDays
- privacyType, fixedDates
- languages[], highlights[], facilities[], includes[]
- images[]
- contactEmail, contactFormUrl
- rating, reviewsCount, testimonials, verifiedSignals[]

## Taxonomy
See scripts/outscraper/taxonomy.json for controlled enums (categories, facilities, accommodation types).
