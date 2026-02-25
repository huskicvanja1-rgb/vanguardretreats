"""
Re-crawl retreats with few images to find more.

Reads retreat slugs + websites from DB.
Crawls website HTML, extracts images.
Adds new images to DB (skips duplicates).

Usage:
  python scripts/crawl4ai/recrawl_images.py --max-images 1   # batch 1: retreats with ≤1 image
  python scripts/crawl4ai/recrawl_images.py --max-images 2   # batch 2: ≤2 images
  python scripts/crawl4ai/recrawl_images.py --max-images 3   # batch 3: ≤3 images
  python scripts/crawl4ai/recrawl_images.py --slugs slug1,slug2  # specific retreats
"""

import asyncio
import json
import re
import sys
import time
from pathlib import Path
from urllib.parse import urljoin, urlparse, unquote
import argparse
import subprocess

from crawl4ai import AsyncWebCrawler, BrowserConfig, CrawlerRunConfig

# ── Reuse image extraction logic ─────────────────────────────────
SKIP_PATTERNS = re.compile(
    r"(logo|icon|favicon|avatar|badge|arrow|button|spinner|loading|pixel"
    r"|tracking|analytics|1x1|spacer|blank|placeholder|widget|banner-ad"
    r"|facebook|twitter|instagram|linkedin|youtube|pinterest|tiktok"
    r"|google|gstatic|gravatar|wp-emoji|emoji|smil|captcha"
    r"|\.svg$|\.gif$|\.ico$|data:image)",
    re.I,
)
VALID_EXT = {".jpg", ".jpeg", ".png", ".webp", ".avif"}
MIN_WIDTH = 300
MIN_HEIGHT = 200


def is_good_image(src: str, alt: str = "", width: int = 0, height: int = 0) -> bool:
    if not src or len(src) < 10:
        return False
    if SKIP_PATTERNS.search(src):
        return False
    if SKIP_PATTERNS.search(alt):
        return False
    parsed = urlparse(src)
    ext = Path(parsed.path).suffix.lower()
    if ext and ext not in VALID_EXT:
        return False
    if width > 0 and width < MIN_WIDTH:
        return False
    if height > 0 and height < MIN_HEIGHT:
        return False
    return True


def extract_images_from_html(html: str, base_url: str) -> list[dict]:
    images = []
    seen = set()

    # <img> tags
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
        src = _resolve_url(src, base_url)
        if src in seen:
            continue
        seen.add(src)
        if is_good_image(src, alt, width, height):
            images.append({"url": src, "alt": alt})

    # srcset / data-src / data-lazy-src
    srcset_pattern = re.compile(
        r'(?:srcset|data-src|data-lazy-src|data-original)=["\']([^"\']+)["\']', re.I
    )
    for match in srcset_pattern.finditer(html):
        for part in match.group(1).split(","):
            src = part.strip().split(" ")[0].strip()
            src = _resolve_url(src, base_url)
            if src in seen:
                continue
            seen.add(src)
            if is_good_image(src):
                images.append({"url": src, "alt": ""})

    # CSS background-image
    bg_pattern = re.compile(
        r'background(?:-image)?\s*:\s*url\(["\']?([^"\')\s]+)["\']?\)', re.I
    )
    for match in bg_pattern.finditer(html):
        src = _resolve_url(match.group(1).strip(), base_url)
        if src in seen:
            continue
        seen.add(src)
        if is_good_image(src):
            images.append({"url": src, "alt": ""})

    # OG image (usually high quality hero)
    og_pattern = re.compile(
        r'<meta\s[^>]*?(?:property|name)=["\']og:image["\'][^>]*?content=["\']([^"\']+)["\']',
        re.I,
    )
    for match in og_pattern.finditer(html):
        src = match.group(1).strip()
        if src not in seen:
            seen.add(src)
            if is_good_image(src):
                images.insert(0, {"url": src, "alt": "og:image"})

    return images[:15]


def _resolve_url(src: str, base_url: str) -> str:
    if src.startswith("//"):
        return "https:" + src
    elif src.startswith("/"):
        return urljoin(base_url, src)
    elif not src.startswith("http"):
        return urljoin(base_url, src)
    return src


# ── DB helpers via npx tsx ────────────────────────────────────────

ROOT = Path(__file__).resolve().parent.parent.parent


