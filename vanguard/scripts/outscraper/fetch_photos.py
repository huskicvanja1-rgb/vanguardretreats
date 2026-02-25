"""
Fetch Google Maps photos via Outscraper API (async mode) for retreats with few images.

Usage:
  python scripts/outscraper/fetch_photos.py                    # all retreats with < 6 images
  python scripts/outscraper/fetch_photos.py --max-images 2     # only retreats with ≤ 2 images
  python scripts/outscraper/fetch_photos.py --dry-run           # preview only
  python scripts/outscraper/fetch_photos.py --limit 10          # process max 10 retreats

Outscraper pricing: first 500 photos FREE, then $2/1000.
Uses ASYNC mode (required for prepaid accounts).
"""

import json
import os
import sys
import time
import subprocess
import argparse
import requests
from pathlib import Path

# ── Config ────────────────────────────────────────────────────
TARGET_IMAGES = 8
PHOTOS_PER_RETREAT = 10  # request extra to filter
BATCH_SIZE = 5            # place_ids per API call
POLL_INTERVAL = 5         # seconds between polls
MAX_POLLS = 60            # max polls per batch (5 min)
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
NORMALIZED_PATH = PROJECT_ROOT / "scripts" / "outscraper" / "output" / "normalized.json"
OUTPUT_PATH = PROJECT_ROOT / "scripts" / "outscraper" / "output" / "google_photos.json"
API_BASE = "https://api.app.outscraper.com"

# ── Load env ──────────────────────────────────────────────────
def load_env() -> str:
    env_path = PROJECT_ROOT / ".env"
    if env_path.exists():
        for line in env_path.read_text().splitlines():
            line = line.strip()
            if line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            os.environ.setdefault(key.strip(), val.strip())
    return os.environ.get("OUTSCRAPER_API_KEY", "")


# ── Get current image counts from DB ─────────────────────────
def get_db_image_counts() -> dict[str, int]:
    script = """
    const { PrismaClient } = require('@prisma/client');
    const p = new PrismaClient();
    (async () => {
      const retreats = await p.retreat.findMany({
        select: { slug: true, _count: { select: { images: true } } },
      });
      const result = {};
      for (const r of retreats) result[r.slug] = r._count.images;
      console.log(JSON.stringify(result));
      await p.$disconnect();
    })();
    """
    result = subprocess.run(
        ["npx", "tsx", "-e", script],
        capture_output=True, text=True, cwd=str(PROJECT_ROOT),
    )
    if result.returncode != 0:
        return {}
    return json.loads(result.stdout.strip())


# ── Get place_id → slug mapping ──────────────────────────────
def get_place_slugs() -> dict[str, dict]:
    with open(NORMALIZED_PATH) as f:
        data = json.load(f)
    mapping = {}
    for r in data:
        slug = r.get("slug", "")
        place_id = r.get("metadata", {}).get("placeId", "")
        name = r.get("name", "")
        if slug and place_id:
            mapping[slug] = {"place_id": place_id, "name": name}
    return mapping


# ── Save images to DB ────────────────────────────────────────
def save_images_to_db(slug: str, image_urls: list[str]) -> int:
    if not image_urls:
        return 0

    images_json = json.dumps([
        {"url": url, "alt": "Google Maps photo", "sortOrder": 100 + i}
        for i, url in enumerate(image_urls)
    ])

    script = f"""
    const {{ PrismaClient }} = require('@prisma/client');
    const p = new PrismaClient();
    (async () => {{
      const retreat = await p.retreat.findUnique({{ where: {{ slug: "{slug}" }} }});
      if (!retreat) {{ console.log('0'); await p.$disconnect(); return; }}

      const existing = await p.retreatImage.findMany({{
        where: {{ retreatId: retreat.id }},
        select: {{ url: true }},
      }});
      const existingUrls = new Set(existing.map(e => e.url));
      const images = {images_json};
      const newImages = images.filter(img => !existingUrls.has(img.url));

      if (newImages.length > 0) {{
        await p.retreatImage.createMany({{
          data: newImages.map(img => ({{
            retreatId: retreat.id,
            url: img.url,
            alt: img.alt,
            sortOrder: img.sortOrder,
          }})),
          skipDuplicates: true,
        }});
      }}
      console.log(String(newImages.length));
      await p.$disconnect();
    }})();
    """

    result = subprocess.run(
        ["npx", "tsx", "-e", script],
        capture_output=True, text=True, cwd=str(PROJECT_ROOT),
    )
    if result.returncode != 0:
        return 0
    try:
        return int(result.stdout.strip())
    except ValueError:
        return 0


