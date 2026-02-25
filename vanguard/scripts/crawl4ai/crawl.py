"""
Step 3 – Website Verification & Data Extraction (Crawl4AI)

Reads:  scripts/outscraper/output/cleaned.json
Writes: scripts/crawl4ai/output/crawled.json

For each retreat with a website:
  1. Verify website is reachable (HTTP 200)
  2. Extract markdown content
  3. Extract emails, phone numbers
  4. Detect languages, program focus, pricing signals
  5. Extract structured data (about, services, facilities)
"""

import asyncio
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Any
from urllib.parse import unquote

from dotenv import load_dotenv

load_dotenv()

# Crawl4AI imports
from crawl4ai import AsyncWebCrawler, BrowserConfig, CrawlerRunConfig

# ------------------------------------------------------------------ #
# Paths                                                               #
# ------------------------------------------------------------------ #
ROOT = Path(__file__).resolve().parent.parent.parent
INPUT_PATH = ROOT / "scripts" / "outscraper" / "output" / "cleaned.json"
OUTPUT_DIR = ROOT / "scripts" / "crawl4ai" / "output"
OUTPUT_PATH = OUTPUT_DIR / "crawled.json"
ERRORS_PATH = OUTPUT_DIR / "crawl_errors.json"

# ------------------------------------------------------------------ #
# Config                                                              #
# ------------------------------------------------------------------ #
CONCURRENCY = 5          # parallel browser tabs
TIMEOUT = 30_000         # ms per page
MAX_RETRIES = 1

# ------------------------------------------------------------------ #
# Extraction helpers                                                  #
# ------------------------------------------------------------------ #

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}", re.I)
PHONE_RE = re.compile(r"\+?[\d\s\-().]{7,20}\d")

PRICE_RE = re.compile(
    r"(?:(?:USD|EUR|GBP|CHF|\$|€|£)\s*[\d,]+(?:\.\d{2})?|[\d,]+(?:\.\d{2})?\s*(?:USD|EUR|GBP|CHF|\$|€|£))",
    re.I,
)

FACILITY_KEYWORDS = [
    "cold plunge", "ice bath", "sauna", "infrared", "cryotherapy",
    "hyperbaric", "hbot", "red light", "photobiomodulation",
    "iv drip", "iv therapy", "float tank", "sensory deprivation",
    "breathwork", "meditation", "yoga", "pilates",
    "vo2 max", "vo2max", "dexa", "bloodwork", "blood panel",
    "diagnostics", "biomarker", "genomic", "dna test",
    "neurofeedback", "eeg", "brain mapping",
    "massage", "physiotherapy", "osteopathy",
    "strength training", "gym", "fitness center",
    "pool", "swimming", "hydrotherapy",
    "hiking", "nature walk", "outdoor",
    "nutrition", "meal plan", "chef", "organic",
    "sleep", "sleep tracking", "oura",
    "altitude training", "hypoxic",
    "spa", "wellness center", "recovery",
]

CATEGORY_SIGNALS = {
    "PERFORMANCE": [
        "performance", "athletic", "endurance", "vo2",
        "strength", "fitness", "sport", "training camp",
        "executive performance", "peak performance",
    ],
    "LONGEVITY": [
        "longevity", "anti-aging", "anti aging", "biomarker",
        "lifespan", "life extension", "age reversal", "aging",
        "telomere", "stem cell",
    ],
    "BIOHACKING": [
        "biohacking", "biohack", "cold plunge", "red light",
        "hyperbaric", "neurofeedback", "nootropic",
        "optimization", "hack your",
    ],
    "EXECUTIVE_RESET": [
        "executive", "burnout", "founder retreat",
        "leadership", "corporate retreat", "ceo retreat",
        "digital detox", "reset program",
    ],
}

LANGUAGE_SIGNALS = {
    "English": ["english", "en"],
    "German": ["deutsch", "german", "de"],
    "French": ["français", "french", "fr"],
    "Spanish": ["español", "spanish", "es"],
    "Italian": ["italiano", "italian", "it"],
    "Portuguese": ["português", "portuguese", "pt"],
    "Thai": ["ภาษาไทย", "thai"],
    "Indonesian": ["bahasa", "indonesian"],
    "Arabic": ["العربية", "arabic"],
}

ACCOMMODATION_SIGNALS = {
    "VILLA": ["villa", "private villa", "luxury villa"],
    "RESORT": ["resort", "beach resort", "mountain resort"],
    "CLINIC": ["clinic", "medical center", "health center", "health centre"],
    "BOUTIQUE_HOTEL": ["boutique hotel", "boutique"],
    "ESTATE": ["estate", "mansion", "château", "chateau", "palace"],
    "CAMP": ["camp", "glamping", "tented"],
}

PRIVACY_SIGNALS = {
    "PRIVATE": ["private", "exclusive", "one-on-one", "1-on-1", "personalized program"],
    "GROUP": ["group", "shared", "community", "cohort", "fellow guests"],
}