def get_retreats_from_db(max_images: int = None, slugs: list[str] = None) -> list[dict]:
    """Query DB for retreats needing more images."""
    if slugs:
        filter_cond = f"slugs: {{ in: {json.dumps(slugs)} }}"
        code = f"""
const {{ PrismaClient }} = require('@prisma/client');
const p = new PrismaClient();
(async () => {{
  const retreats = await p.retreat.findMany({{
    where: {{ slug: {{ in: {json.dumps(slugs)} }} }},
    include: {{ images: {{ select: {{ url: true }} }} }},
  }});
  console.log(JSON.stringify(retreats.map(r => ({{
    id: r.id, slug: r.slug, name: r.name,
    website: r.partnerEmail ? '' : '',
    imageCount: r.images.length,
    existingUrls: r.images.map(i => i.url),
  }}))));
  await p.$disconnect();
}})();
"""
    else:
        code = f"""
const {{ PrismaClient }} = require('@prisma/client');
const p = new PrismaClient();
(async () => {{
  const retreats = await p.retreat.findMany({{
    include: {{ images: {{ select: {{ url: true }} }} }},
  }});
  const filtered = retreats.filter(r => r.images.length <= {max_images});
  console.log(JSON.stringify(filtered.map(r => ({{
    id: r.id, slug: r.slug, name: r.name,
    imageCount: r.images.length,
    existingUrls: r.images.map(i => i.url),
  }}))));
  await p.$disconnect();
}})();
"""
    result = subprocess.run(
        ["npx", "tsx", "-e", code],
        cwd=str(ROOT),
        capture_output=True, text=True,
    )
    if result.returncode != 0:
        print(f"DB query error: {result.stderr}")
        sys.exit(1)
    return json.loads(result.stdout.strip())


def get_websites_from_enriched() -> dict[str, str]:
    """Load slug→website mapping from enriched.json."""
    enriched_path = ROOT / "scripts" / "crawl4ai" / "output" / "enriched.json"
    if not enriched_path.exists():
        print(f"⚠️  enriched.json not found at {enriched_path}")
        return {}
    with open(enriched_path) as f:
        data = json.load(f)
    return {
        r["slug"]: r.get("metadata", {}).get("website", "")
        for r in data
        if r.get("metadata", {}).get("website")
    }


def save_images_to_db(retreat_id: str, images: list[dict], start_order: int) -> int:
    """Insert new images into DB. Returns count inserted."""
    if not images:
        return 0
    
    values = []
    for i, img in enumerate(images):
        url = img["url"].replace("'", "\\'").replace('"', '\\"')
        alt = img.get("alt", "").replace("'", "\\'").replace('"', '\\"')[:200]
        order = start_order + i
        values.append(f'{{ retreatId: "{retreat_id}", url: "{url}", alt: "{alt}", sortOrder: {order} }}')
    
    data_str = "[" + ",".join(values) + "]"
    code = f"""
const {{ PrismaClient }} = require('@prisma/client');
const p = new PrismaClient();
(async () => {{
  const result = await p.retreatImage.createMany({{
    data: {data_str},
    skipDuplicates: true,
  }});
  console.log(result.count);
  await p.$disconnect();
}})();
"""
    result = subprocess.run(
        ["npx", "tsx", "-e", code],
        cwd=str(ROOT),
        capture_output=True, text=True,
    )
    if result.returncode != 0:
        print(f"  ⚠️  DB insert error: {result.stderr[:200]}")
        return 0
    try:
        return int(result.stdout.strip())
    except ValueError:
        return 0


# ── Main crawl logic ─────────────────────────────────────────────

CONCURRENCY = 5
TIMEOUT = 20_000
TARGET_IMAGES = 6  # goal per retreat


async def crawl_one(crawler, url: str, config: CrawlerRunConfig) -> list[dict]:
    """Crawl a URL and extract images."""
    try:
        result = await crawler.arun(url=url, config=config)
        if not result.success:
            return []
        return extract_images_from_html(result.html or "", url)
    except Exception as e:
        return []


