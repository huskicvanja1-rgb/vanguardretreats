"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Retreat, RetreatImage } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatPriceUnit } from "@/lib/format";

type RetreatWithImages = Retreat & { images: RetreatImage[] };

type RetreatCardProps = {
  retreat: RetreatWithImages;
};

export function RetreatCard({ retreat }: RetreatCardProps) {
  const primaryImage = retreat.images[0];
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card">
      <div className="relative h-44 w-full overflow-hidden">
        {primaryImage && !imgError ? (
          <Image
            src={primaryImage.url}
            alt={primaryImage.alt}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-secondary text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {retreat.name.slice(0, 2)}
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {retreat.featured ? <Badge className="bg-primary text-primary-foreground">Featured</Badge> : null}
          {retreat.verified ? (
            <Badge variant="secondary" className="bg-secondary text-foreground">
              Verified
            </Badge>
          ) : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
            {retreat.country} · {retreat.region}
          </p>
          <h3 className="text-lg font-semibold text-foreground">{retreat.name}</h3>
          <p className="text-sm text-muted-foreground">{retreat.shortDescription}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {retreat.categories.map((category) => (
            <Badge key={category} variant="outline" className="border-border/70 text-muted-foreground">
              {category.replaceAll("_", " ")}
            </Badge>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between">
          <p className="text-sm text-foreground">
            From {formatCurrency(retreat.priceFrom, retreat.currency)} / {formatPriceUnit(retreat.priceUnit)}
          </p>
          <Link href={`/retreats/${retreat.slug}`} className="text-sm text-primary hover:text-primary/80">
            View
          </Link>
        </div>
      </div>
    </div>
  );
}