# ── Outscraper async photo fetch ──────────────────────────────
def fetch_photos_async(api_key: str, place_ids: list[str], photos_limit: int) -> dict[str, list[str]]:
    """Submit one async request PER place_id, poll all. Returns {place_id: [photo_urls]}"""

    tasks = {}  # task_id -> place_id

    # Submit all requests
    for pid in place_ids:
        r = requests.get(f"{API_BASE}/maps/photos-v3",
            headers={"X-API-KEY": api_key},
            params={"query": pid, "photosLimit": photos_limit, "async": "true"})

        if r.status_code not in (200, 202):
            print(f"    ✗ Submit failed for {pid[:20]}: {r.status_code}")
            continue

        body = r.json()
        task_id = body.get("id")
        if task_id:
            tasks[task_id] = pid

    if not tasks:
        return {}

    print(f"    ⏳ {len(tasks)} tasks submitted, polling", end="", flush=True)

    # Poll all tasks until done
    results = {}
    pending = set(tasks.keys())

    for attempt in range(MAX_POLLS):
        if not pending:
            break
        time.sleep(POLL_INTERVAL)
        print(".", end="", flush=True)

        done = set()
        for task_id in pending:
            try:
                r2 = requests.get(f"{API_BASE}/requests/{task_id}",
                    headers={"X-API-KEY": api_key})
                if r2.status_code != 200:
                    continue
                data = r2.json()
                status = data.get("status", "")
                if status == "Success":
                    pid = tasks[task_id]
                    # Extract photo URLs from this task's data
                    urls = extract_photo_urls(data.get("data", []))
                    if urls:
                        results[pid] = urls
                    done.add(task_id)
                elif status in ("Error", "Failed"):
                    done.add(task_id)
            except Exception:
                pass

        pending -= done

    elapsed = (attempt + 1) * POLL_INTERVAL if 'attempt' in dir() else 0
    print(f" ✓ ({len(results)}/{len(tasks)} found, {elapsed}s)")
    return results


def extract_photo_urls(data: list) -> list[str]:
    """Extract photo URLs from a single Outscraper task response."""
    import re
    urls = []

    def to_highres(url: str) -> str:
        """Upgrade any Google photo URL to w800-h500."""
        # Strip any existing dimension suffix (=wNNN-hNNN...)
        base = re.sub(r'=w\d+-h\d+[^/]*$', '', url)
        return base + '=w800-h500-k-no'

    def process_item(item: dict):
        photos = item.get("photos_data", [])
        for p in photos:
            if not isinstance(p, dict):
                continue
            # Prefer photo_url_big (already high-res), then original, then base
            url = (p.get("photo_url_big", "")
                   or p.get("original_photo_url", "")
                   or p.get("photo_url", ""))
            if url and "googleusercontent.com" in url:
                url = to_highres(url)
                urls.append(url)

    for item_group in data:
        if isinstance(item_group, list):
            for item in item_group:
                if isinstance(item, dict):
                    process_item(item)
        elif isinstance(item_group, dict):
            process_item(item_group)

    return urls


def parse_photo_results(data: list) -> dict[str, list[str]]:
    """Extract {place_id: [photo_urls]} from Outscraper response."""
    import re
    results = {}

    def to_highres(url: str) -> str:
        base = re.sub(r'=w\d+-h\d+[^/]*$', '', url)
        return base + '=w800-h500-k-no'

    for item_group in data:
        items = item_group if isinstance(item_group, list) else [item_group]
        for item in items:
            if not isinstance(item, dict):
                continue

            pid = item.get("place_id", "")
            photos = item.get("photos_data", [])

            if not pid or not photos:
                continue

            urls = []
            for p in photos:
                if not isinstance(p, dict):
                    continue
                url = (p.get("photo_url_big", "")
                       or p.get("original_photo_url", "")
                       or p.get("photo_url", ""))
                if url and "googleusercontent.com" in url:
                    url = to_highres(url)
                    urls.append(url)

            if urls:
                results[pid] = urls

    return results