async def try_subpages(crawler, base_url: str, config: CrawlerRunConfig) -> list[dict]:
    """Try common subpages for more images."""
    subpages = [
        "/gallery", "/photos", "/gallery/", "/photos/",
        "/rooms", "/accommodation", "/suites",
        "/spa", "/wellness", "/facilities",
        "/about", "/about-us",
    ]
    
    all_images = []
    seen_urls = set()
    
    parsed = urlparse(base_url)
    base = f"{parsed.scheme}://{parsed.netloc}"
    
    for subpage in subpages:
        url = base + subpage
        try:
            images = await crawl_one(crawler, url, config)
            for img in images:
                if img["url"] not in seen_urls:
                    seen_urls.add(img["url"])
                    all_images.append(img)
            if len(all_images) >= 10:
                break
        except Exception:
            continue
    
    return all_images


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--max-images", type=int, help="Process retreats with ≤N images")
    parser.add_argument("--slugs", type=str, help="Comma-separated slugs")
    parser.add_argument("--dry-run", action="store_true", help="Don't write to DB")
    args = parser.parse_args()

    if not args.max_images and not args.slugs:
        print("Usage: --max-images N or --slugs slug1,slug2")
        sys.exit(1)

    slugs = args.slugs.split(",") if args.slugs else None
    
    print("=== Re-crawl for More Images ===\n")

    # Get retreats from DB
    retreats = get_retreats_from_db(
        max_images=args.max_images,
        slugs=slugs,
    )
    print(f"Retreats to process: {len(retreats)}")

    # Get website URLs from enriched.json
    websites = get_websites_from_enriched()
    
    # Match retreats with their websites
    to_crawl = []
    no_website = []
    for r in retreats:
        url = websites.get(r["slug"], "")
        if url:
            if not url.startswith("http"):
                url = f"https://{url}"
            r["website"] = url
            to_crawl.append(r)
        else:
            no_website.append(r["slug"])
    
    if no_website:
        print(f"⚠️  No website for {len(no_website)} retreats: {no_website[:5]}...")
    print(f"Will crawl: {len(to_crawl)}\n")

    if not to_crawl:
        print("Nothing to crawl.")
        return

    # Crawl
    browser_config = BrowserConfig(headless=True, verbose=False)
    crawl_config = CrawlerRunConfig(
        page_timeout=TIMEOUT,
        wait_until="domcontentloaded",
        word_count_threshold=0,
        exclude_external_links=False,
        process_iframes=False,
        remove_overlay_elements=True,
    )

    stats = {"processed": 0, "improved": 0, "new_images": 0, "skipped": 0}
    start_time = time.time()

    async with AsyncWebCrawler(config=browser_config) as crawler:
        for i in range(0, len(to_crawl), CONCURRENCY):
            batch = to_crawl[i : i + CONCURRENCY]
            
            for r in batch:
                stats["processed"] += 1
                existing_urls = set(r["existingUrls"])
                need = TARGET_IMAGES - r["imageCount"]
                
                if need <= 0:
                    stats["skipped"] += 1
                    continue

                # Crawl homepage
                homepage_images = await crawl_one(crawler, r["website"], crawl_config)
                
                # Filter out duplicates
                new_images = [img for img in homepage_images if img["url"] not in existing_urls]
                
                # If still not enough, try subpages
                if len(new_images) < need:
                    subpage_images = await try_subpages(crawler, r["website"], crawl_config)
                    for img in subpage_images:
                        if img["url"] not in existing_urls and img["url"] not in {i["url"] for i in new_images}:
                            new_images.append(img)

                # Cap at what we need
                new_images = new_images[:need]
                
                if new_images:
                    if args.dry_run:
                        print(f"  ✓ {r['name'][:40]}: +{len(new_images)} (dry run) | was {r['imageCount']}")
                    else:
                        inserted = save_images_to_db(r["id"], new_images, r["imageCount"])
                        if inserted > 0:
                            stats["improved"] += 1
                            stats["new_images"] += inserted
                            print(f"  ✓ {r['name'][:40]}: +{inserted} images | now {r['imageCount'] + inserted}")
                        else:
                            print(f"  - {r['name'][:40]}: insert failed")
                else:
                    print(f"  - {r['name'][:40]}: no new images found")

            elapsed = time.time() - start_time
            done = min(i + CONCURRENCY, len(to_crawl))
            print(f"  [{done}/{len(to_crawl)}] {elapsed:.0f}s\n")

    elapsed = time.time() - start_time
    print(f"\n=== Summary ===")
    print(f"Processed:  {stats['processed']}")
    print(f"Improved:   {stats['improved']}")
    print(f"New images: {stats['new_images']}")
    print(f"Time:       {elapsed:.0f}s")


if __name__ == "__main__":
    asyncio.run(main())
