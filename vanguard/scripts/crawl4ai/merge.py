"""
Merge crawl results back into cleaned retreat data.

Reads:
  - scripts/outscraper/output/cleaned.json    (base data)
  - scripts/crawl4ai/output/crawled.json      (crawl extractions)

Writes:
  - scripts/crawl4ai/output/enriched.json     (merged result)

For each retreat, if a crawl result exists, updates:
  - categories, facilities, languages
  - accommodationType, privacyType
  - durationMinDays, durationMaxDays, priceUnit
  - shortDescription (if crawl found a better one)
  - metadata: emails, phones, prices, content_length
  - verified = True if crawl succeeded
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
CLEANED_PATH = ROOT / "scripts" / "outscraper" / "output" / "cleaned.json"
CRAWLED_PATH = ROOT / "scripts" / "crawl4ai" / "output" / "crawled.json"
OUTPUT_PATH = ROOT / "scripts" / "crawl4ai" / "output" / "enriched.json"


def main():
    with open(CLEANED_PATH) as f:
        retreats: list[dict] = json.load(f)

    with open(CRAWLED_PATH) as f:
        crawled: list[dict] = json.load(f)

    # Index crawl results by slug
    crawl_map = {c["slug"]: c for c in crawled if c.get("slug")}

    merged = 0
    unmatched = 0

    for retreat in retreats:
        slug = retreat["slug"]
        crawl = crawl_map.get(slug)

        if not crawl or not crawl.get("crawl_success"):
            unmatched += 1
            continue

        merged += 1

        # Update categories if crawl found specific ones
        crawl_cats = crawl.get("categories", [])
        if crawl_cats and crawl_cats != ["PERFORMANCE"]:
            retreat["categories"] = crawl_cats

        # Merge facilities (union of both)
        existing_facilities = set(retreat.get("facilities", []))
        crawl_facilities = set(
            kw.upper().replace(" ", "_")
            for kw in crawl.get("facilities", [])
        )
        retreat["facilities"] = sorted(existing_facilities | crawl_facilities)

        # Update if crawl found more specific values
        if crawl.get("languages") and crawl["languages"] != ["English"]:
            retreat["languages"] = crawl["languages"]

        retreat["accommodationType"] = crawl.get("accommodationType", retreat.get("accommodationType", "RESORT"))
        retreat["privacyType"] = crawl.get("privacyType", retreat.get("privacyType", "BOTH"))
        retreat["durationMinDays"] = crawl.get("durationMinDays", retreat.get("durationMinDays", 5))
        retreat["durationMaxDays"] = crawl.get("durationMaxDays", retreat.get("durationMaxDays", 10))
        retreat["priceUnit"] = crawl.get("priceUnit", retreat.get("priceUnit", "PROGRAM"))

        # Short description
        crawl_desc = crawl.get("shortDescription", "")
        if crawl_desc and len(crawl_desc) > 30 and "Premium" not in crawl_desc:
            retreat["shortDescription"] = crawl_desc

        # Enrich metadata
        meta = retreat.get("metadata", {})
        if crawl.get("emails"):
            meta["emails"] = crawl["emails"]
        if crawl.get("phones"):
            meta["phones"] = crawl["phones"]
        if crawl.get("prices"):
            meta["priceSignals"] = crawl["prices"]
        meta["crawled"] = True
        meta["contentLength"] = crawl.get("content_length", 0)
        retreat["metadata"] = meta

        # Mark as verified since website was reachable
        retreat["verified"] = True

    # Save
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_PATH, "w") as f:
        json.dump(retreats, f, indent=2, ensure_ascii=False)

    print("=== Merge Summary ===")
    print(f"Total retreats:    {len(retreats)}")
    print(f"Merged with crawl: {merged}")
    print(f"No crawl match:    {unmatched}")
    print()

    # Stats
    with_emails = sum(1 for r in retreats if r.get("metadata", {}).get("emails"))
    with_phones = sum(1 for r in retreats if r.get("metadata", {}).get("phones"))
    with_prices = sum(1 for r in retreats if r.get("metadata", {}).get("priceSignals"))
    multi_fac = sum(1 for r in retreats if len(r.get("facilities", [])) > 3)

    print("Enriched data:")
    print(f"  With emails:        {with_emails}")
    print(f"  With phones:        {with_phones}")
    print(f"  With price signals: {with_prices}")
    print(f"  With 4+ facilities: {multi_fac}")
    print()
    print(f"✅ Saved → {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