# ── Main ─────────────────────────────────────────────────────
def main():
    parser = argparse.ArgumentParser(description="Fetch Google Maps photos via Outscraper (async)")
    parser.add_argument("--max-images", type=int, default=TARGET_IMAGES - 1,
                        help=f"Process retreats with <= N images (default: {TARGET_IMAGES - 1})")
    parser.add_argument("--limit", type=int, default=0,
                        help="Max retreats to process (0 = all)")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    api_key = load_env()
    if not api_key and not args.dry_run:
        print("✗ OUTSCRAPER_API_KEY not found")
        sys.exit(1)

    print("╔══════════════════════════════════════════════════╗")
    print("║   Outscraper Google Maps Photos (async mode)     ║")
    print("╚══════════════════════════════════════════════════╝\n")

    # Step 1
    print("① Loading current image counts from DB...")
    db_counts = get_db_image_counts()
    if not db_counts:
        print("  ✗ Could not read DB"); sys.exit(1)
    print(f"  ✓ {len(db_counts)} retreats in DB")

    # Step 2
    print("② Loading place_id mapping...")
    place_slugs = get_place_slugs()
    print(f"  ✓ {len(place_slugs)} retreats with place_id")

    # Step 3
    needs_images = []
    for slug, count in db_counts.items():
        if count <= args.max_images and slug in place_slugs:
            info = place_slugs[slug]
            needs_images.append({
                "slug": slug,
                "name": info["name"],
                "place_id": info["place_id"],
                "current": count,
                "needed": TARGET_IMAGES - count,
            })
    needs_images.sort(key=lambda x: x["current"])
    if args.limit > 0:
        needs_images = needs_images[:args.limit]

    total_photos = sum(min(r["needed"] + 2, PHOTOS_PER_RETREAT) for r in needs_images)
    cost = max(0, total_photos - 500) * 0.002
    print(f"③ Found {len(needs_images)} retreats needing images (≤ {args.max_images} current)")
    print(f"  📊 ~{total_photos} photos to request | 💰 ~${cost:.2f}\n")

    if not needs_images:
        print("  ✓ All retreats have enough images!"); return

    if args.dry_run:
        print("  🔍 DRY RUN:")
        for r in needs_images[:30]:
            print(f"    {r['name'][:45]:<45} | {r['current']} → {r['current']+r['needed']}")
        if len(needs_images) > 30:
            print(f"    ... and {len(needs_images) - 30} more")
        return

    # Step 4: Process in batches
    total_added = 0
    total_processed = 0
    all_results = []
    total_batches = (len(needs_images) + BATCH_SIZE - 1) // BATCH_SIZE

    for batch_start in range(0, len(needs_images), BATCH_SIZE):
        batch = needs_images[batch_start:batch_start + BATCH_SIZE]
        batch_num = batch_start // BATCH_SIZE + 1

        print(f"  ── Batch {batch_num}/{total_batches} ({len(batch)} retreats) ──")

        place_ids = [r["place_id"] for r in batch]
        pid_to_info = {r["place_id"]: r for r in batch}

        photos_map = fetch_photos_async(api_key, place_ids, PHOTOS_PER_RETREAT)

        for pid, info in pid_to_info.items():
            total_processed += 1
            photo_urls = photos_map.get(pid, [])

            if not photo_urls:
                print(f"    - {info['name'][:40]}: no photos")
                all_results.append({**info, "added": 0})
                continue

            urls_to_save = photo_urls[:info["needed"]]
            saved = save_images_to_db(info["slug"], urls_to_save)
            total_added += saved
            new_total = info["current"] + saved

            sym = "✓" if saved > 0 else "-"
            print(f"    {sym} {info['name'][:40]}: +{saved} images | now {new_total}")
            all_results.append({**info, "added": saved})

        # Delay between batches
        if batch_start + BATCH_SIZE < len(needs_images):
            time.sleep(2)

    # Summary
    print(f"\n{'='*52}")
    print(f"  Processed: {total_processed} retreats")
    print(f"  Added:     {total_added} new images")
    success = sum(1 for r in all_results if r["added"] > 0)
    print(f"  Success:   {success}/{total_processed} ({100*success//max(1,total_processed)}%)")
    print(f"{'='*52}")

    with open(OUTPUT_PATH, "w") as f:
        json.dump(all_results, f, indent=2, default=str)
    print(f"  📝 Log: {OUTPUT_PATH.relative_to(PROJECT_ROOT)}")


if __name__ == "__main__":
    main()