DURATION_RE = re.compile(
    r"(\d+)\s*(?:to|-|–)\s*(\d+)\s*(?:day|night)s?|(\d+)\s*(?:day|night)s?\s*(?:program|retreat|stay|package)",
    re.I,
)

PRICE_UNIT_SIGNALS = {
    "NIGHT": ["per night", "/ night", "/night", "nightly"],
    "WEEK": ["per week", "/ week", "/week", "weekly", "7 nights", "7-night"],
    "PROGRAM": ["per program", "program price", "package price", "all-inclusive", "full program"],
}


def extract_emails(text: str) -> list[str]:
    """Extract unique emails, filtering out common false positives."""
    found = EMAIL_RE.findall(text)
    blocked = {"example.com", "sentry.io", "wixpress.com", "w3.org", "schema.org", "googleapis.com"}
    return list({
        e.lower() for e in found
        if not any(b in e.lower() for b in blocked)
    })


def extract_phones(text: str) -> list[str]:
    found = PHONE_RE.findall(text)
    return list({p.strip() for p in found if len(re.sub(r"\D", "", p)) >= 7})[:3]


def extract_prices(text: str) -> list[str]:
    return list({p.strip() for p in PRICE_RE.findall(text)})[:5]


def detect_facilities(text: str) -> list[str]:
    lower = text.lower()
    return [kw for kw in FACILITY_KEYWORDS if kw in lower]


def detect_categories(text: str) -> list[str]:
    lower = text.lower()
    cats = []
    for cat, signals in CATEGORY_SIGNALS.items():
        if any(s in lower for s in signals):
            cats.append(cat)
    return cats[:2] if cats else ["PERFORMANCE"]


def detect_languages(text: str) -> list[str]:
    lower = text.lower()
    langs = []
    for lang, signals in LANGUAGE_SIGNALS.items():
        if any(s in lower for s in signals):
            langs.append(lang)
    if not langs:
        langs = ["English"]  # default
    return langs


def detect_accommodation(text: str) -> str:
    lower = text.lower()
    for acc_type, signals in ACCOMMODATION_SIGNALS.items():
        if any(s in lower for s in signals):
            return acc_type
    return "RESORT"


def detect_privacy(text: str) -> str:
    lower = text.lower()
    has_private = any(s in lower for s in PRIVACY_SIGNALS["PRIVATE"])
    has_group = any(s in lower for s in PRIVACY_SIGNALS["GROUP"])
    if has_private and has_group:
        return "BOTH"
    if has_private:
        return "PRIVATE"
    if has_group:
        return "GROUP"
    return "BOTH"


def extract_duration(text: str) -> tuple[int, int]:
    matches = DURATION_RE.findall(text)
    if matches:
        for m in matches:
            if m[0] and m[1]:
                return int(m[0]), int(m[1])
            if m[2]:
                d = int(m[2])
                return d, d
    return 5, 10  # defaults


def detect_price_unit(text: str) -> str:
    lower = text.lower()
    for unit, signals in PRICE_UNIT_SIGNALS.items():
        if any(s in lower for s in signals):
            return unit
    return "PROGRAM"


def generate_short_desc(name: str, text: str, categories: list[str]) -> str:
    """Generate a short description from crawled content."""
    # Try to find the first meaningful sentence
    sentences = re.split(r"[.!?]\s+", text[:2000])
    for s in sentences:
        s = s.strip()
        if len(s) > 40 and len(s) < 200 and name.split()[0].lower() not in s.lower()[:5]:
            return s + "."
    cat_label = categories[0].replace("_", " ").title() if categories else "Wellness"
    return f"Premium {cat_label.lower()} retreat with structured outcomes."


# ------------------------------------------------------------------ #
# Crawl pipeline                                                      #
# ------------------------------------------------------------------ #

