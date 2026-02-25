"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

type GalleryImage = {
  id: string;
  url: string;
  alt: string;
};

/* ── Lightbox modal ────────────────────────────────────── */
function Lightbox({
  images,
  startIndex,
  onClose,
}: {
  images: GalleryImage[];
  startIndex: number;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(startIndex);
  const len = images.length;

  const prev = useCallback(() => setIdx((i) => (i - 1 + len) % len), [len]);
  const next = useCallback(() => setIdx((i) => (i + 1) % len), [len]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, prev, next]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        aria-label="Close"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
      </button>

      {/* Counter */}
      <div className="absolute left-4 top-4 rounded-full bg-white/10 px-3 py-1 text-sm text-white">
        {idx + 1} / {len}
      </div>

      {/* Prev button */}
      {len > 1 && (
        <button
          onClick={(e) => { e.stopPropagation(); prev(); }}
          className="absolute left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
          aria-label="Previous image"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
      )}

      {/* Image */}
      <div
        className="relative mx-16 h-[80vh] w-full max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          key={images[idx].id}
          src={images[idx].url}
          alt={images[idx].alt}
          fill
          className="object-contain"
          sizes="90vw"
          priority
        />
      </div>

      {/* Next button */}
      {len > 1 && (
        <button
          onClick={(e) => { e.stopPropagation(); next(); }}
          className="absolute right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
          aria-label="Next image"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      )}
    </div>
  );
}

export function RetreatGallery({ images }: { images: GalleryImage[] }) {
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [lightbox, setLightbox] = useState<number | null>(null);
  const valid = images.filter((img) => !errors.has(img.id));
  const count = valid.length;

  const markError = (id: string) => setErrors((prev) => new Set(prev).add(id));
  const openLightbox = (index: number) => setLightbox(index);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  if (count === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-border/60 bg-card text-sm uppercase tracking-[0.2em] text-muted-foreground">
        Media pending
      </div>
    );
  }

  /* ── 1 image → full-width hero ───────────────────────── */
  if (count === 1) {
    return (
      <>
        <div
          className="relative h-72 cursor-pointer overflow-hidden rounded-2xl sm:h-80 md:h-96"
          onClick={() => openLightbox(0)}
        >
          <Image
            src={valid[0].url}
            alt={valid[0].alt}
            fill
            priority
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(max-width: 1024px) 100vw, 66vw"
            onError={() => markError(valid[0].id)}
          />
        </div>
        {lightbox !== null && (
          <Lightbox images={valid} startIndex={lightbox} onClose={closeLightbox} />
        )}
      </>
    );
  }

  /* ── 2 images → hero + secondary side-by-side ────────── */
  if (count === 2) {
    return (
      <>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {valid.map((img, i) => (
            <div
              key={img.id}
              className="relative h-64 cursor-pointer overflow-hidden rounded-2xl sm:h-72"
              onClick={() => openLightbox(i)}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                priority={i === 0}
                className="object-cover transition-transform duration-300 hover:scale-105"
                sizes="(max-width: 640px) 100vw, 50vw"
                onError={() => markError(img.id)}
              />
            </div>
          ))}
        </div>
        {lightbox !== null && (
          <Lightbox images={valid} startIndex={lightbox} onClose={closeLightbox} />
        )}
      </>
    );
  }

  /* ── 3 images → 1 large left + 2 stacked right ──────── */
  if (count === 3) {
    return (
      <>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div
            className="relative h-64 cursor-pointer overflow-hidden rounded-2xl sm:h-[calc(100%)]"
            onClick={() => openLightbox(0)}
          >
            <Image
              src={valid[0].url}
              alt={valid[0].alt}
              fill
              priority
              className="object-cover transition-transform duration-300 hover:scale-105"
              sizes="(max-width: 640px) 100vw, 50vw"
              onError={() => markError(valid[0].id)}
            />
          </div>
          <div className="flex flex-col gap-3">
            {valid.slice(1, 3).map((img, i) => (
              <div
                key={img.id}
                className="relative h-[calc(50%-0.375rem)] min-h-[7.5rem] cursor-pointer overflow-hidden rounded-2xl"
                onClick={() => openLightbox(i + 1)}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  className="object-cover transition-transform duration-300 hover:scale-105"
                  sizes="(max-width: 640px) 100vw, 25vw"
                  onError={() => markError(img.id)}
                />
              </div>
            ))}
          </div>
        </div>
        {lightbox !== null && (
          <Lightbox images={valid} startIndex={lightbox} onClose={closeLightbox} />
        )}
      </>
    );
  }

  /* ── 4 images → 1 large left + 3 stacked right ──────── */
  if (count === 4) {
    return (
      <>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div
            className="relative h-72 cursor-pointer overflow-hidden rounded-2xl sm:h-full"
            onClick={() => openLightbox(0)}
          >
            <Image
              src={valid[0].url}
              alt={valid[0].alt}
              fill
              priority
              className="object-cover transition-transform duration-300 hover:scale-105"
              sizes="(max-width: 640px) 100vw, 50vw"
              onError={() => markError(valid[0].id)}
            />
          </div>
          <div className="grid grid-rows-3 gap-3">
            {valid.slice(1, 4).map((img, i) => (
              <div
                key={img.id}
                className="relative min-h-[5.5rem] cursor-pointer overflow-hidden rounded-2xl"
                onClick={() => openLightbox(i + 1)}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  className="object-cover transition-transform duration-300 hover:scale-105"
                  sizes="(max-width: 640px) 100vw, 25vw"
                  onError={() => markError(img.id)}
                />
              </div>
            ))}
          </div>
        </div>
        {lightbox !== null && (
          <Lightbox images={valid} startIndex={lightbox} onClose={closeLightbox} />
        )}
      </>
    );
  }

  /* ── 5+ images → Airbnb-style bento grid ─────────────── */
  const show = valid.slice(0, 5);
  const remaining = count - 5;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:grid-rows-2">
        {/* Hero — spans 2 cols + 2 rows */}
        <div
          className="relative col-span-2 row-span-2 h-64 cursor-pointer overflow-hidden rounded-2xl sm:h-auto sm:min-h-[20rem]"
          onClick={() => openLightbox(0)}
        >
          <Image
            src={show[0].url}
            alt={show[0].alt}
            fill
            priority
            className="object-cover transition-transform duration-300 hover:scale-105"
            sizes="(max-width: 640px) 100vw, 50vw"
            onError={() => markError(show[0].id)}
          />
        </div>
        {/* 4 smaller tiles */}
        {show.slice(1, 5).map((img, i) => (
          <div
            key={img.id}
            className="relative h-36 cursor-pointer overflow-hidden rounded-2xl sm:h-auto"
            onClick={() => openLightbox(i + 1)}
          >
            <Image
              src={img.url}
              alt={img.alt}
              fill
              className="object-cover transition-transform duration-300 hover:scale-105"
              sizes="(max-width: 640px) 50vw, 25vw"
              onError={() => markError(img.id)}
            />
            {/* "+N more" badge on last tile */}
            {i === 3 && remaining > 0 && (
              <div className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/40 text-sm font-medium text-white transition-colors hover:bg-black/50">
                +{remaining} more
              </div>
            )}
          </div>
        ))}
      </div>
      {lightbox !== null && (
        <Lightbox images={valid} startIndex={lightbox} onClose={closeLightbox} />
      )}
    </>
  );
}
