"""
Step 5a – Image URL Extraction (Crawl4AI)

Re-crawls retreat websites to extract image URLs from HTML.
Filters out icons, logos, and tiny images.

Reads:  scripts/crawl4ai/output/enriched.json
Writes: scripts/crawl4ai/output/images.json
"""

import asyncio
import json
import re
import time
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote

from crawl4ai import AsyncWebCrawler, BrowserConfig, CrawlerRunConfig

ROOT = Path(__file__).resolve().parent.parent.parent
INPUT_PATH = ROOT / "scripts" / "crawl4ai" / "output" / "enriched.json"
OUTPUT_DIR = ROOT / "scripts" / "crawl4ai" / "output"
OUTPUT_PATH = OUTPUT_DIR / "images.json"

CONCURRENCY = 5
TIMEOUT = 20_000

# Skip images matching these patterns
SKIP_PATTERNS = re.compile(
    r"(logo|icon|favicon|avatar|badge|arrow|button|spinner|loading|pixel"
    r"|tracking|analytics|1x1|spacer|blank|placeholder|widget|banner-ad"
    r"|facebook|twitter|instagram|linkedin|youtube|pinterest|tiktok"
    r"|google|gstatic|gravatar|wp-emoji|emoji|smil|captcha"
    r"|\.svg$|\.gif$|\.ico$|data:image)",
    re.I,
)

# Valid image extensions
VALID_EXT = {".jpg", ".jpeg", ".png", ".webp", ".avif"}

# Minimum dimensions (if detectable from attributes)
MIN_WIDTH = 300
MIN_HEIGHT = 200


def is_good_image(src: str, alt: str = "", width: int = 0, height: int = 0) -> bool:
    """Filter out low-quality/irrelevant images."""
    if not src or len(src) < 10:
        return False
    if SKIP_PATTERNS.search(src):
        return False
    if SKIP_PATTERNS.search(alt):
        return False

    # Check extension
    parsed = urlparse(src)
    ext = Path(parsed.path).suffix.lower()
    if ext and ext not in VALID_EXT:
        return False

    # Check dimensions if available
    if width > 0 and width < MIN_WIDTH:
        return False
    if height > 0 and height < MIN_HEIGHT:
        return False

    return True


def extract_images_from_html(html: str, base_url: str) -> list[dict]:
    """Extract image URLs from HTML using regex (fast, no dependency)."""
    images = []
    seen = set()

    # Match <img> tags
    img_pattern = re.compile(
        r'<img\s[^>]*?src=["\']([^"\']+)["\']'
        r'(?:[^>]*?alt=["\']([^"\']*)["\'])?'
        r'(?:[^>]*?width=["\']?(\d+)["\']?)?'
        r'(?:[^>]*?height=["\']?(\d+)["\']?)?',
        re.I | re.S,
    )

    for match in img_pattern.finditer(html):
        src = match.group(1).strip()
        alt = (match.group(2) or "").strip()
        width = int(match.group(3)) if match.group(3) else 0
        height = int(match.group(4)) if match.group(4) else 0

        # Resolve relative URLs
        if src.startswith("//"):
            src = "https:" + src
        elif src.startswith("/"):
            src = urljoin(base_url, src)
        elif not src.startswith("http"):
            src = urljoin(base_url, src)

        if src in seen:
            continue
        seen.add(src)

        if is_good_image(src, alt, width, height):
            images.append({
                "url": src,
                "alt": alt,
                "width": width,
                "height": height,
            })

    # Also check srcset and data-src
    srcset_pattern = re.compile(
        r'(?:srcset|data-src|data-lazy-src)=["\']([^"\']+)["\']', re.I
    )
    for match in srcset_pattern.finditer(html):
        for part in match.group(1).split(","):
            src = part.strip().split(" ")[0].strip()
            if src.startswith("//"):
                src = "https:" + src
            elif src.startswith("/"):
                src = urljoin(base_url, src)
            elif not src.startswith("http"):
                src = urljoin(base_url, src)

            if src in seen:
                continue
            seen.add(src)

            if is_good_image(src):
                images.append({"url": src, "alt": "", "width": 0, "height": 0})

    # Also look for OG/meta images (high quality, editorial picks)
    og_pattern = re.compile(
        r'<meta\s[^>]*?(?:property|name)=["\']og:image["\'][^>]*?content=["\']([^"\']+)["\']',
        re.I,
    )
    for match in og_pattern.finditer(html):
        src = match.group(1).strip()
        if src not in seen:
            seen.add(src)
            if is_good_image(src):
                images.insert(0, {"url": src, "alt": "og:image", "width": 0, "height": 0})

    return images[:20]  # cap at 20 candidates per site