async def crawl_retreat(
    crawler: AsyncWebCrawler,
    retreat: dict[str, Any],
    config: CrawlerRunConfig,
) -> dict[str, Any] | None:
    """Crawl a single retreat website and extract data."""
    website = str(retreat.get("metadata", {}).get("website", "")).strip()
    if not website:
        return None

    # Normalize URL
    if not website.startswith("http"):
        website = f"https://{website}"

    # Decode any percent-encoded characters in the URL and strip tracking params
    website = unquote(website)
    # Remove UTM and other tracking params for cleaner crawl
    if "?" in website:
        base, query = website.split("?", 1)
        params = [
            p for p in query.split("&")
            if not p.startswith(("utm_", "ref=", "source=", "campaign="))
        ]
        website = base + ("?" + "&".join(params) if params else "")

    name = retreat["name"]

    try:
        result = await crawler.arun(url=website, config=config)

        if not result.success:
            return {"name": name, "error": f"Crawl failed: {result.error_message}", "website": website}

        text = result.markdown or ""
        html = result.html or ""
        combined = f"{text} {html}"

        # Extract all the data
        emails = extract_emails(combined)
        phones = extract_phones(text)
        prices = extract_prices(text)
        facilities = detect_facilities(text)
        categories = detect_categories(text)
        languages = detect_languages(combined)
        accommodation = detect_accommodation(text)
        privacy = detect_privacy(text)
        duration_min, duration_max = extract_duration(text)
        price_unit = detect_price_unit(text)
        short_desc = generate_short_desc(name, text, categories)

        return {
            "name": name,
            "slug": retreat["slug"],
            "website": website,
            "crawl_success": True,
            "status_code": result.status_code,

            # Extracted data
            "emails": emails,
            "phones": phones,
            "prices": prices,
            "facilities": facilities,
            "categories": categories,
            "languages": languages,
            "accommodationType": accommodation,
            "privacyType": privacy,
            "durationMinDays": duration_min,
            "durationMaxDays": duration_max,
            "priceUnit": price_unit,
            "shortDescription": short_desc,

            # Raw content (truncated for storage)
            "markdown_preview": text[:1500] if text else "",
            "content_length": len(text),
        }

    except Exception as e:
        return {
            "name": name,
            "website": website,
            "crawl_success": False,
            "error": str(e)[:200],
        }


async def main():
    print("=== Step 3: Website Verification & Extraction (Crawl4AI) ===")
    print()

    # Load cleaned data
    if not INPUT_PATH.exists():
        print(f"❌ Input not found: {INPUT_PATH}")
        sys.exit(1)

    with open(INPUT_PATH) as f:
        retreats: list[dict] = json.load(f)

    # Filter to those with websites
    with_website = [
        r for r in retreats
        if r.get("metadata", {}).get("website")
    ]
    print(f"Total retreats: {len(retreats)}")
    print(f"With websites:  {len(with_website)}")
    print(f"Concurrency:    {CONCURRENCY}")
    print()

    # Setup Crawl4AI
    browser_config = BrowserConfig(
        headless=True,
        verbose=False,
    )

    crawl_config = CrawlerRunConfig(
        page_timeout=TIMEOUT,
        wait_until="domcontentloaded",
        word_count_threshold=10,
        exclude_external_links=True,
        process_iframes=False,
        remove_overlay_elements=True,
    )

    results: list[dict] = []
    errors: list[dict] = []
    crawled = 0
    success = 0
    failed = 0
    start_time = time.time()

    async with AsyncWebCrawler(config=browser_config) as crawler:
        # Process in batches for concurrency
        for i in range(0, len(with_website), CONCURRENCY):
            batch = with_website[i : i + CONCURRENCY]
            batch_num = (i // CONCURRENCY) + 1
            total_batches = (len(with_website) + CONCURRENCY - 1) // CONCURRENCY

            print(f"[Batch {batch_num}/{total_batches}] Crawling {len(batch)} sites...")

            tasks = [
                crawl_retreat(crawler, retreat, crawl_config)
                for retreat in batch
            ]
            batch_results = await asyncio.gather(*tasks, return_exceptions=True)

            for r in batch_results:
                if r is None:
                    continue
                if isinstance(r, Exception):
                    errors.append({"error": str(r)})
                    failed += 1
                elif isinstance(r, dict):
                    crawled += 1
                    if r.get("crawl_success"):
                        results.append(r)
                        success += 1
                    else:
                        errors.append(r)
                        failed += 1

            elapsed = time.time() - start_time
            rate = crawled / elapsed if elapsed > 0 else 0
            print(
                f"    ✅ {success} ok, ❌ {failed} failed | "
                f"Total: {crawled}/{len(with_website)} | "
                f"Rate: {rate:.1f}/s | "
                f"Time: {elapsed:.0f}s"
            )

    # Save results
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(OUTPUT_PATH, "w") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    if errors:
        with open(ERRORS_PATH, "w") as f:
            json.dump(errors, f, indent=2, ensure_ascii=False)

    elapsed = time.time() - start_time

    print()
    print("=== Crawl Summary ===")
    print(f"Total crawled:    {crawled}")
    print(f"Successful:       {success}")
    print(f"Failed:           {failed}")
    print(f"Time:             {elapsed:.0f}s")
    print()

    # Stats on extracted data
    with_emails = sum(1 for r in results if r.get("emails"))
    with_phones = sum(1 for r in results if r.get("phones"))
    with_prices = sum(1 for r in results if r.get("prices"))
    with_facilities = sum(1 for r in results if len(r.get("facilities", [])) > 2)

    print("Extraction stats:")
    print(f"  With emails:      {with_emails}")
    print(f"  With phones:      {with_phones}")
    print(f"  With prices:      {with_prices}")
    print(f"  With 3+ facilities: {with_facilities}")
    print()
    print(f"✅ Saved {len(results)} results → {OUTPUT_PATH}")
    if errors:
        print(f"⚠️  Saved {len(errors)} errors → {ERRORS_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
