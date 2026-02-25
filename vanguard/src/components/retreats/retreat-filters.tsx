"use client";

import { useMemo, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CATEGORIES, REGIONS, PRIVACY_TYPES } from "@/lib/constants";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const toArray = (value?: string | null) => (value ? value.split(",").filter(Boolean) : []);

export function RetreatFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentCategories = useMemo(() => toArray(searchParams.get("categories")), [searchParams]);

  const applyParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const toggleCategory = (value: string) => {
    const next = currentCategories.includes(value)
      ? currentCategories.filter((item) => item !== value)
      : [...currentCategories, value];
    applyParam("categories", next.length ? next.join(",") : null);
  };

  const reset = () => {
    startTransition(() => {
      router.push(pathname);
    });
  };

  return (
    <div className="space-y-6 rounded-2xl border border-border/60 bg-card p-6">
      <div>
        <p className="text-sm font-semibold text-foreground">Filters</p>
        <p className="text-xs text-muted-foreground">Refine performance and longevity programs.</p>
      </div>
      <div className="space-y-3">
        <Label>Category</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Button
              key={category.value}
              type="button"
              variant={currentCategories.includes(category.value) ? "default" : "outline"}
              className={
                currentCategories.includes(category.value)
                  ? "bg-primary text-primary-foreground"
                  : "border-border/70 text-foreground"
              }
              onClick={() => toggleCategory(category.value)}
            >
              {category.label}
            </Button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <Label htmlFor="region">Region</Label>
        <select
          id="region"
          className="w-full rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground"
          value={searchParams.get("region") || ""}
          onChange={(event) => applyParam("region", event.target.value || null)}
        >
          <option value="">All regions</option>
          {REGIONS.map((region) => (
            <option key={region.value} value={region.value}>
              {region.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-3">
        <Label htmlFor="country">Country</Label>
        <Input
          id="country"
          placeholder="Search country"
          value={searchParams.get("country") || ""}
          onChange={(event) => applyParam("country", event.target.value || null)}
        />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="durationMin">Min days</Label>
          <Input
            id="durationMin"
            type="number"
            value={searchParams.get("durationMin") || ""}
            onChange={(event) => applyParam("durationMin", event.target.value || null)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="durationMax">Max days</Label>
          <Input
            id="durationMax"
            type="number"
            value={searchParams.get("durationMax") || ""}
            onChange={(event) => applyParam("durationMax", event.target.value || null)}
          />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="budgetMin">Budget from</Label>
          <Input
            id="budgetMin"
            type="number"
            value={searchParams.get("budgetMin") || ""}
            onChange={(event) => applyParam("budgetMin", event.target.value || null)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="budgetMax">Budget to</Label>
          <Input
            id="budgetMax"
            type="number"
            value={searchParams.get("budgetMax") || ""}
            onChange={(event) => applyParam("budgetMax", event.target.value || null)}
          />
        </div>
      </div>
      <div className="space-y-3">
        <Label htmlFor="privacyType">Private / Group</Label>
        <select
          id="privacyType"
          className="w-full rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground"
          value={searchParams.get("privacyType") || ""}
          onChange={(event) => applyParam("privacyType", event.target.value || null)}
        >
          <option value="">Any</option>
          {PRIVACY_TYPES.map((privacy) => (
            <option key={privacy.value} value={privacy.value}>
              {privacy.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-3">
        <Label htmlFor="sort">Sort</Label>
        <select
          id="sort"
          className="w-full rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground"
          value={searchParams.get("sort") || "recommended"}
          onChange={(event) => applyParam("sort", event.target.value || null)}
        >
          <option value="recommended">Recommended</option>
          <option value="price">Price</option>
          <option value="duration">Duration</option>
        </select>
      </div>
      <Button
        type="button"
        variant="outline"
        className="w-full border-border/70 text-foreground"
        onClick={reset}
        disabled={isPending}
      >
        Reset filters
      </Button>
    </div>
  );
}