async def crawl_for_images(
    crawler: AsyncWebCrawler,
    retreat: dict,
    config: CrawlerRunConfig,
) -> dict | None:
    """Crawl a retreat website and extract image URLs."""
    website = str(retreat.get("metadata", {}).get("website", "")).strip()
    if not website:
        return None

    if not website.startswith("http"):
        website = f"https://{website}"
    website = unquote(website)
    if "?" in website:
        base, query = website.split("?", 1)
        params = [p for p in query.split("&") if not p.startswith(("utm_", "ref=", "source="))]
        website = base + ("?" + "&".join(params) if params else "")

    try:
        result = await crawler.arun(url=website, config=config)
        if not result.success:
            return None

        html = result.html or ""
        images = extract_images_from_html(html, website)

        # Also include existing Google Maps photo as fallback
        existing = retreat.get("images", [])
        gmap_images = [
            {"url": img["url"], "alt": img.get("alt", ""), "width": 0, "height": 0, "source": "google_maps"}
            for img in existing
            if img.get("url")
        ]

        return {
            "slug": retreat["slug"],
            "name": retreat["name"],
            "website": website,
            "images_from_site": images,
            "images_from_google": gmap_images,
            "total_candidates": len(images) + len(gmap_images),
        }

    except Exception:
        return None


async def main():
    print("=== Step 5a: Image URL Extraction ===\n")

    with open(INPUT_PATH) as f:
        retreats = json.load(f)

    with_website = [r for r in retreats if r.get("metadata", {}).get("website")]
    print(f"Retreats with websites: {len(with_website)}")
    print(f"Concurrency: {CONCURRENCY}\n")

    browser_config = BrowserConfig(headless=True, verbose=False)
    crawl_config = CrawlerRunConfig(
        page_timeout=TIMEOUT,
        wait_until="domcontentloaded",
        word_count_threshold=0,
        exclude_external_links=False,
        process_iframes=False,
        remove_overlay_elements=True,
    )

    results: list[dict] = []
    start_time = time.time()

    async with AsyncWebCrawler(config=browser_config) as crawler:
        for i in range(0, len(with_website), CONCURRENCY):
            batch = with_website[i : i + CONCURRENCY]
            batch_num = (i // CONCURRENCY) + 1
            total_batches = (len(with_website) + CONCURRENCY - 1) // CONCURRENCY

            tasks = [crawl_for_images(crawler, r, crawl_config) for r in batch]
            batch_results = await asyncio.gather(*tasks, return_exceptions=True)

            for r in batch_results:
                if isinstance(r, dict) and r:
                    results.append(r)

            elapsed = time.time() - start_time
            done = min(i + CONCURRENCY, len(with_website))
            with_imgs = sum(1 for r in results if r["total_candidates"] > 0)
            print(
                f"[Batch {batch_num}/{total_batches}] "
                f"{done}/{len(with_website)} | "
                f"{with_imgs} with images | "
                f"{elapsed:.0f}s"
            )

    # Save
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_PATH, "w") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    # Stats
    total_images = sum(len(r["images_from_site"]) for r in results)
    with_images = sum(1 for r in results if r["total_candidates"] > 0)
    avg = total_images / max(len(results), 1)

    elapsed = time.time() - start_time
    print(f"\n=== Image Extraction Summary ===")
    print(f"Retreats processed: {len(results)}")
    print(f"With images:        {with_images}")
    print(f"Total image URLs:   {total_images}")
    print(f"Avg per retreat:    {avg:.1f}")
    print(f"Time:               {elapsed:.0f}s")
    print(f"\n✅ Saved → {OUTPUT_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
